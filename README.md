# ACU Loan Calculation & Assessment Tool

The browser code for ACU Credit Union's internal staff loan calculator: payment calculation (Actual/365 dated schedule for monthly and biweekly loans, APR by the EU method), shares requirement, financial capacity assessment, the Bonaire additional credit assessment, the summary and amortization PDFs, and the submission payload.

The page runs on Webflow. This repository only holds the code. **No configuration or secrets live here:** rates, fees, product limits, family references, texts and the submit flow URL are read at runtime from hidden Webflow CMS Collection Lists on the page.

## Files

| File | What it is |
|---|---|
| `dist/acu-calculator.js` | The calculator. Renders its markup into `<div id="acu-calculator"></div>` and starts on `DOMContentLoaded`, after the CMS lists and the sid restore script. |
| `dist/acu-calculator.css` | Styles for the calculator. |

## How the page loads it

Only tagged releases are used, through jsDelivr, pinned to the tag and checked with Subresource Integrity. Never use `@latest`, a branch name or an untagged commit.

Page head (custom code):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/geep007/acu-loan-calculator@v19.4.0/dist/acu-calculator.css" integrity="sha384-OMzmzclJcrpb3uj6S/2rhh/9uw8QCy4u3rsMs2w1MNJRT5XI+4X+WTY6CpnwJLZ9" crossorigin="anonymous">
```

Page footer (custom code): `<div id="acu-calculator"></div>`

Script: `https://cdn.jsdelivr.net/gh/geep007/acu-loan-calculator@v19.4.0/dist/acu-calculator.js`, registered in Webflow as the hosted script **AcuCalculator** (version = release version, integrity `sha384-qxpw5XMEsOFvVhYGd86XdTujgEfVSaWSDpyUFIRHm4xLaRcjYIZ2lsF2UTrXt/0u`) and applied to the page footer. jsPDF and jsPDF-AutoTable stay in the page head.

## How to release

1. Change `dist/acu-calculator.js` and/or `dist/acu-calculator.css`. Set `APP_VERSION` and `RELEASE_DATE` near the top of the JS, and the version in the CSS header comment.
2. Run the test suite (kept with the internal project files) against the new files.
3. Add an entry to `RELEASE-NOTES.md`, commit, and create a **new** tag, e.g. `v19.4.1` (or `v19.5.0-test` for a test-page release). Never move or reuse a tag: jsDelivr caches tagged files permanently, so a changed file under an old tag would break its SRI hash.
4. Compute the new SRI hashes: `openssl dgst -sha384 -binary dist/acu-calculator.js | openssl base64 -A` (prefix `sha384-`), same for the CSS.
5. Check that jsDelivr serves exactly the tagged files: download `https://cdn.jsdelivr.net/gh/geep007/acu-loan-calculator@<tag>/dist/acu-calculator.js` and compare the hash.
6. In Webflow: register a new version of the hosted script **AcuCalculator** (new URL with the new tag, new integrity hash, version = release version), apply that version to the page, and update the CSS `<link>` (URL and integrity) in the page head. Publish to staging first and check the page.

Rollback: point the page back to the previous tag's URLs and hashes.
