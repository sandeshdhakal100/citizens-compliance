// IPO / issue-management procedures (Nepal). A SEPARATE desk: these laws are NOT part of the company's own
// compliance register or Law library. Every source below links straight to the official SEBON copy.
// Reference = [source code, clause, PDF page of that official copy, flag]. 'v' = read and confirmed in the text,
// 'x' = verify clause (number or detail not printed clearly, or not checked in our copy).
// Public statutory content only: no client or company data (the site is public).

const U = 'https://www.sebon.gov.np/uploads/';
// [title, short label, direct URL]. Codes without a URL (SA, CA, CDB) are in the Law library and linked from there.
export const SRC = {
  IR: ['Securities Registration and Issue Regulation 2073 (consolidated to 6th amd. 2079)', 'Issue Regulation 2073', U + '2022/09/13/GG2HU5FYEfB4uEUGdruBb1ASV0XAxfyVvovOYhWp.pdf'],
  IR8: ['Securities Registration and Issue (8th Amendment) Regulation 2083', 'Issue Regulation – 8th amd. 2083', U + '2026/10/06/NwhZidPdX6GPf6mW10nbgpboENtEAwS22cxSINhF.jpg'],
  DIR: ['Securities Issue and Allotment Directive 2074 – in SEBON Compilation of Bylaws, Directives and Directions 2080 (to 7th amd.)', 'Issue & Allotment Directive 2074', U + '2023/06/07/o8mR5IHuhUqqgYL5yxMfvpbvjv5jCK5WhRgkkOcK.pdf'],
  D8: ['Securities Issue and Allotment Directive 2074 – 8th Amendment 2081', 'Issue & Allotment Directive – 8th amd. 2081', U + '2024/11/22/HxoSch9jVeBRB6OJwb8dz5s2oLve7jJLhxBJUpgy.pdf'],
  D9: ['Securities Issue and Allotment Directive 2074 – 9th Amendment 2082', 'Issue & Allotment Directive – 9th amd. 2082', U + '2025/07/07/NOCyiotsMLk5VkYICvgNkxMXRaAppWfA3xsuCOND.pdf'],
  D10: ['Securities Issue and Allotment Directive 2074 – 10th Amendment 2082', 'Issue & Allotment Directive – 10th amd. 2082', U + '2025/11/24/lFpwx4RjKpck89NTdhxvdxQbMi1SMavQko70MDIc.jpg'],
  BB: ['Book Building Directive 2077 (English)', 'Book Building Directive 2077', U + '2023/03/24/3yb6xxkRhiEj055LaZ74VdmwknKhW6TtkDJMPTxR.pdf'],
  SPD: ['Securities Purchase (Public Issue) Directive 2073 – with 4th Amendment', 'ASBA (Securities Purchase) Directive 2073', U + '2023/07/25/3r6rT8AqUms9oaSmVzulsE29CAOKiNOmLxCt7SpV.pdf'],
  CAS: ['Centralised Electronic Public Issue Service (C-ASBA) Directive 2074', 'C-ASBA Directive 2074', U + 'uploads/KIxaama5sPHjTMUBVOdlKKiapKBRGJMMt3osrm2t.pdf'],
  MB: ['Securities Businessperson (Merchant Banker) Regulation 2064 – with 2nd Amendment', 'Merchant Banker Regulation 2064', U + '2025/03/24/CYFTpffbQm3TxCHuOJe3AGfeXDToj5DA6j9TKwPT.pdf'],
  CRR: ['Credit Rating Regulation 2068 – with 1st Amendment', 'Credit Rating Regulation 2068', U + 'uploads/CZ8Fn0CqBcK177CPvx3S8Chsx6nIqgS648Pw7lk1.pdf'],
  LB: ['NEPSE Securities Listing Bylaws 2075', 'NEPSE Listing Bylaws 2075', U + 'uploads/HfeMnw3kbhH1GY1Of3gFIS0yMEFjrzWvElKvwZYF.pdf'],
  FRS: ['SEBON Standard for review of financial statements submitted for public issue 2082', 'SEBON Financial-Statement Review Standard 2082', U + '2026/04/08/wCV4yCeIDBjurrt5ftewEngb5P9Z0qtLl0iXi9YT.pdf'],
  PRE: ['SEBON Notice – no sale of shares in the name of “Pre-IPO” (2082-05-09)', 'SEBON Pre-IPO notice 2082', U + '2025/08/25/57fdEh2dwm4z95GCfxnNt8dTweOcIDNLB0MmUCUK.pdf'],
  ERC: ['SEBON Press release – ERC prior approval for hydropower public issue (2076-02-08)', 'SEBON press release – ERC approval 2076', U + 'uploads/CzIMwtmXPkFrTDQQ8906bd3nTSpGNQFqIYluqEqB.pdf'],
  PREM: ['SEBON Press release – premium pricing of public issue (2075)', 'SEBON press release – premium 2075', U + 'uploads/iZgocIwNGNFARuGnDJ0TDLrP603mUWdIodmla6Be.pdf'],
  MKT: ['SEBON draft policy – market-based pricing of public issue (2083-08-25, DRAFT)', 'SEBON draft market-pricing policy 2083 (draft)', U + '2026/12/11/VJ4LEyvxsAn3O8pVTbQBunT5KrCqdGRqoiyFwYJB.pdf'],
  SME: ['SME Securities Issue and Trading Regulation 2081', 'SME Securities Regulation 2081', U + '2025/04/23/VfCeoQh7h9mkkRmukr27v2pRtqZTEwORSXbaSnDs.pdf'],
  SA: ['Securities Act 2063 - latest amended (SEBON 2024) - NP', 'Securities Act 2063'],
  CA: ['Companies Act 2063 - Law Commission consolidated - NP', 'Companies Act 2063'],
  CDB: ['CDS Bylaws 2068 - with 7th Amendment - NP', 'CDS Bylaws 2068 (to 7th amd.)'],
};

