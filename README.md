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

This edition adapts the public research, editorial notes and selected illustrations from [Siegfried H. Horn, A Life in Context](https://horn-life-in-context-car.bigwallaby128.chatgpt.site/). The first synchronization used exhibition version 7 as the starting point for [reviewed synchronization](tools/README.md). The [GitHub Actions review](tools/ACTIONS.md) shows the private comparison in the browser and links to a protected GitHub approval. Publication requires a matching edition and a recorded decision by the editor.

The current edition offers eight reading paths through 24 stories. [Diary & press](https://fabio-adl.github.io/AHX/#press) provides 82 comparisons with published accounts. The pilot contains 86 diary records in total. The [ADL periodicals filter](https://fabio-adl.github.io/AHX/#sources/adl) lists 116 distinct issues. The issue link opens the catalog record. Use the printed page in the credit to locate an article. Catalog dates can differ from the printed date, as in the March 1973 Lake Union Herald.

Only six short quotations appear in the Explorer’s diary excerpt section. Their publication history is documented below; it is not a grant of reuse permission to AHX. They were previously quoted or reproduced in Lawrence T. Geraty’s [1999 Spectrum article](https://www.andrews.edu/library/car/cardigital/Periodicals/Spectrum/1999_Vol_27/2_Spring_1999.pdf). Other diary records use editorial notes and links to selected details in the original exhibition. No complete transcriptions or private repository connections are included.

Seven other collection previews offer sample readings with documentary references. The radio preview uses print and photographic records. No audio is bundled. Search runs in the browser. The prototype links to public ADL records without a live Islandora query.

## Contributing

- `records.js` holds sources, Horn stories, reading paths, diary and press comparisons, profiles and dates. The key `hornRegister` is Horn’s list of printed letters. The older `register` continues to identify the Byington family inventory. Source records include the title, type, date, image key, credit, editorial context and public URL when available. Visible credit notes distinguish bibliographic provenance from unresolved reuse permissions. The [rights inventory](docs/rights-inventory.csv) records the evidence and outstanding review for each local image and diary reference.
- `collections.js` specifies collection order, featured items, stories, linked subjects and timeline entries. Stable keys are used in URL fragments. Multiple collections can share a year. Keep the original links to the 1973 comparison and all existing bookmark keys working.
- `explorer.js`, `explorer.css` and `index.html` implement navigation and display. Content is trusted, reviewed editorial text. Do not feed untrusted markup into the templates.
- Run `node tests/check.cjs` with Node 20 or later to exercise navigation, cross-references and image paths. Check responsive layouts and keyboard navigation in a browser before release.

## Sources and permissions

Source credits document provenance. Reproduction permission for AHX is recorded separately for each asset in the [rights review](docs/RIGHTS.md) and [rights inventory](docs/rights-inventory.csv). Availability in the source exhibition, a public catalog or a digitized periodical does not establish permission for redistribution. An editorial publication approval does not by itself document a rights holder’s permission.

The snapshot reviewed on January 1, 2027 contains 57 local images in the Horn pilot and six images in other collection previews. The earlier reference to “48 additional” images described an expansion, not the current total. The Horn images have the following documentary status:

| Status | Horn images | Meaning |
| --- | ---: | --- |
| Open license confirmed at the source | 1 | Batavia, CC BY-SA 3.0; attribution and adaptation obligations still apply. |
| Conditional reuse basis | 1 | The NASA photograph in `launch`; the original photograph and rights in the complete magazine crop remain unconfirmed. |
| Institutional clarification pending | 55 | Credits and sources are identified, but the reviewed evidence does not establish AHX reproduction permission. |

The [source exhibition’s About & credits page](https://horn-life-in-context-car.bigwallaby128.chatgpt.site/#about) states that final curatorial review and reproduction permissions remain pending for public release. Geraty’s [1999 Spectrum article](https://www.andrews.edu/library/car/cardigital/Periodicals/Spectrum/1999_Vol_27/2_Spring_1999.pdf#page=21), printed p. 19, note 2, reports permission from Horn’s widow for his use of the diaries in that article. This is historical permission evidence, not a documented extension to AHX. The six quotations and the two local manuscript reproductions, `journal` and `index`, retain pending review notes.

For Horn’s archival provenance and access restrictions, consult the [Siegfried H. Horn Collection finding aid, Collection 78](https://www.centerforadventistresearch.org/wp-content/uploads/collections/C0078%20-%20Siegfried%20H.%20Horn%20Collection.pdf#page=4), and the [CAR permissions policy](https://centerforadventistresearch.org/legal-info/). Custody of an original or provision of a Loma Linda University scan does not establish ownership of copyright. Some diary portions may have restrictions; confirm the specific volume and page with the institution. The [Byington-Amadon finding aid, Collection 12](https://centerforadventistresearch.org/wp-content/uploads/2023/03/Byington-Amadon-Diaries-12.pdf) belongs to the separate Byington preview.

Official source references also include the [Encyclopedia of Seventh-day Adventists](https://encyclopedia.adventist.org/), [HIAP photograph 210](https://digitalcommons.andrews.edu/hiap-photos/210/), and the [Review and Herald, February 15, 1973, p. 24](https://documents.adventistarchives.org/Periodicals/RH/RH19730215-V150-07.pdf#page=24). The inventory distinguishes inspected rights evidence from bibliographic URLs whose individual rights statements were not verified. It does not certify the accessibility or license of every linked issue.

The [Batavia photograph](https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_De_Kali_Besar_Zuid_in_de_Chinese_wijk_van_Batavia_TMnr_60030933.jpg) is by an unknown photographer, February 23, 1936. Credit: Collectie Wereldmuseum (v/h Tropenmuseum), part of the National Museum of World Cultures, TMnr 60030933, via Wikimedia Commons, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). It is cropped and toned for display; image adaptations remain under CC BY-SA 3.0. This image’s license does not license the whole site. The [John Byington portrait record](https://commons.wikimedia.org/wiki/File:John_Byington.jpg), outside the Horn pilot, identifies that image as public domain in the United States; status elsewhere has not been verified. Libre Franklin and Source Serif 4 are bundled under the SIL Open Font License in `assets/fonts/`.

Display crops and tones vary by layout. `index.jpg` is also used as a rotated, toned background texture. The portable HTML embeds every local JPEG. Resolve the scope of permission or another applicable institutional basis for public display, adaptations, GitHub distribution and the portable copy before treating pending assets as cleared. Record any fair-use assessment separately from permission granted by a rights holder. A pending record is a documentation gap, not by itself a finding of infringement.

Third-party materials retain their respective rights. Keep unpublished scans, full transcripts, credentials, signed permissions and donor correspondence out of this public project. Store supporting correspondence in the institutional record and publish only a sanitized permission reference and its scope. Do not mark an item cleared without evidence covering the identified file and intended use.
