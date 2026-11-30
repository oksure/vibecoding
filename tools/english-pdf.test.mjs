import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DOMParser} from 'linkedom';
import {embed} from './_translation_html.mjs';
import {translatePage,printableDiagram} from './_english_pdf.mjs';

test('the English PDF uses the reviewed web prose while preserving executable code and citations',()=>{
 const html='<html lang="ko"><body><main><h1>제목</h1><p>참고 <a href="https://example.test/source">출처</a>와 <code>print("코드")</code>.</p><pre class="python"><code>print("코드")</code></pre></main></body></html>';
 const saved={'제목':'Title','참고 <v0>출처</v0>와 <v1/>.':'See <v0>the source</v0> and <v1/>.'};
 const {main,pending}=translatePage(html,saved,new Map());
 assert.equal(pending,false);assert.equal(main.querySelector('h1').textContent,'Title');
 assert.equal(main.querySelector('a').getAttribute('href'),'https://example.test/source');
 assert.equal(main.querySelector('pre').textContent,'print("코드")');
 assert.equal(main.querySelector('p').textContent,'See the source and print("코드").');
});

test('a changed student submission remains wholly Korean in the PDF until reviewed, without blocking publication',()=>{
 const html='<html lang="ko"><body><main><h1>제목</h1><p>새 원고</p></main></body></html>';
 const result=translatePage(html,{'제목':'Title'},new Map());
 assert.equal(result.pending,true);assert.equal(result.main.querySelector('h1').textContent,'제목');
 assert.equal(result.main.querySelector('p').textContent,'새 원고');
 assert.throws(()=>translatePage(html.replace('새 원고','2026년 원고'),{'제목':'Title','2026년 원고':'Manuscript in 2025'},new Map()),/2026/);
});

test('PDF generation also accepts already translated web HTML without duplicating embedded diagram images',()=>{
 const entries=JSON.parse(fs.readFileSync(new URL('../translations/diagrams.ko-en.json',import.meta.url)));
 const entry=entries[0];
 const html='<html lang="ko"><head></head><body><main><h1>제목</h1><pre class="mermaid"></pre></main></body></html>';
 const {main: initial}=translatePage(html,{'제목':'Title'},new Map());
 initial.querySelector('pre').textContent=entry.source;
 const attached=embed(initial.ownerDocument.toString(),{'제목':'Title'});
 const {main,pending}=translatePage(attached,{'제목':'Title'},new Map([[entry.source,entry]]));
 assert.equal(pending,false);
 assert.equal(main.querySelectorAll('img').length,0);
 assert.equal(main.querySelector('pre').textContent,entry.english);
});

test('PDF diagram labels use native SVG text rather than unsupported HTML, preserving every word',()=>{
 const entries=JSON.parse(fs.readFileSync(new URL('../translations/diagrams.ko-en.json',import.meta.url)));
 for(const entry of entries){
   const source=fs.readFileSync(new URL('../translations/diagrams/'+entry.svg,import.meta.url),'utf8');
   const printable=printableDiagram(source);
   assert.doesNotMatch(printable,/<foreignObject/i);
   const original=new DOMParser().parseFromString(source,'image/svg+xml');
   const printed=new DOMParser().parseFromString(printable,'image/svg+xml');
   assert.equal(printed.querySelectorAll('path').length,original.querySelectorAll('path').length);
   const labels=[...printed.querySelectorAll('tspan')].map(n=>n.textContent).join(' ');
   for(const box of original.querySelectorAll('foreignObject')) {
     for(const word of box.textContent.trim().split(/\s+/))assert.ok(labels.includes(word),entry.svg+' lost label '+word);
   }
 }
 const printable=printableDiagram('<svg xmlns="http://www.w3.org/2000/svg"><foreignObject width="100" height="50"><div xmlns="http://www.w3.org/1999/xhtml">Check every dependency</div></foreignObject></svg>');
 assert.match(printable,/<text/);for(const word of ['Check','every','dependency'])assert.ok(printable.includes(word));
});
