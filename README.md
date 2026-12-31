# Adventist History Explorer

A navigable English-language prototype for the Adventist Digital Library. It pairs short readings with credited sources and lets visitors move between collections through shared people, places, subjects and dates.

## Open the prototype

[Open the live prototype](https://fabio-adl.github.io/AHX/). The public GitHub Pages branch contains the static exhibition and its sharing metadata. The main branch also includes these notes, the portable build script and the tests.

Download the repository as a ZIP, extract it and open **index.html** in a current browser. Keep the assets folder and scripts beside the HTML file. There are no package dependencies or API keys. In a local checkout you can also run `python3 -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/.

For a single portable HTML file, run `node portable.cjs` from this folder. The file is written one level above the checkout. It works offline except for external reference links. Saved items use browser storage when available and do not synchronize between devices.

## A five-minute tour

1. Start with [Mission and internment](https://fabio-adl.github.io/AHX/#path/mission). In the third story, compare [Jeanne’s message](https://fabio-adl.github.io/AHX/#compare/message) with the February 1944 report. When did she write? When could readers in India learn the news?
2. Visit [Shechem, Heshbon and Andrews](https://fabio-adl.github.io/AHX/#path/expeditions). Compare Horn’s notes on [object 1668](https://fabio-adl.github.io/AHX/#compare/signs) with the published photograph. Follow the credit for a close look at the drawing in the original exhibition.
3. In [The reluctant dean](https://fabio-adl.github.io/AHX/#compare), compare the diary with the two printed accounts. Read the university directory for a clue about the author of the announcement.
4. Search for **Catharine** to find the Byington family inventory. Visit [1974](https://fabio-adl.github.io/AHX/#timeline/1974) to see two collections share a year. Save an item to revisit later.

## Scope

This edition adapts the public research, editorial notes and selected illustrations from [Siegfried H. Horn, A Life in Context](https://horn-life-in-context-car.bigwallaby128.chatgpt.site/) through version 7. Version 7 is the starting point for [reviewed synchronization](tools/README.md). The [GitHub Actions review](tools/ACTIONS.md) shows the private comparison in the browser and links to a protected GitHub approval. Publication requires a matching edition and a recorded decision by the editor.

The initial synchronized edition offers seven reading paths through 21 stories. [Diary & press](https://fabio-adl.github.io/AHX/#press) pairs 57 diary references with published accounts. Four more diary records appear elsewhere in the pilot. The [ADL periodicals filter](https://fabio-adl.github.io/AHX/#sources/adl) lists 93 distinct issues. The issue link opens the catalog record. Use the printed page in the credit to locate an article. Catalog dates can differ from the printed date, as in the March 1973 Lake Union Herald.

Only six short quotations appear in the Explorer’s diary excerpt section. They were previously quoted or reproduced in Lawrence T. Geraty’s [1999 Spectrum article](https://www.andrews.edu/library/car/cardigital/Periodicals/Spectrum/1999_Vol_27/2_Spring_1999.pdf). Other diary records use editorial notes and links to selected details in the original exhibition. No complete transcriptions or private repository connections are included.

Seven other collection previews offer sample readings with documentary references. The radio preview uses print and photographic records. No audio is bundled. Search runs in the browser. The prototype links to public ADL records without a live Islandora query.

## Contributing

- `records.js` holds sources, Horn stories, reading paths, diary and press comparisons, profiles and dates. The key `hornRegister` is Horn’s list of printed letters. The older `register` continues to identify the Byington family inventory. Source records include the title, type, date, image key, credit, editorial context and public URL when available.
- `collections.js` specifies collection order, featured items, stories, linked subjects and timeline entries. Stable keys are used in URL fragments. Multiple collections can share a year. Keep the original links to the 1973 comparison and all existing bookmark keys working.
- `explorer.js`, `explorer.css` and `index.html` implement navigation and display. Content is trusted, reviewed editorial text. Do not feed untrusted markup into the templates.
- Run `node tests/check.cjs` with Node 20 or later to exercise navigation, cross-references and image paths. Check responsive layouts and keyboard navigation in a browser before release.

## Sources and permissions

The 48 additional printed details and photographs come from the public Horn exhibition. The source index and the individual records credit the original photographers, publications, repositories and authors. See the [Center for Adventist Research finding aid](https://centerforadventistresearch.org/wp-content/uploads/2023/03/Byington-Amadon-Diaries-12.pdf), the [Encyclopedia of Seventh-day Adventists](https://encyclopedia.adventist.org/), the [Andrews University excavation archive](https://digitalcommons.andrews.edu/hiap-photos/) and the [Review and Herald, February 15, 1973, page 24](https://documents.adventistarchives.org/Periodicals/RH/RH19730215-V150-07.pdf#page=24).

Display crops and tones vary by layout. The [Batavia photograph](https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_De_Kali_Besar_Zuid_in_de_Chinese_wijk_van_Batavia_TMnr_60030933.jpg) is credited to Wereldmuseum / Tropenmuseum, TMnr 60030933, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). See also the [John Byington portrait record](https://commons.wikimedia.org/wiki/File:John_Byington.jpg). Libre Franklin and Source Serif 4 are bundled under the SIL Open Font License in `assets/fonts/`.

Third-party materials retain their respective rights. Review image permissions, source descriptions and editorial copy with the institution before an official launch. Keep unpublished scans, transcripts, credentials and donor correspondence out of this public project.
