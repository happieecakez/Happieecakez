HAPPIEE-CAKEZ — BACKGROUND IMAGE ASSETS
=======================================

Decorative background images for the public-facing website redesign.

Files:
- hero-background.jpg       Homepage hero.
- page-frame-background.jpg Brownies and About page headers / selected sections.
- customize-background.jpg Customize enquiry page.
- offers-background.jpg    Offers and combos page.
- footer-background.jpg    Newsletter / footer area.

Implementation notes:
- Background assets only; do not use them as product-card images.
- Keep all text and controls in React/HTML, never baked into the images.
- Use background-size: cover and tune background-position per breakpoint.
- Add a translucent cream overlay behind text where contrast needs improvement.
- On mobile, adjust background-position or use a cream fallback if cropping harms readability.
- Preserve existing application architecture and image optimization practices.
- Do not change database, authentication, authorization, or production data.