export const ACTORS = {
  co: ['Issuer company', 'teal'], im: ['Issue manager', 'red'], sebon: ['SEBON', 'blue'], nepse: ['NEPSE', 'amber'], cdsc: ['CDSC', 'green'],
  ocr: ['OCR', ''], cra: ['Rating agency', ''], uw: ['Underwriter', ''], bank: ['Banks / ASBA', ''], inv: ['Investors', ''],
};

export const PROCEDURES = [
  // ===================================================================== 1. FIXED-PRICE IPO
  {
    id: 'ipo',
    title: 'Initial public offering (fixed price) – from private company to allotment and listing',
    short: 'IPO – fixed price (at par or premium)',
    end: 'Shares listed and trading',
    summary: 'Convert to a public company, meet the eligibility rules, appoint a licensed issue manager, get a credit rating and underwriting, register the shares and get the prospectus approved by SEBON, publish the offer, run the issue through ASBA / C-ASBA, allot by lottery within the time limit, refund, report and list on NEPSE.',
    facts: {
      head: ['Item', 'Rule', 'Reference'],
      rows: [
        ['Who must make a public issue', 'Selling securities to more than 50 persons at one time', 'Securities Act s.29(1)'],
        ['Company type', 'Only a public company; paid-up at least Rs 1 crore. A private company converts by special resolution (OCR within 30 days of the decision)', 'Companies Act s.11, s.13'],
        ['Size of IPO', '10% to 49% of issued capital (other limits for special cases)', 'Issue Reg. r.9(1)'],
        ['Track record – banks, financial institutions, insurers', 'At least one full audited fiscal year and an AGM held', 'Issue Reg. r.9(2)'],
        ['Track record – other companies', 'One fiscal year as a public company, audited accounts and AGM, required licences, project work started, financial closure, promoters fully paid, underwriting – see r.9(3)', 'Issue Reg. r.9(3)'],
        ['Directors and big holders', 'No director or holder of 1% or more on the CIB blacklist', 'Issue Reg. r.9(2क)'],
        ['Credit rating', 'Rating before the issue; IPO grade at least one notch above the minimum; disclose it in the prospectus', 'Issue Reg. r.9ख; Directive d.3(2क)'],
        ['Issue manager', 'Must use a SEBON-licensed issue manager (merchant banker)', 'Issue Reg. r.45; Securities Act s.63(1)(ग)'],
        ['Underwriting', 'At least 50%; 100% if net worth per share is below face value or the issue is at a premium', 'Directive d.17'],
        ['Face value', 'Rs 100 per share', 'Issue Reg. r.42'],
        ['SEBON fees', 'Registration application Rs 20,000 + registration fee 0.20% of the issue; prospectus processing Rs 25,000', 'Issue Reg. Sch-2, r.43'],
        ['Reserved portions', 'Project-affected locals up to 10%; Nepali migrant workers 10%; employees up to 5% of the public portion; recognised mutual funds as allowed', 'Issue Reg. r.9(4)–(6ग); Directive d.4ख, d.5, d.28(3)'],
        ['Issue open', 'At least 4 working days, at most 15 days (locals 15–30 days)', 'Issue Reg. r.10'],
        ['Minimum application', 'Not more than 50 shares (multiples of 10); natural persons only', 'Directive d.21'],
        ['Allotment', 'Within 30 / 40 / 50 days of close (up to 2 lakh / 2–3 lakh / more than 3 lakh applications); 10-share lots by lottery', 'Directive d.29–30'],
        ['Lock-in', 'Promoters / other group 3 years from IPO allotment (PE/VC 1 year)', 'Issue Reg. r.38'],
        ['Issue-manager fee cap', 'Up to 2% of the issue (minimum Rs 1 lakh); underwriting up to 4%', 'Merchant Banker Reg. Sch-10'],
      ],
      refs: [['SA', 's.29(1)', 9, 'v'], ['CA', 's.11–13', 10, 'v'], ['IR', 'Rule 9', 3, 'v'], ['IR', 'Rule 9ख', 5, 'v'], ['DIR', 'Directive 3(2क)', 51, 'v'], ['IR', 'Rule 45', 19, 'v'], ['DIR', 'Directive 17', 61, 'v'], ['IR', 'Rules 42–43', 19, 'v'], ['IR', 'Schedule 2', 25, 'v'], ['DIR', 'Directives 4ख, 5', 53, 'v'], ['D9', 'Directive 28(3) (9th amd.)', 2, 'v'], ['IR', 'Rule 10', 5, 'v'], ['DIR', 'Directive 21', 63, 'v'], ['DIR', 'Directives 29–30', 67, 'v'], ['IR', 'Rule 38', 17, 'v'], ['MB', 'Schedule 10', 17, 'v']],
    },
    notes: [
      'Only a SEBON-licensed merchant banker may act as issue manager (Securities Act s.63(1)(ग); Merchant Banker Reg. r.16). A stock-broker licence (Broker Reg. r.27) does not include issue management – see the “Issue manager licence” procedure.',
      'Pre-IPO sales are not lawful: SEBON’s notice of 2082-05-09 warns that selling shares to the public in the name of “Pre-IPO” breaks Securities Act s.29(1).',
      'Hydropower companies need the Electricity Regulatory Commission’s prior approval before a public issue (SEBON press release 2076-02-08).',
      'From 2083-01-01 SEBON reviews the issuer’s last three years’ audited and interim financial statements under its Financial-Statement Review Standard 2082. The text of our copy is partly garbled; read the official PDF for the detailed checklist.',
      'The Issue Regulation copy is consolidated to the 6th amendment (2079). The 8th amendment 2083 (rule 41ख – NRN joint-venture investment companies) and the Directive’s 8th, 9th and 10th amendments are linked separately. SEBON’s market-based pricing policy of 2083-08-25 is still a DRAFT and is not applied here.',
      'Day counts: “working days” where the law says so; otherwise calendar days. Always confirm fee amounts and the current checklist on sebon.gov.np before filing.',
    ],
    phases: [
      {
        name: 'A. Company form and eligibility', steps: [
          { a: 'co', t: 'Board decides to go public and plans the IPO', d: 'Board decides to convert (if private) and to make an IPO; fixes the indicative size (10–49% of issued capital), authorises officers and approves appointing an issue manager.', refs: [['IR', 'Rule 9(1)', 3, 'v'], ['CA', 's.13', 10, 'v']], f: ['ipo-board-decision'] },
          { a: 'ocr', t: 'Convert from private to public company', d: 'Special resolution at the general meeting; amend the MoA/AoA; apply to OCR within 30 days of the decision. OCR records the conversion and issues the certificate (within 60 days). Paid-up capital must be at least Rs 1 crore.', refs: [['CA', 's.13', 10, 'v'], ['CA', 's.11', 10, 'v']], f: ['ipo-ocr-conversion'] },
          { a: 'co', t: 'Check the eligibility conditions', d: 'Bank / financial institution / insurer: one full audited year and AGM. Others: one fiscal year as a public company, audit and AGM, licences, land and construction started, procurement, debt-equity, promoters 100% paid, financial closure, PPA (hydro), underwriting. No director or 1%+ holder on the CIB blacklist.', refs: [['IR', 'Rule 9(2)–(2क)', 3, 'v'], ['IR', 'Rule 9(3)(क)–(ट)', 3, 'v']] },
          { a: 'co', t: 'Sector approvals', d: 'Take any regulator’s approval the sector needs before issue – e.g. ERC prior approval for hydropower; NRB / Insurance Authority approval for banks and insurers as their own laws require.', refs: [['ERC', 'Press release (ERC Regulation 2075)', 1, 'v'], ['IR', 'Rule 9(3)', 3, 'x']], f: ['ipo-erc-approval'] },
          { k: 'decision', a: 'co', t: 'Premium issue?', yes: 'Meet r.25: 3 years’ profit, net worth above paid-up, AGM, valuation report, rating at least average; premium = average of methods capped at 2 × net worth per share; 100% underwriting', no: 'Issue at par (Rs 100)', refs: [['IR', 'Rules 25–25क', 11, 'v'], ['DIR', 'Directive 36', 69, 'v'], ['DIR', 'Directive 17', 61, 'v']] },
        ],
      },
      {
        name: 'B. Issue manager, rating and underwriting', steps: [
          { a: 'im', t: 'Appoint a licensed issue manager and sign the agreement', d: 'Sign the issue-management agreement stating the services and both sides’ rights and duties. The issue manager is responsible for disclosure, opening the issue, collection, allotment, refund and listing. Fee: up to 2% of the issue (minimum Rs 1 lakh).', refs: [['IR', 'Rule 45', 19, 'v'], ['MB', 'Rules 17, 19', 7, 'v'], ['MB', 'Schedule 10', 17, 'v'], ['DIR', 'Directive 16', 61, 'v']], f: ['ipo-im-appointment'] },
          { a: 'sebon', t: 'Send the agreement copy to SEBON within 15 days', d: 'The merchant banker files the agreement with SEBON within 15 days of signing.', refs: [['MB', 'Rule 17(2)', 7, 'v'], ['IR', 'Rule 45', 19, 'v']], f: ['ipo-sebon-agreement'] },
          { a: 'cra', t: 'Get the credit rating', d: 'Rate the issue with a SEBON-licensed rating agency before applying. For an IPO the grade must be at least one notch above the minimum investment grade. Publish the rating in the prospectus.', refs: [['IR', 'Rule 9ख', 5, 'v'], ['DIR', 'Directive 3(2क)', 51, 'v'], ['CRR', 'Rating agency rules', 1, 'x']], f: ['ipo-rating-request'] },
          { a: 'uw', t: 'Underwriting agreement', d: 'Underwrite at least 50% of the public issue (100% for a premium issue or if net worth per share is below face value). The underwriter must take up and pay for unsold shares. Fee up to 4%.', refs: [['DIR', 'Directive 17', 61, 'v'], ['MB', 'Rule 21', 7, 'v'], ['MB', 'Schedule 10', 17, 'v']] },
          { a: 'co', t: 'Prepare audited financials and due diligence', d: 'Audited statements (and interim statements) for the prospectus; the issue manager’s due-diligence certificate; SEBON reviews them under the 2082 standard.', refs: [['IR', 'Rule 11(3)', 5, 'v'], ['FRS', 'Standard (whole)', 1, 'x']] },
        ],
      },
      {
        name: 'C. Register the securities with SEBON', steps: [
          { a: 'sebon', t: 'Apply to register the shares (Schedule 1)', d: 'Apply in the Schedule 1 format with the Rs 20,000 application fee, MoA/AoA, board decision, authority and audited financial statements. Register all shares at once.', refs: [['SA', 's.27', 8, 'v'], ['IR', 'Rule 3', 1, 'v'], ['IR', 'Schedule 1', 23, 'v'], ['IR', 'Schedule 2', 25, 'v'], ['DIR', 'Directive 3', 51, 'v']], f: ['ipo-sebon-registration'] },
          { a: 'sebon', t: 'Pay the registration fee; receive the certificate', d: 'Pay the registration fee (0.20% of the issue for shares) within 21 days of SEBON’s letter; SEBON issues the registration certificate (Schedule 4) within 7 working days.', refs: [['IR', 'Rule 4(4)–(5)', 2, 'v'], ['IR', 'Schedule 2', 25, 'v']] },
        ],
      },
      {
        name: 'D. Prospectus approval', steps: [
          { a: 'im', t: 'Prepare the prospectus (Schedule 5)', d: 'Contents as Schedule 5: capital, business, risks, financials, management, use of proceeds, rating, allotment and listing. Every director signs it and is responsible for its truth.', refs: [['IR', 'Rule 11(1)', 5, 'v'], ['IR', 'Schedule 5', 28, 'v'], ['SA', 's.30–33', 9, 'v'], ['CA', 's.23–24', 21, 'v']] },
          { a: 'sebon', t: 'Apply for prospectus approval (Schedule 6)', d: 'Application in Schedule 6 with Rs 25,000 processing fee and: capital structure, MoA/AoA, prospectus signed by all directors plus soft copy, audited statements, due-diligence certificate, issue-management agreement, underwriting agreement and rating.', refs: [['IR', 'Rule 11(2)–(3)', 5, 'v'], ['IR', 'Schedule 6', 37, 'v'], ['IR', 'Rule 43', 19, 'v']], f: ['ipo-sebon-prospectus'] },
          { a: 'nepse', t: 'Send a copy of the prospectus to NEPSE', d: 'NEPSE may comment within 7 working days.', refs: [['IR', 'Rule 47', 21, 'v']], f: ['ipo-nepse-prospectus'] },
          { k: 'decision', a: 'sebon', t: 'Does SEBON approve the prospectus?', yes: 'SEBON approves within 7 working days in the Schedule 7 format; any material change needs fresh approval', no: 'Answer SEBON’s comments and resubmit', refs: [['IR', 'Rules 12–13', 6, 'v'], ['IR', 'Schedule 7', 38, 'v']] },
          { a: 'ocr', t: 'Register the approved prospectus with OCR', d: 'File the SEBON-approved prospectus with the Company Registrar before publishing it.', refs: [['CA', 's.23', 21, 'v']], f: ['ipo-ocr-prospectus'] },
          { a: 'cdsc', t: 'Within 7 working days: CDSC registration and NEPSE listing application', d: 'Apply to CDSC to register the shares for demat (CDS Bylaw 3, Schedule 1) and to NEPSE for listing within 7 working days of SEBON’s approval.', refs: [['DIR', 'Directive 6', 54, 'v'], ['CDB', 'Bylaw 3, Schedule 1', 1, 'v']], f: ['ipo-cdsc-issuer'] },
        ],
      },
      {
        name: 'E. Before the issue opens', steps: [
          { a: 'bank', t: 'Banker to the issue and collection arrangements', d: 'Agreement with the banker to the issue; at least 4 collection centres in Kathmandu; ASBA member banks and CDSC’s C-ASBA (MeroShare) for applications.', refs: [['DIR', 'Directives 18–19', 62, 'v'], ['SPD', 'Directives 9–10', 3, 'v'], ['CAS', 'Clauses 3–8', 2, 'v']] },
          { a: 'sebon', t: 'Financial-closure notice', d: 'Where the issue depends on financial closure, notify SEBON at least 3 working days before the public notice.', refs: [['DIR', 'Directive 20', 63, 'v']], f: ['ipo-financial-closure'] },
          { a: 'im', t: 'Publish the offer letter (Schedule 8)', d: 'Publish the offer letter (आव्हानपत्र) in a national daily at least 7 working days before the issue opens, with the Schedule 8 minimum contents. Inform SEBON 1 working day before publishing. Open the issue within 2 months of approval.', refs: [['IR', 'Rule 15', 7, 'v'], ['IR', 'Schedule 8', 39, 'v'], ['IR', 'Rule 44', 19, 'v']], f: ['ipo-sebon-offer-notice'] },
          { a: 'co', t: 'Reserved quotas announced', d: 'Locals of project-affected areas (up to 10%, separate window, 3-year lock-in), Nepali migrant workers (10% through remittance accounts; unsold goes to the public), employees (2–5% of the public portion by staff count), recognised mutual funds as allowed.', refs: [['IR', 'Rule 9(4)–(6ग)', 4, 'v'], ['DIR', 'Directive 4ख', 53, 'v'], ['D9', 'Directive 4ख (9th amd.)', 1, 'v'], ['DIR', 'Directive 5', 54, 'v']] },
          { a: 'co', t: 'Advertising limits', d: 'No product promotion during the issue; advertisements only as the Directive allows.', refs: [['IR', 'Rule 16', 7, 'v'], ['DIR', 'Directive 23', 64, 'v']] },
        ],
      },
      {
        name: 'F. Issue period', steps: [
          { a: 'inv', t: 'Applications through ASBA / C-ASBA', d: 'Open at least 4 working days, at most 15 days. Minimum application not more than 50 shares (multiples of 10); only natural persons; amounts above Rs 10 lakh need PAN. Pre-IPO holders and promoters’ families may not apply.', refs: [['IR', 'Rule 10', 5, 'v'], ['IR', 'Rule 46', 20, 'v'], ['DIR', 'Directives 21–22', 63, 'v'], ['CAS', 'Clauses 8–10', 4, 'v']] },
          { a: 'bank', t: 'Daily counts and fund blocking', d: 'Banks block the amount in the applicant’s account; daily application counts to the issue manager; funds moved the same day as required.', refs: [['DIR', 'Directive 27', 66, 'v'], ['SPD', 'Directives 10, 13–14', 3, 'v'], ['CAS', 'Clause 10', 4, 'v']] },
          { a: 'im', t: 'Close the issue and scrutinise', d: 'Close on the stated date (early close if fully subscribed as the offer letter allows). Reject duplicates and invalid applications.', refs: [['DIR', 'Directive 26', 66, 'v'], ['CAS', 'Clause 11', 5, 'v']] },
        ],
      },
      {
        name: 'G. Allotment, refund and reporting', steps: [
          { k: 'decision', a: 'im', t: 'At least 50% sold or underwritten?', yes: 'Proceed to allotment; the underwriter takes up any unsold shares', no: 'No allotment; refund all application money with interest', refs: [['CA', 's.28', 24, 'v'], ['MB', 'Rule 21', 7, 'v'], ['IR', 'Rule 41', 18, 'v']] },
          { a: 'sebon', t: 'Send the allotment table to SEBON 2 working days before allotment', d: 'Prepare the allotment table (Directive Schedule 2 model) and submit it at least 2 working days before allotment. Reserved-quota allotment patterns are notified to SEBON before allotment.', refs: [['D9', 'Directive 28(2)–(3) (9th amd.)', 2, 'v'], ['DIR', 'Schedule 2', 76, 'v']], f: ['ipo-allotment-table'] },
          { a: 'im', t: 'Allot by lottery within the time limit', d: 'Allot in 10-share lots; where shares are short, by lottery using SEBON-approved software, in public. Complete within 30, 40 or 50 days of close by number of applications, otherwise refund with interest. Announce the result the same or next day.', refs: [['DIR', 'Directives 29–30', 67, 'v'], ['CA', 's.28', 24, 'v'], ['CAS', 'Clause 12', 5, 'v']] },
          { a: 'bank', t: 'Unblock / refund and pay the issuer', d: 'Release unsuccessful applicants’ funds (refund within 5 days); 80% of interest earned goes to applicants; pay the issue proceeds to the issuer within 3 days.', refs: [['DIR', 'Directives 34–35', 69, 'v'], ['IR', 'Rule 46', 20, 'v'], ['CAS', 'Clause 13', 5, 'v']] },
          { a: 'cdsc', t: 'Credit shares to demat accounts; apply lock-in', d: 'Shares are credited to the allottees’ BO accounts through CDSC; promoter shares are locked in for 3 years and the lock-in is recorded at CDSC.', refs: [['IR', 'Rules 38–39', 17, 'v'], ['LB', 'Bylaw 10', 3, 'v']], f: ['ipo-lockin-cdsc'] },
          { a: 'sebon', t: 'Report the allotment to SEBON within 7 days', d: 'Report the sale and allotment of the securities to SEBON within 7 days.', refs: [['SA', 's.28(1)', 8, 'v'], ['IR', 'Rule 8', 3, 'v']], f: ['ipo-sebon-allotment-report'] },
          { a: 'ocr', t: 'File the share-allotment return with OCR', d: 'File the return of allotted shares with the Company Registrar within 30 days and update the share register.', refs: [['CA', 'Share-allotment return', 27, 'x']], f: ['ipo-ocr-allotment-return'] },
        ],
      },
      {
        name: 'H. Listing and after', steps: [
          { a: 'nepse', t: 'Apply for listing (Listing Bylaws Schedule 1)', d: 'Apply in Schedule 1 with the Schedule 2 documents (MoA/AoA, registration, licence, PAN and tax, share register, capital structure, prospectus and allotment papers, financials, CDSC registration, board decision) and the Schedule 3 fee. State any lock-in.', refs: [['LB', 'Bylaws 3–4', 2, 'v'], ['LB', 'Schedules 1–2', 9, 'v'], ['LB', 'Schedule 3', 14, 'v'], ['LB', 'Bylaw 10', 3, 'v']], f: ['ipo-nepse-listing'] },
          { a: 'nepse', t: 'NEPSE lists within about 30 days; sign the listing agreement', d: 'NEPSE normally completes listing within 30 days of a complete application; the company pays the listing fee and signs the Schedule 4 listing agreement.', refs: [['LB', 'Bylaws 5–6', 2, 'v'], ['LB', 'Schedule 4', 15, 'v']] },
          { a: 'co', t: 'Continuing disclosure', d: 'Quarterly report within 30 days of quarter-end (Schedule 14); annual report within 5 months of year-end (Schedule 15); price-sensitive events immediately (Schedule 16).', refs: [['IR', 'Rule 26', 12, 'v'], ['IR', 'Schedules 14–16', 47, 'v']] },
        ],
      },
    ],
  },

  // ===================================================================== 2. BOOK BUILDING
  {
    id: 'bookbuild',
    title: 'IPO through book building – price discovery with qualified institutional investors',
    short: 'IPO – book building',
    end: 'Public portion allotted; listing follows the fixed-price route',
    summary: 'For a stronger company: 3 years’ profit, net worth at least 150% of paid-up and an average-or-better rating. QIIs bid within a price band through NEPSE’s e-bidding; the cut-off price sets the QII price and the public gets the cut-off less 10%.',
    facts: {
      head: ['Item', 'Rule', 'Reference'],
      rows: [
        ['Eligibility', 'Profit in the last 3 years, AGM decision, net worth ≥ 150% of paid-up, rating at least average', 'Issue Reg. r.25ग'],
        ['Split', '40% to qualified institutional investors (QII), 60% to the general public', 'Issue Reg. r.25ग'],
        ['QII approval', 'QII approved by SEBON (Rs 10,000 fee); net worth at least Rs 10 crore', 'Book Building Directive cl.3–4'],
        ['Letters of intent', 'At least 10 QIIs', 'BB Directive cl.8'],
        ['Price band', 'Base price ± 20%', 'BB Directive cl.9'],
        ['Bidding', 'Opens 7 working days after the offer; runs 4 working days; one QII max 20% of the QII portion', 'BB Directive cl.11'],
        ['Public price', 'Cut-off price less 10%; public minimum 50 shares', 'BB Directive cl.14, cl.16'],
        ['Lock-in for QIIs', '6 months', 'Issue Reg. r.25ग'],
      ],
      refs: [['IR', 'Rule 25ग', 12, 'v'], ['BB', 'Clauses 3–4', 2, 'v'], ['BB', 'Clauses 8–9', 4, 'v'], ['BB', 'Clause 11', 6, 'v'], ['BB', 'Clauses 14, 16', 8, 'v']],
    },
    notes: [
      'All steps of the fixed-price IPO procedure (conversion, eligibility, issue manager, rating, SEBON registration, OCR, CDSC, ASBA, allotment rules, listing) still apply; this procedure adds only the book-building steps.',
      'Page numbers are those of SEBON’s English copy of the Book Building Directive 2077. A Nepali copy is also kept in the IPO laws folder; quote the Nepali text in any letter to SEBON.',
    ],
    phases: [
      {
        name: 'A. Preparation', steps: [
          { a: 'co', t: 'Check book-building eligibility and AGM approval', d: '3 years’ profit, net worth at least 150% of paid-up, rating at least average, AGM decision for book building.', refs: [['IR', 'Rule 25ग', 12, 'v']], f: ['ipo-board-decision'] },
          { a: 'im', t: 'Agreements with the issue manager and NEPSE', d: 'Issue-management agreement as in the fixed-price procedure; agreement with NEPSE for the electronic bidding system.', refs: [['BB', 'Clause 5', 3, 'v'], ['BB', 'Clause 12', 7, 'v']], f: ['ipo-im-appointment', 'bb-nepse-ebidding'] },
          { a: 'im', t: 'Initial prospectus', d: 'Prepare the initial (red-herring) prospectus with the contents the Directive lists.', refs: [['BB', 'Clause 6', 3, 'v']] },
          { a: 'im', t: 'Discussion programme with QIIs', d: 'Hold a discussion programme with at least 7 days’ notice.', refs: [['BB', 'Clause 7', 4, 'v']] },
          { a: 'im', t: 'Collect at least 10 letters of intent; fix the base price', d: 'At least 10 QIIs sign letters of intent. Fix the base price and the ±20% band.', refs: [['BB', 'Clauses 8–9', 4, 'v']] },
        ],
      },
      {
        name: 'B. SEBON approval and bidding', steps: [
          { a: 'sebon', t: 'Apply to SEBON for book-building approval', d: 'Apply with the documents in clause 10 (initial prospectus, letters of intent, valuation, agreements, rating).', refs: [['BB', 'Clause 10', 5, 'v']], f: ['bb-sebon-application'] },
          { a: 'nepse', t: 'Bidding by QIIs on NEPSE e-bidding', d: 'Offer within 10 days of approval; bidding opens 7 working days later and runs 4 working days; one QII at most 20% of the QII portion; NEPSE e-bidding fees apply.', refs: [['BB', 'Clauses 11–12', 6, 'v']] },
          { a: 'im', t: 'Discover the cut-off price; allot to QIIs; refund', d: 'Fix the cut-off price; allot to successful QIIs; refund unsuccessful bids within 3 working days.', refs: [['BB', 'Clause 13', 7, 'v']] },
        ],
      },
      {
        name: 'C. Public portion', steps: [
          { a: 'sebon', t: 'Amended prospectus for the public issue', d: 'File the amended prospectus within 7 working days; SEBON approves within 7; publish the offer document within 7; the public issue opens at least 7 days after the notice.', refs: [['BB', 'Clause 15', 8, 'v']], f: ['bb-amended-prospectus'] },
          { a: 'inv', t: 'Public issue at cut-off less 10%', d: 'Public price = cut-off price less 10%; minimum 50 shares; underwrite the public portion (issue manager at least 5%). Then follow phases F–H of the fixed-price procedure.', refs: [['BB', 'Clauses 14, 16–17', 8, 'v']] },
          { a: 'cdsc', t: 'QII lock-in 6 months', d: 'Record the 6-month lock-in on QII allotments at CDSC.', refs: [['IR', 'Rule 25ग', 12, 'v'], ['IR', 'Rule 39', 18, 'v']], f: ['ipo-lockin-cdsc'] },
        ],
      },
    ],
  },

  // ===================================================================== 3. ISSUE MANAGER LICENCE
  {
    id: 'issue-manager',
    title: 'Becoming an issue manager – SEBON merchant-banker licence',
    short: 'Issue manager licence (merchant banker)',
    end: 'Licensed to manage public issues',
    summary: 'Issue management is a merchant-banking business. Apply to SEBON in Schedule 1 with the fee, meet the paid-up capital (Rs 5 crore for issue management alone; Rs 20 crore for all five merchant-banking functions), qualified directors and CEO, prepare the infrastructure, get the licence and renew it every year.',
    facts: {
      head: ['Merchant-banking function', 'Minimum paid-up capital'],
      rows: [
        ['Issue manager (निष्काशन तथा बिक्री प्रबन्धक)', 'Rs 5 crore'],
        ['Underwriter', 'Rs 7 crore'],
        ['Share registrar', 'Rs 3 crore'],
        ['Investment manager', 'Rs 5 crore'],
        ['Corporate advisory', 'Rs 3 crore'],
        ['All five functions', 'Rs 20 crore'],
        ['Fee cap – issue management', 'Up to 2% of the issue, minimum Rs 1 lakh'],
        ['Fee cap – underwriting', 'Up to 4% of the amount underwritten'],
      ],
      refs: [['MB', 'Schedule 9', 16, 'v'], ['MB', 'Schedule 10', 17, 'v'], ['MB', 'Rule 9', 4, 'v']],
    },
    notes: [
      'A stock broker licence does not cover issue management (Broker Reg. r.27 lists what a broker may do). Check with SEBON whether the broker company itself may hold a merchant-banker licence or whether a separate group company is needed; licences other than brokerage and advice go only to public companies or bodies corporate (Securities Act s.58(3)).',
      'SEBON issues new licences only within its policy; confirm whether SEBON is currently accepting merchant-banker applications.',
    ],
    phases: [
      {
        name: 'A. Apply', steps: [
          { a: 'co', t: 'Board decision; capital; qualified directors and CEO', d: 'Paid-up capital as Schedule 9; directors and CEO qualified (r.13) and not disqualified (r.14); founders not disqualified (r.11).', refs: [['MB', 'Rules 9, 11–14', 4, 'v']] },
          { a: 'sebon', t: 'Apply in Schedule 1 with the Schedule 2 fee', d: 'Attach Schedule 3 (each director / CEO / shareholder), Schedule 4 (company documents), Schedule 5 (corporate founders).', refs: [['MB', 'Rule 3', 1, 'v'], ['MB', 'Schedules 1–5', 11, 'v']], f: ['mb-licence'] },
          { a: 'co', t: 'Prepare infrastructure and staff (Schedule 6)', d: 'When SEBON asks, prepare office, systems, organisation and staff (Schedule 6). SEBON inspects within 30 days of your notice.', refs: [['MB', 'Rule 4(2)–(3)', 2, 'v'], ['MB', 'Schedule 6', 15, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Licence issued?', yes: 'Pay the licence fee; SEBON issues the Schedule 7 licence', no: 'Complete what SEBON points out', refs: [['MB', 'Rule 4', 2, 'v'], ['MB', 'Schedule 7', 15, 'v']] },
        ],
      },
      {
        name: 'B. Operate', steps: [
          { a: 'co', t: 'Agreement before every service; file it in 15 days', d: 'Sign an agreement with each issuer before giving service and file it with SEBON within 15 days.', refs: [['MB', 'Rule 17', 7, 'v']], f: ['ipo-sebon-agreement'] },
          { a: 'sebon', t: 'Reports', d: 'Audited annual statements and annual report within 3 months of year-end; half-yearly report within 60 days of the half-year.', refs: [['MB', 'Rule 26', 8, 'v']] },
          { a: 'sebon', t: 'Renew every year (Schedule 8)', d: 'Apply for renewal in Schedule 8 with the licence and the annual fee.', refs: [['MB', 'Rule 7', 3, 'x'], ['MB', 'Schedule 8', 16, 'v']], f: ['mb-renewal'] },
        ],
      },
    ],
  },
];
