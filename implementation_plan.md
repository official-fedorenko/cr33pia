# Translate Website to English

## Goal Description

Translate all visible Russian text on the website to English, including HTML content, placeholder texts, button labels, aria attributes, and any UI strings in JavaScript. Preserve functionality, IDs, and SEO structure.

## User Review Required

[!IMPORTANT]
> Please review the proposed translation changes and confirm if any specific phrasing or branding should be preserved.

## Open Questions

- Do you want the meta description and keywords to be fully rewritten in English, or keep the original keywords?
- Should the email placeholder remain in the same format (`your@email.xyz`)?

## Proposed Changes

---
### [MODIFY] [index.html](file:///c:/webprojects/webservice/cr33pia/index.html)
- Replace all Russian UI strings with English equivalents.
- Update meta description and og:description to English.
- Update navigation link texts, section headers, button texts, form placeholders, and footer links.

---
### [MODIFY] [app.js](file:///c:/webprojects/webservice/cr33pia/app.js)
- Update placeholder text in the subscription form.
- Translate button inner texts and aria-labels (`title` attributes) for player controls.
- Adjust any Russian console messages if present.

---
## Verification Plan

**Automated Tests**
- Run `npm run dev` and open the site in a browser to verify all UI text is in English.
- Use a simple script to crawl the DOM and ensure no Russian characters remain in visible text nodes.

**Manual Verification**
- Visually inspect each section (navigation, hero, tracks, about, platforms, community, player, subscribe, footer) for correct English translations.
- Test the subscription form to ensure placeholder and button work.
- Verify player aria-labels display correct English tooltips.
