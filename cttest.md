# cttest — BigCommerce Skills Test

## Approach

### 1. Category Page Color Swatches (Primary Task)

Implemented async color swatches for product listing cards on category pages using the BigCommerce Stencil `util-api`.

**How it works:**

1. **Mount Points** — Added `<div class="card-swatches" data-product-id="{{id}}">` to `card.html` and `list-item.html` templates so each product card has a swatch container.

2. **Swatch Partial** — Created `templates/components/products/swatches.html`, a lightweight Handlebars partial that iterates through `{{product.options}}`, filters for `type === 'Swatch'`, and renders colored `<button>` elements with proper `aria-label` and background colors (supporting single, two-tone, and three-color swatches, plus pattern images).

3. **SwatchLoader JS Module** — Created `assets/js/theme/global/swatches.js` containing a `SwatchLoader` class that:
   - Iterates all `[data-product-id]` swatch containers on page load
   - Calls `utils.api.product.getById(productId, { template: 'products/swatches' })` to fetch swatch data per product
   - Injects the returned HTML into each card's swatch container
   - Binds click handlers using `utils.api.productAttributes.optionChange()` so clicking a swatch updates the card image to the selected color variant — without leaving the category page

4. **Faceted Search Integration** — Re-runs swatch loading after faceted-search listing refreshes so swatches persist across filter/sort changes.

5. **Styles** — Added `.card-swatches` and `.card-swatch` styles: 16×16px color circles, `box-shadow` on active state, hover tooltip showing color name, and smooth transitions.

### 2. UI/Design Improvements (Visual Enhancement)

Upgraded the default Cornerstone Light theme to a premium warm design:

- **Color Palette** — Replaced generic grays with warm **charcoal (#2d2d2d)** and **gold (#c9a96e)** accents throughout
- **Typography** — Switched from Karla/Montserrat to **Inter** (body 400, headings 700) for a clean, modern look
- **Product Cards** — Hover lift animation with shadow + image zoom effect
- **Navigation** — Sticky header with glassmorphism blur, uppercase nav links with gold underline on hover
- **Buttons** — Gold primary buttons with hover glow and subtle transforms
- **Footer** — Dark charcoal background with gold heading accents
- **Swatches** — Circular ring selection indicator with smooth transitions
- **Forms** — Gold focus ring on inputs
- **Rating Stars** — Gold filled stars

## Files Changed

### Templates (Handlebars)
- `templates/components/products/card.html` — Added swatch container `div` below price
- `templates/components/products/list-item.html` — Added swatch container for list view
- `templates/components/products/swatches.html` — NEW: Swatch partial rendering color option buttons

### JavaScript
- `assets/js/theme/category.js` — Instantiates SwatchLoader on page init and faceted-search updates
- `assets/js/theme/global/swatches.js` — NEW: SwatchLoader class with util-api fetch + DOM injection
- `assets/js/test-unit/theme/global/swatches.spec.js` — NEW: Unit tests for SwatchLoader

### Styles (SCSS)
- `assets/scss/components/citadel/cards/_cards.scss` — Card swatch layout + hover styles
- `assets/scss/components/stencil/_custom-enhancements.scss` — NEW: Premium UI overrides (hover animations, glassmorphism, gold accents)
- `assets/scss/components/_components.scss` — Added import for custom enhancements

### Configuration
- `config.json` — Updated color palette, fonts, button styles, nav colors, footer bg, rating colors

## Store Preview Code

`s3pjudjj76`

> **Note:** If the preview code has expired, please visit the store URL directly:
> https://store-lhw3usdrfj.mybigcommerce.com

## Verification

```bash
# Run unit tests
npm test -- --runInBand assets/js/test-unit/theme/global/swatches.spec.js

# Lint SCSS
npx stylelint assets/scss/components/citadel/cards/_cards.scss

# Build theme
npm run build
```
