#!/usr/bin/env node
// Reuse the reviewed web translations for the English PDF. No model or API.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseHTML, DOMParser} from 'linkedom';
import {unitsFor, hasKorean} from './_translation_html.mjs';
import {curatedTranslation} from './pretranslate.mjs';
import {validateTranslation} from './_translation_quality.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const webRoot = path.join(root, 'ko/_book');
const site = 'https://oksure.github.io/vibecoding/';

export function translatePage(html, saved, diagrams) {
  const dom = unitsFor(html);
  if (!dom) throw new Error('Expected a rendered Korean source page');
  const units = dom.units.filter(unit => unit.required);
  const document = units[0]?.node.ownerDocument || parseHTML(html).document;
  const main = document.querySelector('main');
  if (!main) throw new Error('Missing main manuscript content');
  // Also accept HTML that has already had its web translation data attached.
  for (const pair of main.querySelectorAll('.vc-translated-diagram')) {
    const original=pair.querySelector('.vc-diagram-ko pre.mermaid');
    if (original) pair.replaceWith(original);
  }
  const planned = units.map(unit => ({unit, target:curatedTranslation(unit.source, saved)}));
  for (const {unit,target} of planned) if (target !== undefined) validateTranslation(unit.source,target);
  const pending = planned.some(item => item.target === undefined) ||
    [...main.querySelectorAll('pre.mermaid')].some(node => hasKorean(node.textContent) && !diagrams.has(node.textContent.trim()));
  // An untranslated new student submission must not block the Korean build.
  // Keep that entire section Korean until its reviewed translation is added.
  if (!pending) for (const {unit,target} of planned) {
    if (unit.kind === 'block') unit.node.replaceChildren(...dom.render(unit,target));
    else unit.node.data = unit.node.data.match(/^\s*/)[0] + target + unit.node.data.match(/\s*$/)[0];
  }
  for (const node of main.querySelectorAll('pre.mermaid')) {
    const source = node.textContent.trim();
    node.textContent = pending ? source : (diagrams.get(source)?.english || source);
  }
  return {document,main,pending};
}

export function freshHtml(files, sourceRoot = path.join(root,'ko'), outputRoot = webRoot) {
  let newest = 0;
  function scan(dir) {
    for (const item of fs.readdirSync(dir,{withFileTypes:true})) {
      if (item.name.startsWith('.') || item.name === '_book') continue;
      const file = path.join(dir,item.name);
      if (item.isDirectory()) scan(file);
      else newest = Math.max(newest,fs.statSync(file).mtimeMs);
    }
  }
  scan(sourceRoot);
  return files.every(file => {
    const output = path.join(outputRoot,file.replace(/\.qmd$/,'.html'));
    return fs.existsSync(output) && fs.statSync(output).mtimeMs >= newest;
  });
}

export function prefixIds(main, prefix) {
  for (const node of main.querySelectorAll('[id]')) node.id = prefix + node.id;
}

// Mermaid's web SVG uses HTML labels, which Typst cannot display. Convert
// those labels to SVG text so PDF generation needs no browser or network.
export function printableDiagram(svg) {
  const document = new DOMParser().parseFromString(svg,'image/svg+xml');
  for (const box of document.querySelectorAll('foreignObject')) {
    const width = Number(box.getAttribute('width')), height = Number(box.getAttribute('height'));
    const words = box.textContent.trim().replace(/\s+/g,' ').split(' ');
    const lines = [''];
    for (const word of words) {
      const last=lines.at(-1),candidate=last?last+' '+word:word;
      if (last && candidate.length*7.4>width) lines.push(word);
      else lines[lines.length-1]=candidate;
    }
    const size=Math.min(16,height/(lines.length*1.2));
    const text=document.createElementNS('http://www.w3.org/2000/svg','text');
    text.setAttribute('text-anchor','middle');text.setAttribute('font-size',String(size));
    text.setAttribute('font-family','Noto Sans CJK KR, sans-serif');
    text.setAttribute('fill','#22364b');
    for (let i=0;i<lines.length;i++) {
      const line=document.createElementNS('http://www.w3.org/2000/svg','tspan');
      line.setAttribute('x',String(Number(box.getAttribute('x')||0)+width/2));
      line.setAttribute('y',String(Number(box.getAttribute('y')||0)+height/2+(i-(lines.length-1)/2)*size*1.2+size*.35));
      line.textContent=lines[i];text.append(line);
    }
    box.replaceWith(text);
  }
  return document.toString();
}

