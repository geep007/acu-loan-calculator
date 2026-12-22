# Release notes

## v19.4.0 (2026-12-22) – production release
- Code identical to v19.4.0-test except: `APP_VERSION = '19.4.0'` and Submit is enabled (no disabled button, test note or `SUBMIT_DISABLED` guard).
- Bonaire block in the on-screen assessment summary; New Car maximum term 84 months for all amounts and regions. See v19.4.0-test.

## v19.4.0-test (2026-12-22)
- Bonaire: when the Maximum Lending Amount is filled, the on-screen Loan Assessment Summary now shows a "Bonaire assessment" block (amount in XCG + "Calculation model attached: <file name>" or "No file attached"), the same rows as the summary PDF, which already had them. Placed just before the outcomes table, as in the PDF.
- New Car: maximum term 84 months for every amount and every region (Curaçao, Sint Maarten, Bonaire). The amount/region bands (60/72/84) are replaced by a flat 84 in `maxTerm`. No calculation changes.

## v19.3.0 (2026-12-14) – production release
- First hosted release for the live staff page. Code identical to v19.3.0-test except: `APP_VERSION = '19.3.0'`, `RELEASE_DATE = '2026-12-14'`, and Submit is enabled (the disabled button, the "Submission disabled on the test version." note and the `SUBMIT_DISABLED` guard are removed).
- Includes everything since 18.1.0: Actual/365 dated schedule (monthly and biweekly), uncollected interest, biweekly insurance distribution, APR by the EU method (insurance included for Bonaire only), the Bonaire additional credit assessment section, semi-monthly removed, code hosted here and loaded with SRI.

## v19.3.0-test (2026-12-11)
- APR (EU method) includes insurance for Bonaire and excludes it for Curaçao and Sint Maarten, based on the Region field (`CODE_RULES.aprIncludesInsurance`; replaces `APR_INCLUDES_INSURANCE`). The label reads "APR (EU method, incl. insurance)" or "(excl. insurance)". No other changes.

## v19.2.0-test (2026-12-11)
- Biweekly loans use the same Actual/365 dated engine as monthly loans: 26 installments a year (term months × 26/12), every 14 days from the first payment date.
- Uncollected interest: if an installment does not cover the interest due, the shortfall is collected first from the next installments and never added to the principal. It is shown in the schedule.
- Biweekly insurance: monthly premium × insured months, spread evenly over the insured installments (the last one absorbs the rounding). TDSR/NTHP/CBS use (installment + insurance) × 26/12.
- APR (EU method) on the actual payment dates, shown in the calculator and the summary. `APR_INCLUDES_INSURANCE` (default false).
- Semi-monthly removed. Monthly results unchanged.

## v19.1.1-test (2026-12-09)
- First hosted release. The calculator code moves out of the Webflow page custom code into `dist/acu-calculator.js` and `dist/acu-calculator.css`, loaded from jsDelivr pinned to this tag with SRI.
- Logic unchanged from 19.1.0-test (Actual/365 engine, Bonaire section, test-page Submit disabled). Only the version changes (`APP_VERSION = '19.1.1-test'`).
- The markup is rendered by the script into `#acu-calculator`; the script starts on `DOMContentLoaded`, so the CMS lists and the sid restore script are always ready first.
- Test page only. The live page keeps its 18.1.0 page code.
