# Central website asset licensing and attribution register

Decision recorded 2026-12-07: create one centralized, publicly accessible credits/licensing page for the entire Myriad Green website, including ecommerce and service pages, linked discreetly from the site (proposed footer link: Asset credits). The original deferral ended when work resumed on the mobile restoration and credits page.

## Requirements
- Record every third-party image, texture, icon, font, video, library and reused code snippet where applicable, its original source URL, creator, license/version, required notices, modifications, media ID/file, and deployment locations.
- Keep evidence of permission, license terms and source acquisition. Distinguish trademarks/manufacturer logos from copyright licenses; do not imply endorsement.
- Central page must be publicly reachable via a small, accessible link. Use contextual credits where applicable license requires them or where a central link is insufficient. Preserve copyright notices in distributed code where required.
- Do not remove existing credits until replacement is published and verified against each applicable license. A central page alone does not guarantee compliance.
- Initial entry: Solar System Scope planetary textures, https://www.solarsystemscope.com/textures/, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/; adapted colors, crops, and eventual resizing/format conversion. WordPress attachment IDs 10797–10816; irrigation equipment page 10164, /shop-irrigation-equipment/. Four fictional dwarf planet textures are artistic reconstructions. Attribution is available from the global footer’s Image & Asset Credits link.
- Audit historic assets across service website and ecommerce; mark unknown provenance TO_CONFIRM and replace or obtain permission as needed. Keep register synchronized with Git and deployment evidence.
- Public location is /asset-credits/ and the shared footer label is Image & Asset Credits.
- Acceptance gates: register completeness, per-license review, page published, sitewide link reachable, contextual notices retained where required, public readback and regression check.

Status: PUBLISHED. The global footer links to the credits page. The attribution line above the galaxy was removed from WordPress page 10164.

## Publication and verification

- Published [Image & Asset Credits](https://myriadgreen.co.za/asset-credits/) as WordPress page 10817. It names Solar System Scope and INOVE, links the texture collection and CC BY 4.0, records the adaptations, and identifies the galaxy as the deployment location.
- Added the footer link to the legal navigation of the global Elementor footer template 9431. Verified rendered footer output on the service home, irrigation equipment and credits pages. Followed the link in a fresh desktop browser response. The canonical URL initially served a cached footer, so general cache convergence still needs confirmation.
- Verified the public credits page, footer link, source and licence links, and description of the adaptations. The footer’s responsive rules keep legal links in view on narrow layouts. Review other assets as their provenance becomes available.
