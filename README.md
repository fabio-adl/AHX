# Adventist History Explorer

A navigable English-language prototype for the Adventist Digital Library. It pairs short readings with credited sources and lets visitors move between collections through shared people, places, subjects and dates.

## Open the prototype

Download the repository as a ZIP, extract it and open **index.html** in a current browser. Keep the assets folder and scripts beside the HTML file. There are no package dependencies or API keys. In a local checkout you can also run `python3 -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/.

For a single portable HTML file, run `node portable.cjs` from this folder. The file is written one level above the checkout. It works offline except for external reference links. Saved items use browser storage when available and do not synchronize between devices.

## A five-minute tour

1. Choose **Explore collection** on the opening photograph of Siegfried Horn. Read **The reluctant dean** and compare the January 1973 diary entry with two accounts in the church press.
2. Open **Diary excerpts** and select **A question of authority**. Follow the link to **The 1919 Bible Conference**. Consider why the dates of the meeting, the archival discovery and publication matter.
3. Search for **Catharine**. Compare the 1863 timeline entry with the family inventory in **John Byington Diaries**.
4. Open **Women in Adventist History** and follow Nanibala’s story to **Adventist Missionaries**. Bookmark an item to revisit in **Saved**.

## Scope

The pilot includes five Horn stories and six brief selections previously quoted or reproduced in Lawrence T. Geraty’s [1999 Spectrum article](https://www.andrews.edu/library/car/cardigital/Periodicals/Spectrum/1999_Vol_27/2_Spring_1999.pdf). Seven collection previews offer sample readings with documentary references. The radio preview uses print and photographic records. No audio is bundled.

This is an editorial prototype. It contains no complete diary transcriptions or private repository connections. The search index is local to this selection. There is no live Islandora integration or production deployment configuration.

## Contributing

- `records.js` holds sources, Horn stories, profiles and dates. Source records include the title, type, date, image key, credit, editorial context and public URL when available.
- `collections.js` specifies collection order, featured items, stories, linked subjects and timeline entries. The stable keys are used in URL fragments.
- `explorer.js`, `explorer.css` and `index.html` implement navigation and display. Content is trusted, reviewed editorial text. Do not feed untrusted markup into the templates.
- Run `node tests/check.cjs` with Node 20 or later to exercise navigation, cross-references and image paths. Check responsive layouts and keyboard navigation in a browser before release.

## Sources and permissions

The source index and the individual records credit the original photographers, publications, repositories and authors. See the [Center for Adventist Research finding aid](https://centerforadventistresearch.org/wp-content/uploads/2023/03/Byington-Amadon-Diaries-12.pdf), the [Encyclopedia of Seventh-day Adventists](https://encyclopedia.adventist.org/), the [Andrews University excavation archive](https://digitalcommons.andrews.edu/hiap-photos/) and the [Review and Herald, February 15, 1973, page 24](https://documents.adventistarchives.org/Periodicals/RH/RH19730215-V150-07.pdf#page=24).

Display crops and tones vary by layout. The [Batavia photograph](https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_De_Kali_Besar_Zuid_in_de_Chinese_wijk_van_Batavia_TMnr_60030933.jpg) is credited to Wereldmuseum / Tropenmuseum, TMnr 60030933, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). See also the [John Byington portrait record](https://commons.wikimedia.org/wiki/File:John_Byington.jpg). Libre Franklin and Source Serif 4 are bundled under the SIL Open Font License in `assets/fonts/`.

Third-party materials retain their respective rights. Review image permissions, source descriptions and editorial copy with the institution before an official launch. Keep unpublished scans, transcripts, credentials and donor correspondence out of this public project.
