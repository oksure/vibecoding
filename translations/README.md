# Reviewed English for the web and PDF

Students submit the authoritative manuscript in `ko/`. English is added separately by the teaching team when requested. This workflow does not call a translation API or run a translation model.

- `reviewed.ko-en.json` stores complete translated text blocks, with protected inline markers for links and code.
- `glossary.ko-en.json` supplies shared titles and navigation labels.
- `diagrams.ko-en.json` and `diagrams/` retain reviewed English diagrams tied to the exact Korean source.

`tools/pretranslate.mjs` attaches these translations to the Korean reading and review pages. The KO/EN control displays the saved text at the same URL and selects the corresponding downloadable PDF.

`tools/build pdf en` builds the English PDF from the current Korean reading pages and the same saved translations. It refreshes missing or stale HTML, preserves executable code and source images, and carries over translated captions, tables, notes, and links. It does not edit the older generated manuscripts in `en/`. Its per-page translation report is written to `_pdfbuild/en/translation-report.json`.

A new or changed section without a complete reviewed translation stays Korean on the web, with EN disabled for that page. In the English PDF, that entire section is retained in Korean with an English pending notice. Missing English does not block the Korean manuscript build or publication. Adding its translations updates both the EN web view and the English PDF on the next deployment.

Check changes with `npm test`, `tools/build html ko`, and `tools/build pdf en`. To require complete English on every current web page, attach translations with `node tools/pretranslate.mjs ko/_book _reviewbuild/ko/_book`, then run the same command with `--check`.