function main() {
  const book = JSON.parse(execFileSync('python3',['-c',
    'import json,sys,yaml; print(json.dumps(yaml.safe_load(open(sys.argv[1]))["book"]))',
    path.join(root,'en/_quarto.yml')],{encoding:'utf8'}));
  const files = book.chapters.flatMap(item => typeof item === 'string' ? [item] : item.chapters).concat(book.appendices || []);
  if (process.argv.includes('--check-html')) {
    process.exitCode = freshHtml(files) ? 0 : 1;
    return;
  }
  const saved = Object.assign({},...['glossary','reviewed'].map(name => JSON.parse(fs.readFileSync(path.join(root,`translations/${name}.ko-en.json`),'utf8'))));
  const diagrams = new Map(JSON.parse(fs.readFileSync(path.join(root,'translations/diagrams.ko-en.json'),'utf8')).map(entry=>[entry.source.trim(),entry]));
  const outDir = path.join(root,'_pdfbuild/en');
  fs.rmSync(outDir,{recursive:true,force:true});
  fs.mkdirSync(path.join(outDir,'images'),{recursive:true});
  const prefixes = new Map(files.map((file,i)=>[file.replace(/\.qmd$/,'.html'),`page-${i}-`]));
  const sections = [], report = [];
  const quote = value => JSON.stringify(value);
  const heading = (title,id) => `<h1 class="unnumbered" id="${id}">${title.replaceAll('&','&amp;').replaceAll('<','&lt;')}</h1>`;

  function addFile(source) {
    const rel = source.replace(/\.qmd$/,'.html'), file = path.join(webRoot,rel);
    const {main,pending} = translatePage(fs.readFileSync(file,'utf8'),saved,diagrams);
    const prefix = prefixes.get(rel);
    // The PDF has its own title page; preserve the actual preface below it.
    const webHeader = main.querySelector('#title-block-header');
    if (source === 'index.qmd') webHeader?.remove();
    else if (webHeader) webHeader.replaceWith(webHeader.querySelector('h1'));
    for (const node of main.querySelectorAll('.anchorjs-link,.code-copy-button,.code-annotation-anchor,button,script,style,iframe')) node.remove();
    // Quarto's web-only title span would create a second Typst label.
    for (const node of main.querySelectorAll('.quarto-section-identifier')) {
      const title = node.closest('h1,h2,h3,h4,h5,h6');
      if (node.id && title) title.id = node.id;
      node.replaceWith(...node.childNodes);
    }
    for (const node of [...main.querySelectorAll('h1,h2,h3,h4,h5')]) {
      const replacement = main.ownerDocument.createElement(source === 'index.qmd' ? node.localName : `h${Number(node.localName[1])+1}`);
      for (const attr of node.attributes) replacement.setAttribute(attr.name,attr.value);
      replacement.className = 'unnumbered';
      replacement.append(...node.childNodes);node.replaceWith(replacement);
    }
    for (const callout of main.querySelectorAll('.callout')) {
      for (const icon of callout.querySelectorAll('.callout-icon-container,.callout-icon')) icon.remove();
      const block = main.ownerDocument.createElement('blockquote');
      block.append(...callout.childNodes);callout.replaceWith(block);
    }
    for (const link of main.querySelectorAll('a[href]')) {
      const url = new URL(link.getAttribute('href'),new URL(rel,site));
      if (url.href.startsWith(site)) {
        const target = decodeURIComponent(url.pathname.slice(new URL(site).pathname.length));
        if (prefixes.has(target)) link.setAttribute('href','#'+prefixes.get(target)+(decodeURIComponent(url.hash.slice(1)) || 'document-top'));
        else link.setAttribute('href',url.href);
      }
    }
    prefixIds(main,prefix);
    // Quarto can consume a title's own identifier during its title filter.
    // A surrounding block gives cross-page links a stable PDF destination.
    for (const title of [...main.querySelectorAll('h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]')]) {
      const anchor = main.ownerDocument.createElement('div');
      anchor.id=title.id;title.removeAttribute('id');
      title.replaceWith(anchor);anchor.append(title);
    }
    // Insert the page-top marker after other prepends so it stays the first block.
    for (const image of main.querySelectorAll('img[src]')) {
      const src = image.getAttribute('src');
      if (/^[a-z]+:/i.test(src)) throw new Error(`PDF image must be a local file: ${src.slice(0,80)}`);
      const asset = path.resolve(path.dirname(file),decodeURIComponent(src));
      if (!asset.startsWith(webRoot+path.sep)) throw new Error(`Image outside rendered book: ${src}`);
      const data = fs.readFileSync(asset);
      const name = crypto.createHash('sha256').update(data).digest('hex').slice(0,16)+path.extname(asset);
      fs.writeFileSync(path.join(outDir,'images',name),data);
      image.setAttribute('src','images/'+name);
      // Captions are already translated text. Quarto would otherwise turn
      // the original Korean alt attribute into a second, visible caption.
      image.setAttribute('alt','');
      image.removeAttribute('srcset');image.removeAttribute('loading');
    }
    // Use the same reviewed diagrams as EN on the web, with printable labels.
    for (const node of main.querySelectorAll('pre.mermaid')) {
      const entry=[...diagrams.values()].find(item=>item.english===node.textContent.trim());
      if (entry && !pending) {
        const svg=printableDiagram(fs.readFileSync(path.join(root,'translations/diagrams',entry.svg),'utf8'));
        const name=crypto.createHash('sha256').update(svg).digest('hex').slice(0,16)+'.svg';
        fs.writeFileSync(path.join(outDir,'images',name),svg);
        const image=main.ownerDocument.createElement('img');image.src='images/'+name;image.alt='';
        node.replaceWith(image);
      } else {
        const code=main.ownerDocument.createElement('code');code.textContent=node.textContent;
        node.replaceChildren(code);node.className='mermaid';
      }
    }
    if (pending) {
      const note = main.ownerDocument.createElement('p');
      note.textContent = 'English translation pending for this section. The Korean manuscript follows.';
      main.prepend(note);
    }
    // A bare span is glued onto the following heading, so Typst keeps only one
    // of the two labels and cross-page links point at nothing. A div with its
    // own text stays a separate destination.
    const start = main.ownerDocument.createElement('div');
    start.id = prefix + 'document-top';
    start.textContent = '\u00a0';
    main.prepend(start);
    sections.push(main.innerHTML);
    report.push({source,english:!pending});
  }
  for (const item of book.chapters) {
    if (typeof item === 'string') addFile(item);
    else {
      sections.push(heading(item.part,`chapter-${sections.length}`));
      for (const source of item.chapters) addFile(source);
    }
  }
  if (book.appendices?.length) {
    sections.push(heading('Appendices','appendices'));
    for (const source of book.appendices) addFile(source);
  }
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body>'+sections.join('\n')+'</body></html>';
  fs.writeFileSync(path.join(outDir,'source.html'),html);
  // Raw HTML figures would vanish in Typst; literal @handles are not citations.
  // Multiline and simple tables swallow a following ::: and leave the section
  // div open through the rest of the book. Pipe tables keep that fence outside.
  // Multiline tables treat a later ::: as part of the table, so the section
  // div stays open through the rest of the book.
  let markdown = execFileSync('quarto',['pandoc','--from=html','--to=markdown-raw_html-citations-multiline_tables','--wrap=none'],{input:html,encoding:'utf8',maxBuffer:50*1024*1024});
  markdown = markdown.replace(/^(`{3,})\s*(?:mermaid|\{\.mermaid\})\s*$/gm,'$1{mermaid}');
  const metadata = `---\ntitle: ${quote(book.title)}\nsubtitle: ${quote(book.subtitle)}\nauthor: ${quote(book.author)}\ndate: today\nlang: en\nfrom: markdown-citations\nformat:\n  typst:\n    papersize: a4\n    mainfont: "Noto Sans CJK KR"\n    fontsize: 10pt\n    toc: true\n    toc-depth: 2\n    number-sections: false\n    keep-typ: true\n    include-in-header:\n      text: |\n        #show raw.where(block: true): set text(size: 8pt)\n---\n\n`;
  fs.writeFileSync(path.join(outDir,'main.qmd'),metadata+markdown);
  fs.writeFileSync(path.join(outDir,'translation-report.json'),JSON.stringify({pages:report,ready:report.filter(x=>x.english).length,total:report.length},null,2)+'\n');
  console.log(`Assembled English PDF from ${report.length} current web pages: ${report.filter(x=>x.english).length} English, ${report.filter(x=>!x.english).length} awaiting translation; no model or API used`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main();
