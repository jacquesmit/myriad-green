# Myriad Green responsive width and card media standard

**Scope:** Every new or materially changed Myriad Green public page, including Journal lists, categories, articles, service pages, shop departments and sub-departments. This rule does not authorize changes to unrelated live templates.

## Width contract

- Separate the **page shell** from the **reading width**. Header, section containers, card grids and navigation align to the same site gutters. Where the template is intended to span the site, it expands with the available viewport; no inherited Rey/Elementor desktop cap or fixed-width inner container should quietly narrow it. Keep long prose readable at about 65–75 characters per line inside the wider shell.
- One gutter token per template family. The Journal uses `clamp(16px, 3.25vw, 68px)`. Where inherited wrappers add margins/padding, reconcile the wrappers instead of compounding their gutters. Header, breadcrumb/nav, and cards or article surface must share left and right rails within 2 CSS px.
- Responsive grids use zero-safe tracks (`minmax(0, 1fr)`) and children that can shrink (`min-width: 0`). Journal archive/list cards use 1 column on phones, 2 on tablet, 3 at ordinary desktop, 4 from 1500 px, and 5 from 2200 px. Columns never disappear behind a theme's late masonry positioning. Editorial article sections can stack or split into columns independently; no mandatory fixed columns in prose.
- No unintended horizontal scroll, overlap, off-screen controls, clipped text, or repeated headline caused by two templates. Test with long real titles and labels, not just lorem ipsum. At 200% zoom, people must still be able to read the article and use navigation.

## Card image contract

- The card owns one consistent media box and aspect ratio. Both the thumbnail link wrapper and the loaded image must fill that box; define height/width on the actual wrapper, not just the image. No stretching, blank gutter, or accidental crop from legacy aspect ratios or lazy-load wrappers.
- Photos and decorative illustrations: use `object-fit: cover`, with an intentional focal point and no crop that loses the subject. Editorial artwork designed for a card should fill the exact frame. Text-bearing official notices: keep the content readable via an intentional `contain`/neutral frame treatment and link to or show the full original in the article. Never reuse misleading imagery as evidence.
- Check a recent illustration, a legacy portrait or mismatched photo, and a notice block. Check the actual loaded image, not the placeholder.

## Acceptance before calling it finished

Test **360, 390, 768, 1280 or 1366, 1920, and 2560 CSS px** (also 320 px reflow where applicable). Record the tested URL, viewport and observed geometry or screenshot. Check all affected page types and URLs; the main list passing does not establish individual article or category parity. On the Journal, click list → category → article → Journal and service links. Verify long headlines, images, spacing, keyboard focus, and no page-width overflow. Mark any unavailable real-browser viewport `NOT_VERIFIED`; a CSS rule or a responsive emulation is not evidence of testing every physical device. Keep the written rule, implementation and release evidence together.
