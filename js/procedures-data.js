// Licensing work procedures for a stock broker (Nepal), built only from laws in force and stored in the Law library.
// Every reference = [source code, clause, PDF page of the stored copy, flag]. flag 'v' = read and confirmed in the text,
// 'x' = verify clause (the number or the detail is not printed in our copy, or the rule is not in the library).
// Public statutory content only: no company data here (the site is public).

export const SRC = {
  SA: ['Securities Act 2063 - latest amended (SEBON 2024) - NP', 'Securities Act 2063'],
  BR: ['Stock Broker & Dealer Regulation 2064 - consolidated with 6th Amendment - NP', 'Broker & Dealer Regulation 2064 (to 6th amd. 2082)'],
  SXR: ['Stock Exchange Operation Regulation 2064 - consolidated with 2nd Amendment - NP', 'Stock Exchange Operation Regulation 2064'],
  STB: ['Securities Transaction Operation Bylaws 2075 - with 2nd Amendment - NP', 'NEPSE Securities Transaction Operation Bylaws 2075'],
  ST3: ['Securities Transaction Operation 3rd Amendment Bylaws 2079 - NP', 'NEPSE Transaction Bylaws, 3rd Amendment 2079'],
  TMS: ['Securities Trading Management System (TMS) Operation Procedure 2079 - NP', 'NEPSE TMS Operation Procedure 2079'],
  CNS: ['Securities Clearing and Settlement Bylaws 2069 - with 5th Amendment - NP', 'CDSC Clearing & Settlement Bylaws 2069'],
  CDR: ['Central Depository Service Regulation 2067 - with 1st Amendment [Nepali]', 'Central Depository Service Regulation 2067'],
  CDB: ['CDS Bylaws 2068 - with 7th Amendment - NP', 'CDS Bylaws 2068 (to 7th amd.)'],
  MTD: ['Margin Trading Facility Directive 2082 - NP', 'SEBON Margin Trading Facility Directive 2082'],
  NMP: ['NEPSE Margin Trading Facility Work Procedure (2082-83) - NP', 'NEPSE Margin Trading Work Procedure 2082'],
  PMS: ['SEBON Compilation - Bylaws Directives and Directions 2080 - NP', 'Investment Management (Portfolio Management) Directive 2067 – in SEBON Compilation 2080'],
  CA: ['Companies Act 2063 - Law Commission consolidated - NP', 'Companies Act 2063'],
  ITA: ['Income Tax Act 2058 - Law Commission consolidated - NP', 'Income Tax Act 2058'],
  ALPA: ['ALPA 2064 - Law Commission consolidated - NP', 'Asset (Money) Laundering Prevention Act 2064'],
  AML: ['SEBON AML-CFT Directive 2083 - NP', 'SEBON AML/CFT Directive 2083'],
  BRD: ['Stock Broker Branch Office Directive 2079 - NP', 'Stock Broker Branch Office Directive 2079'],
  ITP: ['Circular 2083-08 - SEBON IT Policy 2083 implemented', 'SEBON circular 2083-08-03 (IT Policy 2083)'],
  MAD: ['Securities Business Merger and Acquisition Directive 2081 - NP', 'SEBON Securities Business Merger/Acquisition Directive 2081'],
};

// Who acts in a step (drives the colour in the flowchart)
export const ACTORS = {
  co: ['Company', 'teal'], ocr: ['OCR', ''], ird: ['IRD', ''], sebon: ['SEBON', 'blue'], nepse: ['NEPSE', 'amber'],
  cdsc: ['CDSC', 'green'], nrb: ['NRB', 'red'], fiu: ['FIU', 'red'], client: ['Client', ''],
};

