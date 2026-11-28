# Privacy policy: problems found (28 November 2026)

Checked the live and staging privacy policy (`/policies/privacy-policy`) against the site as it is now. Not legal
advice: the client should have the policy reviewed before go-live. Facts marked "confirm" need the client.

## Fixed on staging

- `info@site-sales.co.uk` (3 places) changed to `info@regenta.co.uk`, the address in the site footer. Nothing else in those sentences changed.
- The "How we use cookies" section was out of date (it described a single "traffic log" cookie). Replaced with a short, accurate summary that links to the new cookie policy.

## Problems still in the policy

1. **Who the controller is.** It names "Regenta and Regenta Development" but gives no legal entity, company number or registered address. Companies House: company 02406015 is **REGENTA LTD**, registered office Haslers, Old Station Road, Loughton, Essex, IG10 4PL (the footer shows 14 Devonshire Square, London). Confirm whether "Regenta Development" is a separate company; if so it needs its own details.
2. **ICO registration.** No ICO fee/registration number, and a search of the ICO register didn't find "Regenta Ltd". Confirm the data protection fee is paid and add the number.
3. **Wrong law names.** "General Data Protection Regulation 2018 (GDPR)" should be the UK GDPR, alongside the Data Protection Act 2018.
4. **Your rights are incomplete.** Only access and correction are covered. Missing: erasure, restriction, objection (including to direct marketing at any time), data portability, withdrawing consent, the one-month response time, and the right to complain to the ICO at any time (the policy implies people must come to Regenta first), with the ICO's contact details.
5. **Legal bases are muddled.** "For employment-related purposes" is listed as a basis for website users. Email marketing to individuals generally needs consent under PECR, but consent isn't listed as a basis; marketing is described under legitimate interests.
6. **Sharing with advertising platforms isn't disclosed.** When someone sends an enquiry and has allowed Marketing cookies, the site sends Meta their first name, last name and email (hashed, Meta "advanced matching"), and Google Ads receives hashed customer data (enhanced conversions are switched on). Analytics and advertising providers (Google, Microsoft, Meta, Nextdoor, The Trade Desk, Crimtan) should be named as recipients.
7. **Service providers (processors) aren't listed.** For example Webflow (hosting and form submissions), Cloudflare (the form relay), and any CRM or email tools the client uses. Confirm the full list with the client.
8. **International transfers aren't covered.** Several providers are in the US (Google, Meta, Microsoft, Webflow, Cloudflare). The policy needs to say how these transfers are protected (for example the UK-US data bridge or UK transfer agreements).
9. **Retention.** "2 years" for everything conflicts with legal duties, for example anti-money-laundering records, which must normally be kept for 5 years after a business relationship ends. Set retention per purpose.
10. **Possibly out-of-date services.** Renting, tenancy deposits and Help to Buy (closed to new applications) are described. The "Amazon Web Services, ISO 27018" storage claim should also be checked. Confirm these still apply.
11. **Special category and criminal conviction data.** The policy says these may be processed. Confirm whether that's true; if not, remove it.
12. **Housekeeping.** No "last updated" date; "How we use your personal information" appears twice; it switches between "Privacy Notice", "privacy statement" and "Privacy Policy".

## Site issues found while writing the cookie policy

- **Videos and tours set cookies before consent.** YouTube (11 pages), Vimeo and Matterport embeds load straight away and YouTube sets `VISITOR_INFO1_LIVE`, `YSC` and others before any choice. Under PECR these need consent. Fix options: load embeds only after consent (a click-to-play placeholder), or switch YouTube to `youtube-nocookie.com` and Vimeo to `dnt=1` (reduces but may not remove storage). The cookie policy describes this honestly in the meantime.
- **Google consent-mode signals before consent.** With no choice, Google tags still send cookieless pings (`gcs=G100`) to Google Ads. This is Google's "advanced" consent mode; the ICO hasn't endorsed it. Disclosed in the cookie policy; the analytics agency and client should decide whether to switch to "basic" mode.
- **Consent banner wording and tool lists corrected** to match what actually fires (see the cookie policy).

## Suggested version

A full suggested policy with these fixes written in is at `docs/policies/privacy-policy-suggested.md`, built in
Webflow as `/policies/privacy-policy-suggested` (page 6b0b5ede32114668dd58cfba, noindex, not linked from the site).
Highlighted text (`mark.pp-gap`) is what Regenta still needs to answer. Not yet published to staging.
