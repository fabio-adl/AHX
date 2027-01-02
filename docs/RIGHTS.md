# Image and documentary reproduction rights review

Review date: January 1, 2027. Source snapshot: [`1d3c9b7b80a40f68d3a11360bc8138e8d50922ec`](https://github.com/fabio-adl/AHX/commit/1d3c9b7b80a40f68d3a11360bc8138e8d50922ec).

This review documents evidence and unresolved questions. It does not grant new rights, certify legal clearance or determine that a pending use is infringing. Supporting institutional agreements and correspondence were not examined. No permission request has been sent as part of this change.

## Inventory scope

[rights-inventory.csv](rights-inventory.csv) has 149 use-level rows: 63 local JPEG images (57 Horn and six other collection previews), plus 86 Horn diary references. The `journal` record appears in both layers because its image and quotation are separate uses. It must not be counted as two local image files. The six quoted diary records are `dean`, `forum`, `letters`, `journal`, `freedom` and `origins`; quotation text is not copied into the inventory. The other 85 diary records have no local facsimile. There are 84 external `research` detail links among the Horn records.

The source snapshot has 238 source records, including 225 Horn records, 24 stories, eight reading paths, 82 comparisons and 116 distinct ADL issue links. A source record without a local image must not be counted as a bundled scan.

| Horn local-image status | Count | Evidence and unresolved condition |
| --- | ---: | --- |
| `open_license_confirmed_at_source` | 1 | `java` / `city0.jpg`: CC BY-SA 3.0 on the museum-supplied Commons record. Attribution and adaptation terms apply. |
| `conditional_original_identification` | 1 | `launch.jpg`: NASA attribution and NASA media guidelines, but the exact original and complete magazine crop are not cleared. |
| `pending_institutional_review` | 55 | No AHX-specific reproduction grant found in the evidence reviewed. |

The other-preview rows contain one `public_domain_US_per_source` statement for Byington and five institutional-review cases. This US statement is not a worldwide determination. All six local quotations are `quotation_basis_pending`. The remaining 80 diary-reference rows are `reference_only_no_local_facsimile`; this describes the current form of use and does not authorize adding a scan.

## Reading the fields

- `source_credit` preserves the bibliographic credit before this documentary change. `display_credit` is the updated credit in records.js; neither a byline nor an institutional credit certifies ownership.
- `git_blob_sha1` identifies the unchanged JPEG in the reviewed Git tree. It is not a SHA-256 file digest, license or visual-match certification. `source_snapshot_commit` and `source_record_url` retain the audit trail rather than pointing to moving line numbers.
- `rights_status`, `license`, `permission_reference` and `permission_scope` distinguish source licenses, historical permission evidence, conditional cases and missing AHX evidence.
- `verification_limits` separates inspected rights evidence from URLs declared in the project whose individual rights statements were not verified. `rights_holder_or_licensor` remains unconfirmed except for the stated source attribution; `institutional_route` names a route for clarification, not a certified owner.
- `rights_evidence` refers to the sources below. Empty license or permission fields must not be interpreted as public-domain status or consent.

## Evidence and scope qualifications

The original exhibition’s About & credits page states that final curatorial review and reproduction permissions remain pending for public release (S10). Public availability is not a transferable AHX permission.

Geraty’s 1999 article reports use of Horn’s diaries with the widow’s permission, printed p. 19, note 2 (S3). This is a published declaration about that historical use; the underlying grant was not inspected, and no extension to AHX is documented. The six quotations need their own permission evidence or a separately documented institutional fair-use assessment. Do not treat the policy’s paragraph guidance as a universal legal safe harbor.

The CAR finding aid describes contributions from Horn, Elizabeth Horn and Joyce Rochat, and possible restrictions on some diary portions (S5). Confirm specific volume/page restrictions and the current rights holder with CAR. Loma Linda scan provenance must be recorded separately from custody of the original and ownership of copyright.

The Batavia source is explicitly CC BY-SA 3.0 (S1–S2). The visible credit now carries the museum’s attribution and identifies display crops/tones. Image adaptations remain under CC BY-SA 3.0; the image license does not apply to the whole site. No pixel-by-pixel comparison of the local derivative against the source was performed.

For `launch`, the NASA guidelines are a potential basis only after identifying the original photograph and distinguishing any magazine text, caption or layout (S8). No asset has been replaced or relabeled as wholly public domain.

Individual photographs, maps and illustrations may have rights distinct from an article or periodical. Preserve Hewlett’s credit in `gift`, B. de Vries’s map credit in `results`, and Eugenia L. Nitowski’s photograph credit in `greek`. Jan Church Hafstrom’s article byline in `planning` and `lastdig` does not by itself identify the photographer. Unverified full names and successors have not been invented.

## Uses that a clearance decision must address

The current CSS crops and tones images and uses `index.jpg` as a rotated, inverted, low-opacity background texture. The portable build embeds every JPEG. A decision should identify the exact file, original work, rights holder/representative, basis, date, supporting permission reference and applicable limits for public display, image adaptations, repository/ZIP/fork redistribution and portable HTML. Promotional reuse, if proposed later, requires its own scope review. A permission limited to institutional viewing must not be silently expanded to file redistribution. No response is not consent.

Keep signed letters, donor correspondence, sensitive details and unpublished source material in the institutional record. Publish only a sanitized reference and the authorized scope. If a limited permission or institutional fair-use determination is documented later, update the inventory accurately rather than labeling it an unrestricted license.

## Verification limits and maintenance

The review inspected the README, records.js, the complete Git tree, presentation/build code and synchronization documentation. Principal license/policy sources and the source exhibition’s About page were inspected. The ADL catalog page tested, the linked 1973 Review and Herald PDF, and the ASTR form could not be read through the research routes used. The other individual periodical-page licenses were not all inspected. These access limits are not evidence that a license does not exist. No comprehensive copyright registration/renewal search, worldwide public-domain assessment, institutional correspondence search or full visual comparison was performed.

Before introducing or replacing an image, compare its file identity, provenance, intended use and supporting evidence. Retain a pending status until the relevant question is resolved. Review changes to upstream credit fields together with these notes: the synchronization baseline is deliberately unchanged, so these are local editorial credit amendments. An upstream change to the same field may require reconciliation under the existing review workflow.

This change adds documentary records and visible credit notes. It does not add a new automated rights-clearance gate, change publishing controls, replace images, import scans or alter the six quotations. Technical tests can check consistency; they cannot certify a permission’s legal scope.

## Sources

### R1: README at the reviewed source snapshot

[Source](https://github.com/fabio-adl/AHX/blob/1d3c9b7b80a40f68d3a11360bc8138e8d50922ec/README.md). Project scope and source acknowledgements; not an individual permission grant.

### R2: records.js at the reviewed source snapshot

[Source](https://github.com/fabio-adl/AHX/blob/1d3c9b7b80a40f68d3a11360bc8138e8d50922ec/records.js). Source metadata, image keys and editorial references; no AHX-specific rights grants identified.

### R3: Reviewed synchronization documentation

[Source](https://github.com/fabio-adl/AHX/blob/1d3c9b7b80a40f68d3a11360bc8138e8d50922ec/tools/README.md). Read with tools/ACTIONS.md, explorer.js, explorer.css and portable.cjs. Editorial approval is distinct from rights clearance.

### S1: Batavia Commons record, TMnr 60030933

[Source](https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_De_Kali_Besar_Zuid_in_de_Chinese_wijk_van_Batavia_TMnr_60030933.jpg). Museum-supplied image; explicit CC BY-SA 3.0 and specified museum attribution.

### S2: CC BY-SA 3.0

[Source](https://creativecommons.org/licenses/by-sa/3.0/). Attribution, license link, changes and applicable adaptation terms.

### S3: Spectrum 27(2), Spring 1999

[Source](https://www.andrews.edu/library/car/cardigital/Periodicals/Spectrum/1999_Vol_27/2_Spring_1999.pdf#page=21). Printed p. 19, note 2 reports widow permission for Geraty’s article. The issue reserves copyright; no AHX extension documented.

### S4: CAR permissions policy

[Source](https://centerforadventistresearch.org/legal-info/). Custody and copyright differ. General personal/educational website-use language does not establish permission for all AHX reproductions. Do not use the policy’s historical 1923 reference as a current blanket cutoff.

### S5: Siegfried H. Horn Collection 78 finding aid

[Source](https://www.centerforadventistresearch.org/wp-content/uploads/collections/C0078%20-%20Siegfried%20H.%20Horn%20Collection.pdf#page=4). Printed pp. 2–3 document collection provenance and possible restrictions on some diary portions; not a blanket restriction on every diary page.

### S6: HIAP photograph 210

[Source](https://digitalcommons.andrews.edu/hiap-photos/210/). Official individual record inspected; no explicit open license identified in the retrieved description.

### S7: Andrews Horn profile

[Source](https://www.andrews.edu/services/research/faculty_research/horn_award/siegfried-horn.html). Official institutional source inspected; no explicit AHX reuse grant identified.

### S8: NASA images and media guidelines

[Source](https://www.nasa.gov/nasa-brand-center/images-and-media/). Potential reuse basis for identified NASA originals; not clearance for all elements of a magazine crop.

### S9: AUSS copyright guidelines

[Source](https://digitalcommons.andrews.edu/auss/policies.html). Current author guidelines mention a copyright release; not proof of historical ownership or a blanket license to old illustrations.

### S10: Source exhibition, About & credits

[Source](https://horn-life-in-context-car.bigwallaby128.chatgpt.site/#about). Public page inspected January 1, 2027; explicitly states final curatorial review and reproduction permissions remain pending for public release.

### S11: John Byington Commons record

[Source](https://commons.wikimedia.org/wiki/File:John_Byington.jpg). US public-domain statement, with territorial limits; outside the Horn pilot.

### S12: ESDA Horn biography

[Source](https://encyclopedia.adventist.org/article?id=8CAW). Official biography and institutional photo credits inspected; credits are not licenses for AHX or unrelated preview images.

### S13: US Copyright Office, Fair Use Index

[Source](https://www.copyright.gov/fair-use/). Fair use is fact-specific; short quotations and educational purpose are not automatic permission.

### S14: US Copyright Office, Circular 1

[Source](https://www.copyright.gov/circs/circ01.pdf). Distinguishes copyright ownership from ownership of a copy and individual contributions from collective works.