export const PROCEDURES = [
  // ===================================================================== 1. BROKER LICENCE
  {
    id: 'broker',
    title: 'Stock broker / dealer licence – from forming the company to first trade',
    short: 'Broker & dealer licence',
    summary: 'Form the company, apply to SEBON when SEBON invites applications, build the minimum infrastructure, get the licence, then NEPSE membership, TMS, CDSC clearing membership and the AML set-up.',
    facts: {
      head: ['', 'Limited service broker', 'Full service broker', 'Dealer'],
      rows: [
        ['What it may do', 'Buy/sell for clients, act as DP, margin trading, clearing member – Rule 27(1)(ग)', 'All of limited service + (with SEBON approval) investment management (PMS), investment advice, qualified institutional investor – Rule 27(2)', 'Trade in its own name, act as broker, act as QII and underwriter – Rule 27(3)'],
        ['Minimum paid-up capital', 'Rs 20 crore', 'Rs 60 crore', 'Rs 150 crore'],
        ['Application fee', 'Rs 50,000', 'Rs 1,00,000', 'Rs 2,00,000'],
        ['Licence fee', 'Rs 25,00,000', 'Rs 50,00,000', 'Rs 1,00,00,000'],
        ['Annual renewal fee', 'Rs 1,50,000', 'Rs 3,00,000', 'Rs 5,00,000'],
        ['Minimum office', '1,000 sq ft head office', '1,000 sq ft head office', '500 sq ft'],
        ['Minimum staff', '5 incl. graduate compliance officer and IT', '5 incl. graduate compliance officer and IT', '7 incl. 2 graduates'],
      ],
      refs: [['BR', 'Rule 27(1)–(3)', 9, 'v'], ['BR', 'Schedule 9 (capital)', 18, 'v'], ['BR', 'Schedule 2 (fees)', 13, 'v'], ['BR', 'Schedule 7 (infrastructure)', 17, 'v']],
    },
    notes: [
      'New licences are issued only when SEBON invites applications by public notice (Rule 3(1) and 3(5)). You cannot apply at any time.',
      'A dealer licence (and any licence other than brokerage and investment advice) can be issued only to a public limited company or a body corporate (Securities Act s.58(3)). Companies Act s.12 also lists “securities market business” among businesses that must be run by a public company. Confirm the required company type with SEBON/OCR before registering.',
      'A subsidiary of a class “A” bank (at least 51% owned) may hold the licence, but it may never buy or sell the securities of its parent or the parent’s other subsidiaries (Rule 7(1) and proviso). The parent’s promoters, directors, CEO, staff and their families may not own the subsidiary’s shares (Rule 7(3)).',
    ],
    phases: [
      {
        name: 'A. Plan and form the company', steps: [
          { a: 'co', t: 'Choose the licence type and fix the capital', d: 'Decide limited service, full service or dealer. The paid-up capital must meet Schedule 9 (Rs 20 / 60 / 150 crore).', refs: [['BR', 'Rule 10(1), Schedule 9', 4, 'v'], ['BR', 'Rule 27', 9, 'v']] },
          { a: 'co', t: 'Check the shareholders are eligible', d: 'At least two shareholders, all natural persons (not required for a bank subsidiary). One person may not own shares in more than one broker. A broker and a dealer may not own each other’s shares. No shareholder may have a Rule 13 disqualification (criminal conviction for moral turpitude, fraud or corruption, insolvency within 5 years, CIB blacklist, office in another broker). A dealer’s corporate founder must pass Rule 14. Collect the source-of-investment details (Schedule 16) for every owner.', refs: [['BR', 'Rule 11(1)–(4)', 4, 'v'], ['BR', 'Rule 7(1), 7(3)', 3, 'v'], ['BR', 'Rules 13–14', 6, 'v'], ['BR', 'Rule 3(2)(घ), Schedule 16', 2, 'v']] },
          { a: 'ocr', t: 'Get the company name approved online', d: 'Apply to the Office of the Company Registrar (OCR) through its online system for approval of the proposed name.', refs: [['CA', 's.4(1)', 5, 'v']] },
          { a: 'co', t: 'Upload MoA, AoA and founder documents', d: 'The MoA objectives must cover the securities business you will apply for. Upload the MoA, AoA, founders’ citizenship or registration documents, and any founders’ agreement. A public company needs at least 7 founders (one public company may found another alone).', refs: [['CA', 's.4(2)', 5, 'v'], ['CA', 's.3(2)', 5, 'v']] },
          { a: 'ocr', t: 'OCR registers the company', d: 'OCR examines the application and issues the registration certificate within 7 days, or gives reasons within 3 days if it cannot register.', refs: [['CA', 's.5(1)', 7, 'v']] },
          { a: 'ird', t: 'Obtain a PAN from IRD', d: 'Register with the Inland Revenue Department for a Permanent Account Number. It is needed for the SEBON file, bank accounts and the CDSC clearing membership.', refs: [['ITA', 's.78', 94, 'v'], ['CNS', 'Bylaw 4(2)(ङ)', 2, 'v']] },
          { a: 'co', t: 'Deposit the paid-up capital in a bank', d: 'Keep the bank evidence of paid-up capital and each promoter’s shareholding. Schedule 4 asks for the details of shares taken by founders and the amount paid.', refs: [['BR', 'Schedule 4 (ठ)', 15, 'v']] },
        ],
      },
      {
        name: 'B. Board, management and the SEBON application', steps: [
          { a: 'co', t: 'Appoint a qualified chair, CEO and directors', d: 'Chair and CEO: master’s degree (or CA) in economics, commerce, finance, accounts, management, law or IT, plus 5 years’ experience in the securities market, finance or financial management. Directors: bachelor’s degree plus 5 years’ relevant experience. All must be Nepali citizens and free of the Rule 18 disqualifications. A bank subsidiary may appoint bank staff as directors.', f: ['br-sch3'], refs: [['BR', 'Rule 16(1)', 6, 'v'], ['BR', 'Rule 17', 7, 'v'], ['BR', 'Rule 18', 7, 'v']] },
          { a: 'co', t: 'Appoint at least one authorised representative', d: 'Qualification: bachelor’s degree in economics, commerce, finance, accounts, management or law plus 2 years’ experience. Take a board decision naming the person and the signing officer, and sign an agreement stating duties, liability and term. A person may represent only one securities business.', refs: [['SA', 's.64(1)', 15, 'v'], ['BR', 'Rule 21(1)', 8, 'v'], ['BR', 'Rules 22–23', 8, 'v'], ['BR', 'Rule 24(2)', 9, 'v']] },
          { a: 'co', t: 'Board resolution to apply for the licence', d: 'The board decides to apply and authorises the signatories. A copy goes with the application.', refs: [['BR', 'Schedule 4 (छ)', 15, 'v']] },
          { a: 'co', t: 'Prepare the application file', d: 'Application in the Schedule 1 format plus the Schedule 2 application fee, with: Schedule 3 details of every founder, director, CEO and representative (tax-clearance proof, a declaration of not being on the CIB blacklist, certificates, citizenship); Schedule 4 company documents (registration certificate, MoA/AoA, feasibility study, 3-year business plan with projected financials, list of 5%+ shareholders, financial statements, organisation and systems, representative agreement, office and records security); Schedule 5 for a dealer’s corporate founder; Schedule 16 source of investment.', f: ['br-licence', 'br-sch3'], refs: [['SA', 's.57', 14, 'v'], ['BR', 'Rule 3(2)', 2, 'v'], ['BR', 'Schedules 1–2', 13, 'v'], ['BR', 'Schedule 3', 14, 'v'], ['BR', 'Schedule 4', 15, 'v'], ['BR', 'Schedule 5', 16, 'v']] },
          { a: 'sebon', t: 'Submit the application within SEBON’s notice period', d: 'SEBON calls for applications by notice and studies market need at least every three years before opening a new round.', refs: [['BR', 'Rule 3(1), 3(5)', 2, 'v']] },
          { a: 'sebon', t: 'SEBON decides within 35 days', d: 'SEBON checks the file and the conditions of the Act and Regulation. It decides within 35 days after the application deadline, considering the financial standing, education, experience and character of the CEO, directors, officers and representative.', refs: [['BR', 'Rule 3(3)', 2, 'v'], ['SA', 's.58(1)–(2)', 14, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Can the licence be issued?', yes: 'SEBON informs within 15 days and asks you to prepare infrastructure', no: 'SEBON gives reasons within 7 days (it may also refuse under s.60, for example insolvency or an incomplete file)', refs: [['BR', 'Rule 3(4), 4(1)', 2, 'v'], ['SA', 's.60', 15, 'v']] },
        ],
      },
      {
        name: 'C. Infrastructure, inspection and licence', steps: [
          { a: 'co', t: 'Build the minimum infrastructure within 6 months', d: 'Broker head office: at least 1,000 sq ft, at least 3 computers, printer, fax and telephone, at least 5 staff including a graduate (commerce, economics, management, law or CA) compliance officer and IT staff, an organisation structure with division of work, and an office easy for the public to reach. Dealer: at least 500 sq ft, 5 computers, 7 staff (2 graduates) and an organisation structure. Tell SEBON when it is ready.', f: ['br-infra-ready'], refs: [['BR', 'Rule 5', 3, 'v'], ['BR', 'Schedule 7 (1)–(2)', 17, 'v']] },
          { a: 'sebon', t: 'SEBON inspects the infrastructure within 30 days', d: 'SEBON inspects on site within 30 days of your notice.', refs: [['BR', 'Rule 4(2)', 2, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Is the infrastructure adequate?', yes: 'Pay the licence fee (Schedule 2); SEBON issues the licence in the Schedule 6 format', no: 'SEBON gives up to 3 more months. If it is still not ready in time, the application lapses and is not reconsidered (Rule 4(3क))', refs: [['BR', 'Rule 4(2)–(3क)', 2, 'v'], ['BR', 'Schedule 6', 16, 'v']] },
          { a: 'sebon', t: 'Licence issued – note the conditions', d: 'SEBON may attach conditions; complying with them is a continuing duty. The licence is valid until the end of the fiscal year in which it is issued.', refs: [['SA', 's.59', 14, 'v'], ['SA', 's.61(1)', 15, 'v']] },
          { a: 'sebon', t: 'Register the authorised representative with SEBON', d: 'Apply in the Schedule 10 format with the Schedule 3 details, the agreement and the job description. SEBON enters the representative in its register within 15 days and issues the Schedule 11 certificate. No trading may be done until the representative is registered.', f: ['br-representative', 'br-sch3'], refs: [['SA', 's.65(1)–(3)', 16, 'v'], ['BR', 'Rule 21(2)–(5)', 8, 'v']] },
        ],
      },
      {
        name: 'D. Market access – NEPSE, TMS and CDSC', steps: [
          { a: 'nepse', t: 'Apply for NEPSE (stock exchange) membership', d: 'Apply with the SEBON licence. The exchange must grant membership within one month. Membership fees and the admission checklist are set by NEPSE (not in our library – collect the current list from NEPSE).', f: ['br-nepse-membership'], refs: [['SXR', 'Rule 29', 12, 'v'], ['SA', 's.57(2)(ग)', 14, 'v']] },
          { a: 'nepse', t: 'Place the trading deposit (trading limit)', d: 'Keep the cash deposit or bank guarantee NEPSE fixes. NEPSE may allow trading up to 25 times the deposit. Access to the trading system requires a SEBON licence, NEPSE membership and no suspension.', refs: [['STB', 'Bylaw 15', 4, 'v'], ['STB', 'Bylaw 6(1)', 2, 'v']] },
          { a: 'nepse', t: 'Apply for TMS (NEPSE’s or your own system)', d: 'Apply to use NEPSE’s TMS or to connect your own or a purchased system. NEPSE inspects the IT infrastructure within 30 days. For your own system: give a technical presentation; NEPSE gives in-principle approval and the API document within one month; sign a vendor agreement covering specification, AMC, business continuity plan and troubleshooting.', f: ['br-tms'], refs: [['TMS', 'Clauses 3–7', 2, 'v']] },
          { a: 'co', t: 'Meet the IT and security standards', d: 'At least one system/network/database administrator (IT bachelor’s + 3 years) and one IT assistant (IT bachelor’s); a data centre and a disaster-recovery site; security monitoring, cyber-incident response, business recovery, and server/storage/firewall as NEPSE specifies. Follow SEBON IT Policy 2083.', refs: [['TMS', 'Clauses 12–14', 4, 'v'], ['ST3', 'Bylaw 21क', 2, 'v'], ['ITP', 'Circular dated 2083-08-03', 1, 'v']] },
          { a: 'nepse', t: 'Own TMS: third-party audit, then test connection', d: 'Have a recognised third party audit the system and submit the certificate. NEPSE gives the API for a test connection. After at least one month without problems, live operation is allowed. Pay the connection fee half-yearly in advance.', refs: [['TMS', 'Clauses 8–10', 3, 'v']] },
          { a: 'cdsc', t: 'Get CDSC clearing membership', d: 'Requires the SEBON licence and NEPSE membership. Apply in the Schedule 1 format with Rs 5,000 and: registration certificate, MoA/AoA, SEBON licence, tax-clearance certificate, PAN and directors’ citizenship copies. CDSC grants membership within 7 working days. Place Rs 10 lakh cash or bank guarantee as a settlement deposit.', f: ['br-clearing'], refs: [['CNS', 'Bylaws 3–7', 2, 'v']] },
        ],
      },
      {
        name: 'E. Ready to operate – first-day compliance', steps: [
          { a: 'fiu', t: 'Appoint the AML compliance officer and register with FIU', d: 'Appoint a management-level compliance officer. Send their name, address, qualification and contacts to SEBON and to FIU through FIU’s software (goAML), and update them whenever they change.', f: ['br-compliance-officer'], refs: [['ALPA', 's.7त(3)–(4)', 31, 'v'], ['AML', 'Internal control clause (2) – verify clause no.', 14, 'x']] },
          { a: 'co', t: 'Client onboarding documents', d: 'Before trading for a client, keep the full KYC in Schedule 12 (individual) or 13 (institution) and explain price-volatility and other risks. All money must move through banks. Keep each client’s money, securities and documents separate and settle them the same day or the next day. Charge commission only within Schedule 14 / the NEPSE rate.', refs: [['BR', 'Rules 29–32', 10, 'v']] },
          { a: 'co', t: 'Rules you must follow from the first trade', d: 'Trade only listed or SEBON-allowed securities. Give no brokerage service to your own shareholders, CEO, staff or their families. A dealer gives client orders first priority and reports its own trades to SEBON within 7 working days after each quarter. A bank subsidiary may not trade its parent group’s securities.', refs: [['BR', 'Rule 26', 9, 'v'], ['BR', 'Rule 27(4)–(6)', 9, 'v'], ['BR', 'Rule 7(1) proviso', 3, 'v']] },
          { a: 'co', t: 'Set up the recurring obligations', d: 'Keep 10% of profit in a reserve fund each year (not distributable as cash dividend). Use a SEBON-listed auditor. Send the quarterly report within 30 days of quarter-end and the audited annual report within 3 months of year-end. Report changes on time: new director or CEO 7 days, representative leaving 7 days, branch closing 3 days, MoA/AoA change before amending.', refs: [['BR', 'Rules 34क–37', 11, 'v'], ['BR', 'Rule 16(2)', 6, 'v']] },
          { a: 'sebon', t: 'Renew the licence every fiscal year', d: 'Apply in the Schedule 8 format with the annual fee within 3 months after the fiscal year ends. Without renewal you may not trade after that date. The Act allows renewal for 3 more months with a 25% penalty; after that the licence is revoked. SEBON can hold renewal if Rule 35 reports are missing.', f: ['br-renewal'], refs: [['BR', 'Rule 8', 4, 'v'], ['SA', 's.61(2)–(4)', 15, 'v']] },
          { a: 'sebon', t: 'Optional: open branches', d: 'Branches need SEBON approval. Each branch needs at least 500 sq ft, a graduate head plus compliance and IT staff (at least 3), 2 computers with power backup, separate trading and display rooms, and CCTV/internet. Trades go through the head office.', f: ['brn-apply'], refs: [['BR', 'Rule 40', 11, 'v'], ['BR', 'Schedule 7 (3)', 17, 'v'], ['BRD', 'Clause 3 onwards', 1, 'v']] },
        ],
      },
    ],
  },

  // ===================================================================== 2. DP
  {
    id: 'dp',
    title: 'Depository Participant (DP) – registration, CDSC membership and go-live',
    short: 'Depository Participant (DP)',
    summary: 'Register with SEBON as a depository member, then get CDSC membership, build and pass the infrastructure inspection, sign the CDSC–DP agreement, place the deposit and start opening BO accounts.',
    facts: {
      head: ['Item', 'Requirement'],
      rows: [
        ['Who can be a DP', 'Bank or financial institution, stock broker, registrar & transfer agent, custodian, or other entity SEBON allows'],
        ['Net worth', 'At least Rs 10 lakh; not on the CIB blacklist'],
        ['SEBON fees', 'Application Rs 5,000 · registration certificate Rs 50,000 · annual Rs 25,000'],
        ['CDSC fees', 'Membership Rs 50,000 · renewal Rs 25,000'],
        ['CDSC cash deposit', 'Rs 1,00,000 before starting (more if CDSC fixes; may be a bank guarantee)'],
        ['Deposit limit', 'Market value of clients’ securities ≤ 500 × the DP’s net worth'],
      ],
      refs: [['CDR', 'Rule 20', 7, 'v'], ['CDR', 'Schedule 12', 19, 'v'], ['CDB', 'Bylaws 17–18', 5, 'v'], ['BR', 'Rule 27(1)(ग) – brokers may act as DP', 9, 'v']],
    },
    notes: [
      'A limited or full service broker may do depository participant work under Rule 27(1)(ग) of the Broker Regulation, but it still needs a separate SEBON registration and CDSC membership.',
      'If the DP does not start operating within 3 months of SEBON registration, SEBON may cancel the registration (CDS Regulation Rule 21(6)).',
    ],
    phases: [
      {
        name: 'A. Eligibility and SEBON registration', steps: [
          { a: 'co', t: 'Check eligibility', d: 'You must be an eligible entity (a stock broker qualifies), with net worth of at least Rs 10 lakh, and not on the CIB blacklist.', refs: [['CDR', 'Rule 20', 7, 'v']] },
          { a: 'co', t: 'Board decision and plan', d: 'The board decides to become a DP. Prepare the infrastructure plan (DP system, hardware, connectivity) and the manpower plan – both go into the SEBON file.', refs: [['CDR', 'Rule 21(2)(घ)–(ङ)', 7, 'v']] },
          { a: 'sebon', t: 'Apply to SEBON for registration', d: 'Application in the Schedule 9 format with the Rs 5,000 application fee, MoA/AoA, company registration certificate, last audited financial statements (or management-certified interim statements for a new company), the infrastructure plan and the manpower plan.', f: ['dp-sebon'], refs: [['CDR', 'Rule 21(1)–(2)', 7, 'v'], ['CDR', 'Schedule 12', 19, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Is SEBON satisfied?', f: ['dp-sebon-fee'], yes: 'SEBON asks for the Rs 50,000 registration fee and issues the certificate (Schedule 10)', no: 'Complete the gaps SEBON points out (SEBON may also exempt items (क)–(ङ))', refs: [['CDR', 'Rule 21(3)–(5)', 7, 'v']] },
        ],
      },
      {
        name: 'B. CDSC membership', steps: [
          { a: 'cdsc', t: 'Apply to CDSC for DP membership', d: 'Application in the Schedule 4 format with Schedule 6 (directors and CEO), Schedule 7 details and documents, Schedule 8 (founders) and the SEBON registration certificate.', f: ['dp-cdsc', 'dp-cdsc-sch6', 'dp-cdsc-sch7', 'dp-cdsc-sch8'], refs: [['CDB', 'Bylaw 10', 4, 'v']] },
          { a: 'cdsc', t: 'CDSC checks the file and tells you to build infrastructure', d: 'CDSC may ask for more documents or explanations, then instructs you to prepare the infrastructure.', refs: [['CDB', 'Bylaw 11', 4, 'v']] },
          { a: 'co', t: 'Prepare the infrastructure within 2 months', d: 'Prepare the DP infrastructure and tell CDSC. CDSC may extend by at most one month. If it is still not ready, CDSC cancels the application and informs SEBON. Technical specifications are set by CDSC (collect the current list).', f: ['dp-infra-ready'], refs: [['CDB', 'Bylaw 12', 4, 'v']] },
          { a: 'cdsc', t: 'CDSC inspects within 15 days', d: 'CDSC inspects on site within 15 days of your notice.', refs: [['CDB', 'Bylaw 13(1)', 4, 'v']] },
          { k: 'decision', a: 'cdsc', t: 'Is the infrastructure adequate?', yes: 'Go to agreement and membership', no: 'CDSC lists what to add and gives up to 30 days; report back when done', refs: [['CDB', 'Bylaw 13(2)–(3)', 4, 'v']] },
          { a: 'cdsc', t: 'Sign the CDSC–DP agreement and pay the membership fee', d: 'Sign the agreement in the Schedule 9 format and pay the membership fee (Rs 50,000). CDSC issues the DP membership in the Schedule 10 format.', f: ['dp-cdsc-agreement-fee'], refs: [['CDB', 'Bylaw 14', 4, 'v'], ['CDR', 'Schedule 12 (2)', 19, 'v']] },
          { a: 'cdsc', t: 'Place the cash deposit before starting', d: 'Deposit Rs 1 lakh in cash with CDSC (interest-free). Any extra amount CDSC fixes may be a bank guarantee.', refs: [['CDB', 'Bylaw 17', 5, 'v'], ['CDR', 'Rule 23', 8, 'v']] },
        ],
      },
      {
        name: 'C. Go-live and ongoing duties', steps: [
          { a: 'client', t: 'Open BO accounts correctly', d: 'Tell SEBON the start date – operations must start within 3 months of the SEBON certificate (CDS Regulation Rule 21(6)). Open an account only after an agreement with the beneficial owner and identification (KYC) as SEBON/CDSC specify. Keep each BO’s securities separate. Demat or re-mat within 7 days of instruction. Transfer only on the BO’s written or electronic instruction. Send statements as CDSC prescribes. Give no investment advice.', f: ['dp-start-notice'], refs: [['CDR', 'Rule 21(6)', 7, 'v'], ['CDR', 'Rule 12', 4, 'v'], ['CDR', 'Rule 13', 5, 'v'], ['CDB', 'Bylaw 20', 5, 'v']] },
          { a: 'co', t: 'Give the compliance officer real authority', d: 'Provide adequate freedom and powers to the compliance officer, and keep high standards of integrity with clients and intermediaries.', refs: [['CDR', 'Rule 12(छ)–(ज)', 4, 'v']] },
          { a: 'cdsc', t: 'Collect fees and remit CDSC’s share monthly', d: 'Charge BO fees per Schedule 14 of the Bylaws. Pay CDSC its share within 15 days after each month-end. Late payment carries 10% a year and can lead to action after 6 months.', refs: [['CDB', 'Bylaw 16', 4, 'v']] },
          { a: 'co', t: 'Watch the deposit limit and branches', d: 'The value of clients’ securities may not exceed 500 times your net worth; if it does, place a cash deposit with CDSC or move accounts. Branches or contact offices need CDSC approval.', f: ['brn-cdsc'], refs: [['CDB', 'Bylaws 18–19', 5, 'v']] },
          { a: 'sebon', t: 'Renew every year – SEBON and CDSC', d: 'SEBON registration: renew within one month after the fiscal year starts (Schedule 11 + Rs 25,000). Without it, no new accounts may be opened. CDSC membership: renew within 3 months after the fiscal year ends with Rs 25,000 (Schedule 11 of the Bylaws).', f: ['dp-sebon-renewal', 'dp-cdsc-renewal'], refs: [['CDR', 'Rule 22', 8, 'v'], ['CDB', 'Bylaw 15', 4, 'v']] },
        ],
      },
    ],
  },

  // ===================================================================== 3. MARGIN
  {
    id: 'margin',
    title: 'Margin trading facility – NEPSE licence and operation',
    short: 'Margin trading',
    summary: 'Meet the eligibility, adopt an internal margin procedure, apply to NEPSE, receive NEPSE’s letter of intent and NRB approval, get the NEPSE licence, arrange funding, set up the margin accounts, then run the daily margin, reporting and renewal cycle.',
    facts: {
      head: ['Item', 'Requirement'],
      rows: [
        ['Eligibility', 'Paid-up capital ≥ Rs 20 crore; CDSC clearing member; DP (or shareholder of a DP company, or parent company is a DP); SEBON licence and NEPSE membership'],
        ['Eligible shares', '≥ 25 lakh public shares listed (excluding lock-in); net worth ≥ paid-up capital; net profit in 2 of the last 3 years; ≥ 2 years since IPO listing'],
        ['Initial / maintenance margin', 'At least 30% initial; at least 20% maintenance; daily mark-to-market'],
        ['Funding limit', 'Bank loans + unsecured loans from shareholders or directors ≤ 4.5 × net worth'],
        ['Exposure limits', 'Total facility ≤ 5 × certified net worth; one client and family/related ≤ 10% of the total'],
        ['Tenure', 'Up to 1 year, renewable'],
      ],
      refs: [['MTD', 'Clauses 3–4', 2, 'v'], ['MTD', 'Clause 6', 3, 'v'], ['MTD', 'Clauses 8–9', 4, 'v'], ['MTD', 'Clause 11', 6, 'v'], ['NMP', 'Clause 3(3)–(4)', 2, 'v']],
    },
    notes: [
      'Under the NEPSE Work Procedure the licence for margin trading is issued by NEPSE (not SEBON), after NRB approval under s.76 of the Nepal Rastra Bank Act 2058. The NRB Act is not in our library; the step is cited from the NEPSE procedure.',
      'Brokers that already had NEPSE consent under the old 2074 directive do not need fresh consent, but had to file proof of meeting the 2082 eligibility within one month (Directive clause 5(3)).',
    ],
    phases: [
      {
        name: 'A. Eligibility and internal set-up', steps: [
          { a: 'co', t: 'Confirm eligibility', d: 'Paid-up capital at least Rs 20 crore, clearing membership, DP status (yourself, a DP company you hold shares in, or your parent company), SEBON licence and NEPSE membership. Margin trading is within a broker’s permitted work.', refs: [['MTD', 'Clause 4', 2, 'v'], ['NMP', 'Clause 3(3)–(4)', 2, 'v'], ['BR', 'Rule 27(1)(ग)', 9, 'v']] },
          { a: 'co', t: 'Board approves an internal margin work procedure', d: 'It must cover at least: client identification and credit checks; margin-call method, timing and share sale; required documents; the client agreement format; settlement; how clients repay the loan; and the diversification policy.', refs: [['MTD', 'Clause 14', 7, 'v']] },
          { a: 'co', t: 'Board decision to provide margin trading', d: 'Attach the board resolution to the NEPSE application.', refs: [['NMP', 'Clause 3(5)', 3, 'v']] },
        ],
      },
      {
        name: 'B. Licence', steps: [
          { a: 'nepse', t: 'Apply to NEPSE', d: 'Apply in the Schedule 1 format of the NEPSE procedure, with financial statements certified by the auditor.', f: ['mg-nepse'], refs: [['MTD', 'Clause 5(1)', 2, 'v'], ['NMP', 'Clause 3(1)–(2)', 2, 'v']] },
          { k: 'decision', a: 'nepse', t: 'Does NEPSE find you eligible?', yes: 'NEPSE gives a letter of intent', no: 'NEPSE refuses and gives the reasons', refs: [['NMP', 'Clauses 4(1)–(2), 5(2)', 3, 'v']] },
          { a: 'nrb', t: 'NRB approval through NEPSE’s recommendation', d: 'NEPSE recommends the case to Nepal Rastra Bank for the work under NRB Act s.76. Submit the NRB approval letter to NEPSE.', f: ['mg-nrb'], refs: [['NMP', 'Clause 4(3)–(4)', 3, 'v']] },
          { a: 'nepse', t: 'NEPSE issues the margin licence', d: 'NEPSE issues the licence in its Schedule 2 format and informs SEBON.', refs: [['NMP', 'Clause 5(1)', 3, 'v'], ['MTD', 'Clause 5(2)', 3, 'v']] },
        ],
      },
      {
        name: 'C. Funding and accounts', steps: [
          { a: 'co', t: 'Arrange the funding within limits', d: 'Use own funds, bank or financial institution loans, or unsecured loans from shareholders or directors (following company law). Borrowings may not exceed 4.5 × net worth. Never use one client’s cash or shares to finance another client.', refs: [['MTD', 'Clause 8', 4, 'v'], ['NMP', 'Clause 14', 7, 'v']] },
          { a: 'cdsc', t: 'Open the margin accounts and link them', d: 'For each client: a margin trading account and a margin trading demat account (a separate trading account is not needed if the normal one can carry margin). For the broker as clearing member: a margin trading clearing account at CDSC. Link the client’s margin demat account with both.', f: ['mg-bo-account'], refs: [['MTD', 'Clause 10(2)–(4), (7)', 5, 'v']] },
          { a: 'client', t: 'Onboard each client', d: 'Take the application and KYC, assess credit and risk, and sign the margin agreement. It must state at least initial margin, maintenance margin, margin-call method, fee or interest, shares to be bought, the power of attorney, documents and bond, and other terms. The power of attorney may be used only to sell and settle on default.', refs: [['MTD', 'Clause 13(1)–(2)', 7, 'v'], ['MTD', 'Clause 10(5)–(6)', 6, 'v'], ['NMP', 'Clause 10', 5, 'v']] },
        ],
      },
      {
        name: 'D. Daily operation, reporting and renewal', steps: [
          { a: 'co', t: 'Lend only on eligible shares, within limits', d: 'Only shares on NEPSE’s yearly margin-eligible list. Total facility ≤ 5 × certified net worth; one client and family/related ≤ 10% of the total. Diversify.', refs: [['MTD', 'Clause 3', 2, 'v'], ['NMP', 'Clauses 8–9', 4, 'v'], ['MTD', 'Clause 9', 5, 'v']] },
          { a: 'co', t: 'Collect margin and mark to market daily', d: 'Collect at least 30% initial margin and keep at least 20% maintenance margin. Value shares daily at market; a price rise does not allow extra facility. Keep separate records of margin shares, margin money and the client.', refs: [['MTD', 'Clause 6', 3, 'v'], ['NMP', 'Clauses 11–12', 5, 'v']] },
          { k: 'decision', a: 'co', t: 'Is the client below maintenance margin?', yes: 'Make a margin call. The client must top up with cash or eligible shares before the next trading day. If still short by the 2nd trading day, sell enough shares. If margin falls to 15% or below, you may sell at once without consent. A/B/G class shares may be taken as collateral at 60% of market value.', no: 'Continue', refs: [['NMP', 'Clause 13(2)–(7)', 6, 'v'], ['MTD', 'Clause 7', 3, 'v']] },
          { a: 'nepse', t: 'Report every day and every month', d: 'Send the Schedule 1 report of margin purchases to NEPSE the next day, and the monthly report to SEBON at month-end. After a forced sale, settle with the client and inform NEPSE.', f: ['mg-daily-report'], refs: [['MTD', 'Clause 12(1)', 6, 'v'], ['MTD', 'Clause 7(4)', 4, 'v']] },
          { a: 'sebon', t: 'Annual audit of margin accounts', d: 'Have the margin accounts audited every year and send them to SEBON and NEPSE within 3 months after the fiscal year ends.', f: ['mg-audit'], refs: [['MTD', 'Clause 12(4)', 7, 'v']] },
          { a: 'nepse', t: 'Renew the NEPSE margin licence every year', d: 'Apply within 3 months after the fiscal year ends. Without renewal the licence lapses automatically and no new licence is given for one year.', f: ['mg-renewal'], refs: [['NMP', 'Clause 6', 3, 'v']] },
        ],
      },
    ],
  },

  // ===================================================================== 4. PMS
  {
    id: 'pms',
    title: 'Portfolio Management Service (PMS) – SEBON approval and operation',
    short: 'Portfolio management (PMS)',
    summary: 'Only a full service broker may offer investment management, with SEBON approval. Upgrade to full service if needed, prepare the PMS framework and contract, get SEBON approval, appoint the compliance officer, then run client accounts under the Portfolio Management Directive.',
    facts: {
      head: ['Item', 'Requirement'],
      rows: [
        ['Who may offer PMS', 'A full service broker, with SEBON approval (investment management, investment advice, qualified institutional investor)'],
        ['Capital', 'Full service broker paid-up capital Rs 60 crore'],
        ['Services', 'Discretionary, non-discretionary, and buy/sell advisory'],
        ['Minimum per client', 'Rs 3 lakh'],
        ['Investment areas', 'Listed securities, publicly issued securities, money-market instruments, mutual fund units (others need SEBON approval)'],
        ['Reports to SEBON', 'Annual within 3 months; half-yearly within 60 days; grievance status half-yearly'],
      ],
      refs: [['BR', 'Rule 27(2)', 9, 'v'], ['BR', 'Schedule 9', 18, 'v'], ['PMS', 'Clauses 4–5', 8, 'v'], ['PMS', 'Clause 11', 11, 'v'], ['PMS', 'Clause 18', 13, 'v'], ['PMS', 'Clause 25', 15, 'v']],
    },
    notes: [
      'The Broker Regulation does not prescribe a separate PMS application form for brokers. The application goes to SEBON under Rule 27(2) and Securities Act s.57, and SEBON may impose conditions (s.59). Get SEBON’s current checklist before filing.',
      'Securities Act s.58(3): a licence for securities business other than brokerage and investment advice is issued only to a public limited company or body corporate. Investment management falls under s.63(1)(घ). Confirm with SEBON whether your company form satisfies this before applying.',
      'The Portfolio Management Directive 2067 is cited from SEBON’s official Compilation 2080 (page numbers are PDF pages of that compilation).',
    ],
    phases: [
      {
        name: 'A. Pre-conditions', steps: [
          { a: 'co', t: 'Be (or become) a full service broker', d: 'Only a full service broker may do investment management. A limited service broker must first raise paid-up capital to Rs 60 crore and obtain full service permission from SEBON (the process is not written in the Regulation – verify with SEBON).', f: ['ap-upgrade'], refs: [['BR', 'Rule 27(1)(ख), 27(2)', 9, 'v'], ['BR', 'Schedule 9', 18, 'v'], ['BR', 'Schedule 2 (fees)', 13, 'x']] },
          { a: 'co', t: 'Check the company form', d: 'Investment management is a securities business (s.63(1)(घ)). Licences other than brokerage and advice are issued only to public companies or bodies corporate (s.58(3)).', refs: [['SA', 's.63(1)(घ)', 15, 'v'], ['SA', 's.58(3)', 14, 'v']] },
          { a: 'co', t: 'Board approves the PMS framework', d: 'Decide the services: discretionary (full authority, which must be clearly given in the contract), non-discretionary (client’s orders only) and advisory. Approve the investment policy, the conflict-of-interest policy, segregation and record-keeping, and the fee structure.', refs: [['PMS', 'Clause 11', 11, 'v'], ['PMS', 'Clause 2(ज)–(झ)', 7, 'v']] },
          { a: 'co', t: 'Draft the client contract and account forms', d: 'Client application: Schedule 1 (individual) or Schedule 2 (institution). The contract must contain at least the 26 items of Schedule 3: amount and type of service, custody, term, investment areas and limits, fees, conflicts, confidentiality, risk borne by the client, no return warranty, reports, rights and bonus, disputes and arbitration, governing law, AML declaration, early termination and withdrawal, and so on.', refs: [['PMS', 'Clause 10(1), (3)', 10, 'v'], ['PMS', 'Schedules 1–2', 16, 'v'], ['PMS', 'Schedule 3', 17, 'v']] },
        ],
      },
      {
        name: 'B. SEBON approval', steps: [
          { a: 'sebon', t: 'Apply to SEBON for investment management approval', d: 'Apply with the board decision, the PMS framework, staff and systems, and the draft contract. SEBON may impose conditions.', f: ['pms-approval'], refs: [['BR', 'Rule 27(2)', 9, 'v'], ['SA', 's.57', 14, 'v'], ['SA', 's.59', 14, 'v']] },
          { a: 'sebon', t: 'Notify SEBON of the contract format before use', d: 'The contract format may be used only after informing SEBON. SEBON may require changes or additions.', f: ['pms-contract-notice'], refs: [['PMS', 'Clause 10(4)', 10, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Does SEBON approve?', yes: 'Comply with any conditions and go to the start-up steps', no: 'Address SEBON’s points and re-apply', refs: [['SA', 's.59–60', 14, 'v']] },
          { a: 'co', t: 'Appoint a PMS compliance officer before starting', d: 'This must be done before investment management starts. The officer reports any non-compliance to the board and to SEBON.', f: ['pms-compliance-officer'], refs: [['PMS', 'Clause 26', 15, 'v']] },
        ],
      },
      {
        name: 'C. Operating the service', steps: [
          { a: 'client', t: 'Open each client account', d: 'Disclose the company and the investment risks fully, and take the client’s signed declaration that they received the disclosure. Sign the contract before opening the account. Each client must invest at least Rs 3 lakh.', refs: [['PMS', 'Clause 9', 10, 'v'], ['PMS', 'Clause 10(5)', 10, 'v'], ['PMS', 'Clause 5', 9, 'v']] },
          { a: 'co', t: 'Invest only as the contract allows', d: 'Invest only in listed securities, publicly issued securities, money-market instruments or mutual fund units; other areas need SEBON approval. Stay within client limits. Trade separately for each client at competitive prices. Do not borrow on the client’s behalf or hold client securities in your own name. Do not pledge client securities without written consent.', refs: [['PMS', 'Clause 4', 8, 'v'], ['PMS', 'Clause 8', 9, 'v']] },
          { a: 'co', t: 'Manage conflicts and conduct', d: 'Disclose conflicts in writing. Do not buy your own or related entities’ securities for a client without the client’s written order, or securities you underwrote within 3 months. Guarantee no return beyond your net worth. Take no benefit other than the contract fee. Keep each client’s money and securities separate. Directors and the CEO need SEBON’s prior approval for their own trades.', refs: [['PMS', 'Clauses 6–7', 9, 'v'], ['PMS', 'Clause 12', 11, 'v'], ['PMS', 'Clauses 14–15', 12, 'v'], ['PMS', 'Clause 16', 13, 'v']] },
          { a: 'client', t: 'Report to clients at least every 6 months', d: 'Show portfolio composition, holdings and values, average cost, trades with dates, income (interest, dividend, bonus, rights), costs and risks. Answer reasonable requests at any time. On closure, give the full statement and settle.', refs: [['PMS', 'Clause 20', 13, 'v']] },
          { a: 'sebon', t: 'Records and SEBON reporting', d: 'Keep client-wise records for at least 5 years, and keep your accounts separate from clients’. Send audited annual financials within 3 months of year-end and half-yearly statements within 60 days. Report grievances and their resolution half-yearly. Give SEBON the client list and amounts when asked, and report changes to the details filed for approval.', f: ['pms-report'], refs: [['PMS', 'Clause 17', 13, 'v'], ['PMS', 'Clause 18', 13, 'v'], ['PMS', 'Clause 25', 15, 'v'], ['PMS', 'Clause 21', 14, 'v']] },
        ],
      },
    ],
  },
  // ===================================================================== 5. BRANCH OFFICE
  {
    id: 'branch',
    title: 'Branch office – SEBON approval, set-up and start of operation',
    short: 'Branch office',
    summary: 'Check the capital, net worth and location rules, prepare the branch work procedure and feasibility study, get SEBON approval, build the Schedule 3 infrastructure and train staff within 3 months, notify SEBON 7 days before opening, then give TMS access and (for DP services) take CDSC approval.',
    facts: {
      head: ['Item', 'Requirement'],
      rows: [
        ['Approval', 'SEBON approval needed for every branch; one branch per application'],
        ['Paid-up capital', 'Rs 1.5 crore for each branch'],
        ['Net worth', 'More than paid-up capital, certified by a chartered accountant (ICAN member)'],
        ['Location', 'Not in the district of the head office; only after at least 3 branches outside Kathmandu Valley can a branch be opened inside the Valley; extra branches allowed in remote districts named by the Government'],
        ['Minimum office', '500 sq ft; separate trading and display rooms'],
        ['Minimum staff', 'At least 3: branch head (graduate in commerce, economics, management or law, or CA), compliance officer and IT'],
        ['Equipment', 'At least 2 computers with power backup; dedicated internet (leased line) for trading computers; phone, fax, email, internet, CCTV; furniture'],
        ['Time limits', 'Open within 3 months of approval; tell SEBON at least 7 days before starting'],
      ],
      refs: [['BRD', 'Clause 3', 1, 'v'], ['BRD', 'Branch-number clause (cl. 4)', 2, 'x'], ['BRD', 'Net-worth clause (cl. 5)', 2, 'x'], ['BRD', 'Schedule 3', 7, 'v'], ['BR', 'Rule 40', 11, 'v'], ['BR', 'Schedule 7 (3)', 17, 'v']],
    },
    notes: [
      'The clause numbers 4, 5, 6, 7 and 9 of the Branch Office Directive are not printed clearly in our copy. The text is clear; the numbers are inferred from the order (Schedule 4 refers to clause 8 for closing, which confirms the sequence). Check the number before quoting it in a letter.',
      'The number of working days SEBON takes to approve (clause 3(3)) is not legible in our copy – verify with the official directive.',
      'The head office stays responsible for every branch trade, the trading system, clearing and settlement and compliance. All branch trades go through the head office.',
      'A bar applies: if the broker, a director or the CEO has been punished under Securities Act s.101(1)–(3) or under anti-money-laundering law, no branch may be opened for one year from the punishment. If an approval is cancelled because the branch was not opened, no new application for one year.',
    ],
    phases: [
      {
        name: 'A. Eligibility and preparation', steps: [
          { a: 'co', t: 'Check the bars on opening a branch', d: 'No punishment of the company, a director or the CEO under Securities Act s.101(1)–(3) or AML law within the last year, and no branch approval cancelled within the last year for failing to open.', refs: [['BRD', 'Bar clause (cl. 7)', 3, 'x']] },
          { a: 'co', t: 'Check capital and net worth', d: 'Paid-up capital must cover Rs 1.5 crore for each branch (existing + proposed). Net worth must be more than paid-up capital; get it certified by a chartered accountant who is an ICAN member.', refs: [['BRD', 'Branch-number clause (cl. 4(1))', 2, 'x'], ['BRD', 'Net-worth clause (cl. 5)', 2, 'x']] },
          { a: 'co', t: 'Choose a location that is allowed', d: 'Not in the head-office district. Inside Kathmandu Valley only after at least 3 branches outside the Valley. Remote districts named by the Government may get extra branches.', refs: [['BRD', 'Branch-number clause (cl. 4(2)–(4))', 2, 'x']] },
          { a: 'co', t: 'Prepare the branch work procedure and feasibility study', d: 'Before setting up a branch, prepare a procedure for running and managing branch offices and submit it to SEBON. Also prepare a feasibility study for the proposed location.', refs: [['BR', 'Rule 40(3)', 12, 'v'], ['BRD', 'Schedule 2', 6, 'v']] },
          { a: 'co', t: 'Board decision to open the branch', d: 'The board decides to open the branch at the named place.', refs: [['BRD', 'Schedule 2', 6, 'v']] },
        ],
      },
      {
        name: 'B. SEBON approval', steps: [
          { a: 'sebon', t: 'Apply to SEBON (one branch per application)', d: 'Application in the Schedule 1 format signed by the CEO, with the Schedule 2 documents: details of existing branches (number, places, approval dates), the branch operation and management procedure, the feasibility study, proof of net worth and paid-up capital, and the board decision.', f: ['brn-apply'], refs: [['BRD', 'Clause 3(1)–(2)', 1, 'v'], ['BRD', 'Schedules 1–2', 5, 'v'], ['BR', 'Rule 40(1)', 11, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Does SEBON approve?', yes: 'SEBON approves within the set number of working days after receiving complete documents and tells you to prepare the Schedule 3 infrastructure', no: 'Complete the missing details or documents SEBON asks for', refs: [['BRD', 'Clause 3(3)', 1, 'x']] },
        ],
      },
      {
        name: 'C. Set up within 3 months', steps: [
          { a: 'co', t: 'Build the Schedule 3 infrastructure', d: 'At least 500 sq ft; branch head (graduate in commerce, economics, management or law, or CA), compliance officer and IT, at least 3 staff; trades routed through the head office; at least 2 computers with power backup; dedicated internet (leased line) on trading computers; separate trading and display rooms; phone, fax, email, internet and CCTV; furniture and office supplies.', refs: [['BRD', 'Schedule 3', 7, 'v'], ['BR', 'Schedule 7 (3)', 17, 'v']] },
          { a: 'co', t: 'Train the branch staff at head office', d: 'Before posting, train branch staff on client management, trading, the trading system, clearing and settlement, risk management, securities-market law and the roles of market institutions. Tell SEBON within 7 days after the training ends.', f: ['brn-training'], refs: [['BRD', 'Training clause (cl. 6)', 2, 'x']] },
          { a: 'co', t: 'Apply the AML risk rating to the branch', d: 'Include the branch in the geographic-zone risk assessment (high, medium or low risk branch) and apply KYC to every branch client in the same format as head office.', refs: [['AML', 'Risk assessment format – geographic zone', 41, 'x']] },
          { a: 'sebon', t: 'Tell SEBON at least 7 days before opening', d: 'The branch must open and start within 3 months of approval. Inform SEBON at least 7 days before operation starts.', f: ['brn-opening'], refs: [['BRD', 'Clause 3(4)–(5)', 1, 'v']] },
          { k: 'decision', a: 'sebon', t: 'SEBON inspection (optional): infrastructure ready?', yes: 'Start operation', no: 'SEBON gives at most 15 days to complete it. If still not done, SEBON may cancel the approval (and no new application for one year)', refs: [['BRD', 'Clause 3(6)–(8)', 2, 'v']] },
        ],
      },
      {
        name: 'D. Start operation and ongoing duties', steps: [
          { a: 'nepse', t: 'Give TMS access to the branch', d: 'The broker may give access to the trading system to the responsible person of a branch office. The broker remains responsible for those trades.', refs: [['STB', 'Bylaw 6(2), 6(4)', 2, 'v']] },
          { a: 'cdsc', t: 'For DP services at the branch, take CDSC approval', d: 'A depository participant may open a branch only with CDSC approval; CDSC informs SEBON.', f: ['brn-cdsc'], refs: [['CDB', 'Bylaw 19', 5, 'v']] },
          { a: 'co', t: 'Head office stays responsible', d: 'Head office is accountable for branch trades, the trading system, clearing and settlement and compliance. Keep records of branch trades at both the branch and the head office.', refs: [['BRD', 'Head-office clause (cl. 9)', 3, 'x']] },
          { a: 'co', t: 'Moving a branch', d: 'A branch may move only inside the same district for which it was approved, keeping the same infrastructure, after informing SEBON.', f: ['brn-shift'], refs: [['BRD', 'Clause 3(9)', 2, 'v']] },
          { a: 'sebon', t: 'Closing a branch', d: 'Apply in the Schedule 4 format with the board decision and reasons. SEBON approves within 15 days if the reason is reasonable. Client service and trades then move to head office. Report the closure to SEBON within 3 days.', f: ['brn-close', 'office-closed'], refs: [['BRD', 'Clause 8', 3, 'v'], ['BRD', 'Schedule 4', 8, 'v'], ['BR', 'Rule 37(1)(क)', 11, 'v']] },
        ],
      },
    ],
  },
  // ===================================================================== 6. CONTACT OFFICE
  {
    id: 'contact',
    title: 'Contact office – approval, set-up and closing',
    short: 'Contact office',
    summary: 'The Regulation recognises a broker’s contact office (it must be reported within 3 days if closed), but no SEBON rule sets out how to open one. Take SEBON’s written approval and conditions first; for DP services at the contact office, CDSC approval is required.',
    facts: {
      head: ['Item', 'What the law says'],
      rows: [
        ['Legal recognition', 'Broker Regulation Rule 37(1)(क) refers to a “branch office or contact office” – closing either must be reported to SEBON within 3 days'],
        ['Opening rule for brokers', 'Not found. The Branch Office Directive 2079 covers branches only. SEBON’s guidelines list (checked 3 Poush 2083 / 18 Dec 2026) has no contact-office directive'],
        ['DP contact office', 'CDSC may approve a DP contact office with qualifications and conditions it sets; CDSC informs SEBON'],
        ['Register details', 'Any change in the details SEBON keeps in the licence register (incl. where business records are kept) must be reported within 7 days'],
      ],
      refs: [['BR', 'Rule 37(1)(क)', 11, 'v'], ['CDB', 'Bylaw 19(2)–(3)', 5, 'v'], ['SA', 's.68(2)(छ), s.70(ग)', 16, 'v']],
    },
    notes: [
      'Because no rule prescribes the opening process, the steps below are the safe route: get SEBON’s written approval and its conditions before opening. Treat the scope (whether orders, KYC or cash may be handled there) as whatever SEBON’s approval letter allows – the law in our library does not say.',
      'If SEBON tells you to treat it as a branch, the Branch Office procedure (capital Rs 1.5 crore per branch, Schedule 3 infrastructure) applies instead.',
    ],
    phases: [
      {
        name: 'A. Decide and apply', steps: [
          { a: 'co', t: 'Board decision on the contact office', d: 'Decide the place, purpose and services (for example client information, document collection, DP services). Keep the head-office responsibility and reporting lines clear.', refs: [['BR', 'Rule 37(1)(क)', 11, 'v']] },
          { a: 'sebon', t: 'Write to SEBON for approval and conditions', d: 'No form is prescribed. Send a letter with the board decision, address, purpose, services, staff and the head-office control arrangement, and ask SEBON to approve and state the conditions.', f: ['ct-sebon'], refs: [['BR', 'Rule 40(1) – branch approval principle; no contact-office rule', 11, 'x']] },
          { k: 'decision', a: 'sebon', t: 'Does SEBON approve?', yes: 'Open only within the scope and conditions in SEBON’s letter', no: 'Do not open; or apply for a branch under the Branch Office Directive', refs: [['BRD', 'Clause 3', 1, 'v']] },
          { a: 'cdsc', t: 'For DP services, take CDSC approval', d: 'CDSC may approve a DP contact office with the qualifications and conditions it sets, and informs SEBON.', f: ['brn-cdsc'], refs: [['CDB', 'Bylaw 19(2)–(3)', 5, 'v']] },
        ],
      },
      {
        name: 'B. Operate and close', steps: [
          { a: 'co', t: 'Set up and record', d: 'Apply the same KYC, AML geographic-risk rating, record-keeping and complaint handling as at head office. Inform SEBON of any change to the details in its licence register within 7 days.', f: ['ap-notice-7days'], refs: [['SA', 's.70(ग)', 17, 'v'], ['AML', 'Risk assessment format – geographic zone', 41, 'x']] },
          { a: 'sebon', t: 'Closing the contact office', d: 'Inform SEBON within 3 days of closing. If CDSC approved DP services there, inform CDSC as well.', f: ['office-closed'], refs: [['BR', 'Rule 37(1)(क)', 11, 'v'], ['CDB', 'Bylaw 19(3)', 5, 'v']] },
        ],
      },
    ],
  },

  // ===================================================================== 7. OTHER APPROVALS AND NOTICES
  {
    id: 'approvals',
    title: 'Other approvals and mandatory notices for a stock broker',
    short: 'Other approvals & notices',
    summary: 'Every other point where a licensed broker must take approval from SEBON, NEPSE or CDSC – share transfer, merger, new services, licence copy, representative, software and settlement – and the notices that must reach SEBON immediately, within 3 days or within 7 days.',
    facts: {
      head: ['Action', 'Approval / notice to', 'Time limit', 'Reference'],
      rows: [
        ['Licence renewal', 'SEBON (approval)', 'Within 3 months of FY end', 'BR Rule 8; Act s.61'],
        ['Duplicate licence (torn, damaged, lost)', 'SEBON (approval, Sch 2 fee Rs 25,000)', '—', 'BR Rule 8क'],
        ['Upgrade to full service / investment management, advice, QII', 'SEBON (permission)', '—', 'BR Rule 27(1)–(2)'],
        ['Share sale or transfer by a shareholder', 'SEBON (recording)', 'SEBON 15 days; complete within 1 month; documents 7 working days after', 'BR Rule 12'],
        ['Merger or acquisition', 'SEBON (in-principle consent, then final approval)', 'SEBON 15 working days at each stage; finish within 6 months of the preliminary agreement', 'BR Rule 7क; Merger Directive 2081 cl. 4–12'],
        ['Branch office', 'SEBON (approval)', 'Open within 3 months', 'Branch Directive 2079'],
        ['Contact office', 'SEBON (written approval – no rule); CDSC for DP', '—', 'BR Rule 37(1)(क); CDS Bylaw 19'],
        ['Authorised representative', 'SEBON (registration)', 'Before trading; leaving – 7 days', 'Act s.65, s.70; BR Rules 21, 37(1)(ख)'],
        ['MoA / AoA amendment', 'SEBON (prior notice)', 'Before amending', 'BR Rule 37(1)(ग)'],
        ['New director or CEO', 'SEBON (notice with Sch 3)', '7 days', 'BR Rule 16(2)'],
        ['Trading software / terminal', 'NEPSE (approval)', 'Before use', 'STB Bylaw 22(1)(ज); TMS Proc.'],
        ['Direct pay-out from CDSC clearing account to client', 'CDSC (approval)', '—', 'CDS Bylaw 29(7)'],
        ['Margin licence renewal', 'NEPSE', 'Within 3 months of FY end', 'NEPSE Margin Proc. cl. 6'],
        ['DP registration and CDSC membership renewal', 'SEBON / CDSC', '1 month after FY start / 3 months after FY end', 'CDS Reg. Rule 22; CDS Bylaw 15'],
      ],
      refs: [['BR', 'Rules 7क–8क', 3, 'v'], ['BR', 'Rule 12', 5, 'v'], ['BR', 'Rules 36–37', 11, 'v'], ['SA', 's.67, s.70', 16, 'v'], ['STB', 'Bylaw 22', 6, 'v'], ['CDB', 'Bylaw 29(7)', 12, 'v']],
    },
    notes: [
      'Merger and acquisition between brokers or dealers follow SEBON’s Securities Business Merger/Acquisition Directive 2081 (registration no. 74/082), now in the Law library. The full steps are in phase C below.',
      'Broker Rule 12 (share transfer) does not apply to securities that have been publicly issued (Rule 12(9)) – a listed broker’s shares move through the market instead.',
      'Licence, DP, margin, PMS and branch approvals have their own detailed procedures on this page.',
    ],
    phases: [
      {
        name: 'A. Licence and services – SEBON', steps: [
          { a: 'sebon', t: 'Renew the licence every year', d: 'Schedule 8 application with the annual fee within 3 months after fiscal-year end. No trading after that date until renewed; 3 more months with 25% penalty under the Act, then revocation. SEBON may hold renewal if Rule 35 reports are missing.', f: ['br-renewal'], refs: [['BR', 'Rule 8', 4, 'v'], ['SA', 's.61(2)–(4)', 15, 'v']] },
          { a: 'sebon', t: 'Duplicate licence', d: 'If the licence is torn, damaged or lost, apply to SEBON with the needed documents. SEBON issues a copy on payment of the Schedule 2 fee (Rs 25,000).', f: ['ap-duplicate'], refs: [['BR', 'Rule 8क', 4, 'v'], ['BR', 'Schedule 2', 13, 'v']] },
          { a: 'sebon', t: 'Upgrade service type or add services', d: 'Moving from limited to full service, or adding investment management, investment advice or qualified-institutional-investor work, needs SEBON permission. Full service needs Rs 60 crore paid-up capital. The application process is not written in the Regulation – get SEBON’s checklist.', f: ['ap-upgrade'], refs: [['BR', 'Rule 27(1)–(2)', 9, 'v'], ['BR', 'Schedule 9', 18, 'v'], ['BR', 'Process not prescribed', 9, 'x']] },
          { a: 'sebon', t: 'Register a new authorised representative', d: 'Register before the person acts (Schedule 10, certificate in Schedule 11). If a representative leaves or is removed, inform SEBON within 7 days.', f: ['br-representative', 'ap-rep-left'], refs: [['SA', 's.65', 16, 'v'], ['BR', 'Rule 21', 8, 'v'], ['BR', 'Rule 37(1)(ख)', 11, 'v'], ['SA', 's.70(ख)', 17, 'v']] },
        ],
      },
      {
        name: 'B. Ownership and structure – SEBON', steps: [
          { a: 'co', t: 'Share transfer: check the buyer and the lock-in', d: 'The buyer must meet the Regulation’s qualifications and have no disqualification (Rules 11, 13). Shares cannot be sold within 1 year of the licence or of the shares coming into the seller’s name.', f: ['br-sch3'], refs: [['BR', 'Rule 12(1)–(2)', 5, 'v'], ['BR', 'Rule 13', 6, 'v']] },
          { a: 'sebon', t: 'Share transfer: apply through the company', d: 'Apply to SEBON through the broker company, with the buyer’s Schedule 3 and Schedule 16 details and a fee of 0.25% of the sale price. The price may not be below net worth.', f: ['ap-share-transfer'], refs: [['BR', 'Rule 12(3)–(5)', 5, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Does SEBON record the transfer?', yes: 'SEBON informs within 15 days. Complete the sale within 1 month, settle through the banking system and file the documents within 7 working days', no: 'Provide the extra details SEBON asks for', f: ['ap-share-transfer-done'], refs: [['BR', 'Rule 12(6)–(7क)', 5, 'v']] },
          { a: 'sebon', t: 'Dealer shares: notify 15 days before', d: 'For a dealer, submit the buyer’s qualification details (Schedule 3 for a person, Schedule 5 for a company) at least 15 days before the sale.', f: ['ap-share-transfer'], refs: [['BR', 'Rule 12(8)', 6, 'v']] },
          { a: 'sebon', t: 'Merger or acquisition', d: 'Needs SEBON approval in two stages under the Merger/Acquisition Directive 2081 – see phase C. Assets and liabilities pass automatically; if parent companies merge, their brokers must merge too.', refs: [['BR', 'Rule 7क', 3, 'v'], ['MAD', 'Clause 3', 2, 'v']] },
          { a: 'sebon', t: 'MoA / AoA amendment', d: 'Inform SEBON of the proposed amendment before amending.', f: ['ap-moa'], refs: [['BR', 'Rule 37(1)(ग)', 11, 'v']] },
          { a: 'sebon', t: 'New director or CEO', d: 'Appoint only qualified persons. Inform SEBON within 7 days with Schedule 3 details. If someone stops meeting the qualifications, replace them within 30 days.', f: ['ap-director', 'br-sch3'], refs: [['BR', 'Rule 16', 6, 'v'], ['BR', 'Rule 19', 7, 'v']] },
          { a: 'co', t: 'Auditor', d: 'Appoint the auditor only from SEBON’s listed auditors.', refs: [['BR', 'Rule 36', 11, 'v']] },
        ],
      },
      {
        name: 'C. Merger or acquisition – Directive 2081', steps: [
          { a: 'co', t: 'Board and general meeting decide; sign a preliminary agreement', d: 'Both companies’ boards and general meetings decide; sign the preliminary agreement; form a merger committee and authorise an officer. Only licensed brokers/dealers may merge with or acquire each other.', refs: [['MAD', 'Clauses 3, 4(2)(क)–(ख), (च)', 2, 'v'], ['BR', 'Rule 7क(1)', 3, 'v']] },
          { a: 'sebon', t: 'Joint application for in-principle consent (Schedule 1)', d: 'Attach: board and general-meeting decisions, preliminary agreement, time-bound action plan, last audited financial statements, staff management plan, authorised officer and merger committee, and the company-law basis for the merger.', f: ['mad-consent'], refs: [['MAD', 'Clause 4', 2, 'v'], ['MAD', 'Schedule 1', 7, 'v']] },
          { k: 'decision', a: 'sebon', t: 'In-principle consent?', yes: 'SEBON gives consent with conditions within 15 working days', no: 'SEBON gives reasons within 7 working days of its decision', refs: [['MAD', 'Clauses 5–6', 2, 'v']] },
          { a: 'co', t: 'Independent due-diligence valuation and swap ratio', d: 'An independent valuer with no conflict of interest values assets, liabilities and business: adjusted net worth 75%, discounted cash flow 15%, another International Valuation Standards method 10%. The swap ratio may be set within ±10% of that value and must be approved by each board.', refs: [['MAD', 'Clause 7', 3, 'v']] },
          { a: 'co', t: 'Final agreement and general-meeting approval', d: 'The final agreement states: name and address after merger; valuation method; process, time and cost; capital, control, ownership and the first board; staff numbers, levels and benefits; stakeholder grievance handling; a declaration of legal compliance. The general meetings approve it with the swap ratio.', refs: [['MAD', 'Clause 8', 3, 'v']] },
          { a: 'sebon', t: 'Joint application for final approval within 15 working days (Schedule 2)', d: 'Apply within 15 working days of the general-meeting decision. Attach: general-meeting decision, latest MoA/AoA, valuation report, swap-ratio details, final agreement, last audited annual report, staff after merger, infrastructure, OCR shareholder and director records, branch-adjustment plan under the Branch Office Directive, and the TMS, clearing and DP integration plan.', f: ['mad-final'], refs: [['MAD', 'Clause 9(1)–(2)', 4, 'v'], ['MAD', 'Schedule 2', 8, 'v']] },
          { k: 'decision', a: 'sebon', t: 'Final approval?', yes: 'SEBON approves within 15 working days and issues the licence in the merged company’s name', no: 'Provide the extra details or documents SEBON asks for', refs: [['MAD', 'Clause 9(3)–(5)', 4, 'v']] },
          { a: 'nepse', t: 'Start integrated trading', d: 'After company-law approval for integrated business, fix the date and inform SEBON, NEPSE and CDSC. Before the start: clear the merging broker’s pool account; NEPSE sets TMS so trades go only through the merged broker; CDSC opens BO accounts only through it and moves existing accounts to it. If trading must be halted for the merger, apply to SEBON at least 3 working days ahead.', f: ['mad-integration'], refs: [['MAD', 'Clause 10', 5, 'v'], ['MAD', 'Clause 13', 6, 'v']] },
          { a: 'sebon', t: 'File details within 3 days; finish within 6 months', d: 'Within 3 days of integrated trading, file the updated name, address and contacts; shareholder and director records; authorised representative; staff and infrastructure; and TMS, clearing and DP integration. The whole merger must be completed within 6 months of the preliminary agreement. The merging broker’s head office may continue as a branch; outside Kathmandu Valley, branches in the same local level must be combined into one.', f: ['mad-post-details'], refs: [['MAD', 'Clauses 11–12', 5, 'v'], ['MAD', 'Clause 14', 6, 'v']] },
        ],
      },
      {
        name: 'D. Trading and settlement – NEPSE and CDSC', steps: [
          { a: 'nepse', t: 'Trading software and terminals', d: 'Use only software and terminals NEPSE has approved – using others is a ground for suspension. For your own or a new system, follow the TMS approval steps (application, IT inspection, audit, test connection).', f: ['ap-software', 'br-tms'], refs: [['STB', 'Bylaw 22(1)(ज)', 6, 'v'], ['TMS', 'Clauses 3–10', 2, 'v']] },
          { a: 'nepse', t: 'Branch staff and online access', d: 'You may give TMS access to staff, the authorised representative or a branch’s responsible person; and, where online trading is arranged, to investors for entering orders. You remain responsible.', refs: [['STB', 'Bylaw 6(2)–(4)', 2, 'v']] },
          { a: 'nepse', t: 'Trade outside the system', d: 'A trade done outside the trading system with NEPSE approval is entered through a separate session for record.', refs: [['STB', 'Bylaw 11(9)', 4, 'v']] },
          { a: 'cdsc', t: 'Direct pay-out to the client', d: 'To credit securities straight from CDSC’s clearing account to the client’s BO account, apply to CDSC and act only on its approval.', f: ['ap-payout'], refs: [['CDB', 'Bylaw 29(7)', 12, 'v']] },
          { a: 'nepse', t: 'Renew NEPSE margin licence, SEBON DP registration and CDSC memberships', d: 'Margin licence: within 3 months after FY end (else lapses, 1-year bar). DP: SEBON within 1 month after FY start; CDSC within 3 months after FY end. Clearing membership: 15 days before FY end.', f: ['mg-renewal', 'dp-sebon-renewal', 'dp-cdsc-renewal'], refs: [['NMP', 'Clause 6', 3, 'v'], ['CDR', 'Rule 22', 8, 'v'], ['CDB', 'Bylaw 15', 4, 'v'], ['CNS', 'Bylaw 8', 2, 'v']] },
        ],
      },
      {
        name: 'E. Notices SEBON must get (not approvals, but mandatory)', steps: [
          { a: 'sebon', t: 'Immediately', d: 'Change of office address, phone, fax or email; legal action started against a founder, director or CEO; the company, a founder, director or CEO placed on the CIB blacklist; a decision to leave the securities business; inability to keep the minimum capital and financial resources.', f: ['ap-notice-immediate'], refs: [['BR', 'Rule 37(2)', 11, 'v'], ['SA', 's.67(2)', 16, 'v']] },
          { a: 'sebon', t: 'Within 3 days', d: 'Closing a branch or contact office.', f: ['office-closed'], refs: [['BR', 'Rule 37(1)(क)', 11, 'v']] },
          { a: 'sebon', t: 'Within 7 days', d: 'New director or CEO (with Schedule 3); a representative leaving; stopping the licensed business; any change in the details in SEBON’s licence register (name, address, conditions, representative, managers, place of records, directors, company secretary, shareholders).', f: ['ap-director', 'ap-rep-left', 'ap-notice-7days'], refs: [['BR', 'Rule 16(2)', 6, 'v'], ['BR', 'Rule 37(1)(ख)', 11, 'v'], ['SA', 's.68(2), s.70', 16, 'v']] },
        ],
      },
    ],
  },
];
