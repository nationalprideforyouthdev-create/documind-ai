import React, { useEffect, useState } from 'react';
import { AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, PageBreak, PageNumber, Packer, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { jsPDF } from 'jspdf';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { createRoot } from 'react-dom/client';
import { FileText, Sparkles, ArrowRight, Menu, X, FileCheck2, BriefcaseBusiness, CalendarDays, Calculator, Handshake, Mail, BookOpen, ClipboardList, Download, ShieldCheck, ChevronDown, Save, Printer, RotateCcw, Paperclip, FilePlus2 } from 'lucide-react';
import './style.css';

const categories = [
  { name: 'Governance', detail: 'Constitution, policies, minutes and resolutions', icon: ShieldCheck },
  { name: 'Planning', detail: 'Strategic, annual, project and activity plans', icon: CalendarDays },
  { name: 'Funding', detail: 'Donor proposals, concept notes, CDF and MYSA', icon: Handshake },
  { name: 'Reporting', detail: 'Monthly, quarterly, annual and impact reports', icon: FileText },
  { name: 'Programmes', detail: 'Training, mentorship and enterprise manuals', icon: BookOpen },
  { name: 'Administration', detail: 'Forms, registers, procurement and records', icon: ClipboardList },
  { name: 'Communications', detail: 'Official, invitation and partnership letters', icon: Mail }
];
const documentOptions = {
  Governance: ['Constitution','Policies','Safeguarding Policy','Board Minutes','AGM Reports','Board Resolutions','Appointment Letters','MoU / Agreement','Terms of Reference'],
  Planning: ['Strategic Plan','Work Plan','Annual Plan','Quarterly Plan','Project Plan','Activity Plan'],
  Funding: ['Project Proposal','Donor Proposal','Concept Note','CDF Application','MYSA Application','Budget','Budget Narrative','Bill of Quantities'],
  Reporting: ['Monthly Report','Quarterly Report','Annual Report','Impact Report','Evaluation Report'],
  Programmes: ['Training Manual','Mentorship Guide','Farm Business Plan','Enterprise Business Plan','Training Programme'],
  Administration: ['Membership Form','Attendance Register','Asset Register','Cash Book','Procurement Record','Staff Profile / CV'],
  Communications: ['Official Letter','Invitation Letter','Partnership Letter','Recommendation Request','Press Statement','Brochure','Partnership Agreement']
};

const subtypeSections = {
  'Constitution': ['PREAMBLE','NAME AND LEGAL IDENTITY','VISION, MISSION AND OBJECTIVES','MEMBERSHIP','RIGHTS AND DUTIES OF MEMBERS','GOVERNANCE STRUCTURE','EXECUTIVE COMMITTEE','MEETINGS AND QUORUM','FINANCE AND PROPERTY','DISCIPLINE AND CONFLICT RESOLUTION','AMENDMENTS','DISSOLUTION','ADOPTION AND SIGNATURES'],
  'Board Minutes': ['MEETING DETAILS','ATTENDANCE AND APOLOGIES','AGENDA','CONFIRMATION OF PREVIOUS MINUTES','MATTERS ARISING','DISCUSSION AND DELIBERATIONS','RESOLUTIONS AND DECISIONS','ACTION POINTS, OWNERS AND DEADLINES','DATE OF NEXT MEETING','CONFIRMATION AND SIGNATURES'],
  'AGM Reports': ['MEETING OVERVIEW','NOTICE AND ATTENDANCE','CHAIRPERSON REPORT','SECRETARIAT REPORT','FINANCIAL REPORT','PROGRAMME AND IMPACT REPORT','MEMBERS QUESTIONS AND DISCUSSION','RESOLUTIONS AND ELECTIONS','CLOSING AND SIGNATURES'],
  'Safeguarding Policy': ['PURPOSE AND COMMITMENT','SCOPE AND DEFINITIONS','SAFEGUARDING PRINCIPLES','PROHIBITED CONDUCT','SAFE RECRUITMENT AND TRAINING','CODE OF CONDUCT','REPORTING AND COMPLAINTS','RESPONSE AND REFERRAL PROCEDURES','CONFIDENTIALITY AND RECORDS','ROLES AND RESPONSIBILITIES','POLICY REVIEW AND APPROVAL'],
  'Policies': ['PURPOSE','SCOPE','GUIDING PRINCIPLES','POLICY STATEMENT','ROLES AND RESPONSIBILITIES','IMPLEMENTATION PROCEDURES','COMPLAINTS AND ESCALATION','RECORDS AND COMPLIANCE','REVIEW AND APPROVAL'],
  'Budget': ['BUDGET PURPOSE AND PERIOD','BUDGET SUMMARY','DETAILED ANNUAL ALLOCATION','MONTHLY CASH FLOW','COST ASSUMPTIONS AND JUSTIFICATION','FUNDING SOURCES','FINANCIAL CONTROLS','REVIEW AND APPROVAL'],
  'Budget Narrative': ['BUDGET OVERVIEW','PERSONNEL COSTS','PROGRAMME AND ACTIVITY COSTS','OPERATING COSTS','UNIT COST ASSUMPTIONS','VALUE FOR MONEY','COST SHARING AND CONTRIBUTIONS','APPROVAL'],
  'Donor Proposal': ['EXECUTIVE SUMMARY','PROBLEM STATEMENT','PROJECT RATIONALE','GOAL AND OBJECTIVES','TARGET BENEFICIARIES','ACTIVITIES AND IMPLEMENTATION','EXPECTED RESULTS AND INDICATORS','MONITORING AND EVALUATION','SUSTAINABILITY','RISK MANAGEMENT','DETAILED BUDGET','ANNEXES'],
  'Concept Note': ['PROJECT SUMMARY','PROBLEM AND CONTEXT','PROPOSED RESPONSE','GOAL AND OBJECTIVES','TARGET GROUP AND LOCATION','KEY ACTIVITIES','EXPECTED RESULTS','IMPLEMENTATION PERIOD','INDICATIVE BUDGET','SUSTAINABILITY AND PARTNERSHIPS'],
  'Annual Report': ['EXECUTIVE SUMMARY','ORGANISATIONAL OVERVIEW','GOVERNANCE AND MANAGEMENT','PROGRAMME IMPLEMENTATION','TARGETS ACHIEVED AGAINST PLAN','BENEFICIARY REACH AND EVIDENCE','FINANCIAL PERFORMANCE','CHALLENGES AND LESSONS','PRIORITIES FOR THE NEXT PERIOD','ANNEXES'],
  'Monthly Report': ['REPORTING SUMMARY','ACTIVITIES COMPLETED','PROGRESS AGAINST MONTHLY TARGETS','BENEFICIARIES REACHED','EXPENDITURE SUMMARY','CHALLENGES AND ACTIONS','PRIORITIES FOR NEXT MONTH','ANNEXES'],
  'Quarterly Report': ['EXECUTIVE SUMMARY','QUARTERLY ACTIVITIES','PROGRESS AGAINST TARGETS','OUTPUTS AND OUTCOMES','BUDGET PERFORMANCE','CHALLENGES AND LESSONS','CORRECTIVE ACTIONS','NEXT QUARTER PLAN','ANNEXES'],
  'Impact Report': ['EXECUTIVE SUMMARY','ABOUT THE INTERVENTION','EVALUATION QUESTIONS AND METHODS','BENEFICIARY REACH','OUTCOMES AND EVIDENCE','CASE STUDIES AND TESTIMONIES','SUSTAINABILITY AND UNINTENDED EFFECTS','LESSONS AND RECOMMENDATIONS','ANNEXES'],
  'Official Letter': ['REFERENCE AND DATE','RECIPIENT DETAILS','SUBJECT','LETTER BODY','REQUESTED ACTION','CLOSING AND SIGNATURE','COPY LIST'],
  'Training Manual': ['INTRODUCTION','LEARNING OBJECTIVES','PARTICIPANT PROFILE','TRAINING MODULES','FACILITATOR GUIDANCE','PRACTICAL ACTIVITIES','ASSESSMENT AND EVALUATION','ANNEXES AND REFERENCES'],
  'Work Plan': ['BACKGROUND AND RATIONALE','GOAL AND OBJECTIVES','EXPECTED RESULTS AND INDICATORS','ACTIVITY IMPLEMENTATION MATRIX','TIMELINE AND RESPONSIBILITIES','RESOURCES REQUIRED','MONITORING AND REPORTING','BUDGET SUMMARY','APPROVAL'],
  'Strategic Plan': ['EXECUTIVE SUMMARY','ORGANISATIONAL PROFILE','SITUATION ANALYSIS','VISION, MISSION AND VALUES','STRATEGIC GOALS AND OBJECTIVES','STRATEGIC PRIORITIES AND PROGRAMMES','IMPLEMENTATION FRAMEWORK','MONITORING, EVALUATION AND LEARNING','RISK MANAGEMENT','RESOURCE MOBILISATION','APPROVAL AND ANNEXES'],
  'Project Proposal': ['EXECUTIVE SUMMARY','PROBLEM STATEMENT','PROJECT RATIONALE','GOAL AND OBJECTIVES','TARGET BENEFICIARIES','ACTIVITIES AND IMPLEMENTATION','EXPECTED RESULTS AND INDICATORS','MONITORING AND EVALUATION','SUSTAINABILITY','RISK MANAGEMENT','DETAILED BUDGET','ANNEXES'],
  'Bill of Quantities': ['SCOPE AND SPECIFICATIONS','BILL OF QUANTITIES','UNIT RATES AND COST BASIS','CATEGORY SUBTOTALS','GRAND TOTAL AND RECONCILIATION','PROCUREMENT AND DELIVERY SCHEDULE','APPROVAL'],
  'MoU / Agreement': ['PARTIES TO THE AGREEMENT','BACKGROUND AND PURPOSE','OBJECTIVES AND SCOPE','ROLES AND RESPONSIBILITIES','IMPLEMENTATION ARRANGEMENTS','FINANCIAL AND RESOURCE CONTRIBUTIONS','DURATION AND TERMINATION','CONFIDENTIALITY AND DATA PROTECTION','DISPUTE RESOLUTION','AMENDMENTS','SIGNATURES'],
  'Terms of Reference': ['BACKGROUND','PURPOSE AND OBJECTIVES','SCOPE OF WORK','METHODOLOGY AND APPROACH','DELIVERABLES AND ACCEPTANCE CRITERIA','TIMELINE AND MILESTONES','REPORTING AND SUPERVISION','BUDGET AND RESOURCES','REQUIRED EXPERIENCE','APPROVAL'],
  'Staff Profile / CV': ['PERSONAL AND PROFESSIONAL PROFILE','CONTACT DETAILS','EDUCATION AND QUALIFICATIONS','WORK EXPERIENCE','SKILLS AND COMPETENCIES','TRAINING AND CERTIFICATIONS','ACHIEVEMENTS','REFEREES']
};

const npydfIdentity = [
  'National Pride for Youth Development Foundation (NPYDF)',
  'Head Office: Plot No. 5683/5 Off Kalindawalo Road, Kalongwezi Extension, Chipata, Eastern Province, Zambia',
  'Operational Base: Chinjala Central, Kasenengwa, Chipata',
  'Registered Youth Organisation | NYDC Registration No. NYDC 0008509 | Registered 22 June 2026',
  'NYDC Act No. 7 of 1986 (as amended by Act No. 13 of 1994)',
  'Motto: Building a Pride of Empowered Youths, One Youth at a Time.'
];

const sectionMap = {
  Reports: ['Executive Summary', 'Background and Context', 'Objectives', 'Activities and Achievements', 'Challenges and Lessons Learned', 'Financial Overview', 'Recommendations', 'Conclusion'],
  'Business plans': ['Executive Summary', 'Business Description', 'Products or Services', 'Market Analysis', 'Marketing and Sales Strategy', 'Operations Plan', 'Management and Staffing', 'Financial Plan', 'Risk Analysis'],
  'Work plans': ['Background', 'Goal and Objectives', 'Expected Results', 'Activities and Implementation Schedule', 'Responsible Persons', 'Resources Required', 'Monitoring and Evaluation', 'Budget Summary'],
  'Budgets & BOQs': ['Budget Overview', 'Assumptions and Cost Basis', 'Detailed Bill of Quantities', 'Staffing and Operational Costs', 'Implementation Timeline', 'Budget Summary and Notes'],
  Proposals: ['Executive Summary', 'Problem Statement', 'Project Rationale', 'Goal and Objectives', 'Target Beneficiaries', 'Project Activities and Methodology', 'Expected Outcomes', 'Monitoring and Evaluation', 'Sustainability', 'Budget and Justification'],
  Letters: ['Recipient Details', 'Subject', 'Salutation', 'Purpose of the Letter', 'Main Message', 'Requested Action or Next Steps', 'Closing and Signature'],
  'Training manuals': ['Introduction', 'Learning Objectives', 'Target Participants', 'Training Modules', 'Facilitator Guidance', 'Learning Activities', 'Assessment and Evaluation', 'References and Further Reading'],
  'Forms & policies': ['Purpose', 'Scope', 'Definitions', 'Policy Statement or Form Instructions', 'Roles and Responsibilities', 'Procedures', 'Records and Compliance', 'Review and Approval']
};


function buildProfessionalDraft(kind, brief, title, subtype) {
  const blocks = {
    Reports: [
      "This report documents work relating to the stated brief and supports accountability, learning and decision-making. Reporting period: [start date] to [end date].",
      "Explain the context, needs addressed, location, intended participants and relevant stakeholders. Use verified background information and identify the source of important facts.",
      "State the approved objectives and link each one to a measurable indicator, baseline, target and timeframe.",
      "For every activity, record what was delivered, when and where it took place, who participated and the evidence available. Insert verified achievements only; do not estimate results.",
      "Describe implementation constraints, their effect on delivery, the response taken and lessons learned. Identify unresolved issues and actions required.",
      "Present the approved budget, funds received, actual expenditure and balance. Reconcile totals with the financial records and attach supporting schedules.",
      "Prioritise practical improvements, assign each action to a responsible person and set a completion date. Recommendations should respond directly to the findings.",
      "Summarise overall progress against objectives and explain what remains outstanding. Confirm that all figures, dates and claims have been checked before approval."
    ],
    "Business plans": [
      "This plan describes the business opportunity, operating model and financial requirements. It is intended to guide implementation and support decisions by owners, managers and potential partners.",
      "Business name: [name]. Location: [location]. Ownership and registration: [details]. Describe the purpose of the business and the customer need it intends to meet.",
      "List each product or service, its features, quality standard, selling price and customer benefit. Identify equipment, skills, licences and suppliers required.",
      "Define target customers and geographic coverage. Research customer demand, competitors, prices, seasonality and barriers to entry. Support conclusions with local market evidence.",
      "Explain pricing, promotion, sales channels, customer care and monthly sales targets. Describe how customer feedback will be collected and used.",
      "Set out premises, procurement, production or service delivery, stock control, quality assurance, operating hours and record-keeping procedures.",
      "Identify management roles, staffing needs, reporting lines and required skills. Explain who is responsible for finance, operations, sales and compliance.",
      "Complete start-up costs, working capital, pricing, sales forecasts, operating expenses and cash-flow projections using current quotations and realistic assumptions. Currency: ZMW.",
      "Assess market, financial, operational, supply and compliance risks. For each risk, state its likelihood, impact, mitigation and responsible person."
    ],
    "Work plans": [
      "This work plan converts the stated priority into coordinated activities, responsibilities, resources and timelines. Implementation period: [dates]. Lead organisation/unit: [name].",
      "Describe the need, operating context, target location and alignment with the organisation's mandate and strategic priorities.",
      "State the overall goal and specific measurable objectives. Each objective should have a baseline, target, indicator and timeframe.",
      "Define the expected outputs and outcomes. Specify how each result will be verified through registers, reports, monitoring records or other evidence.",
      "Use an implementation matrix showing activity, timing, responsible person, required resources, deliverable and status. Sequence tasks realistically and include dependencies.",
      "Name the lead officer and supporting team for each activity. Clarify who coordinates, approves expenditure, verifies completion and reports progress.",
      "List staff, equipment, materials, venues, transport, communications and operating funds. Distinguish resources already available from those requiring procurement.",
      "Review progress against indicators and milestones at agreed intervals. Record variances, corrective actions, responsible persons and deadlines.",
      "Summarise costs by activity and budget line, funding source and in-kind contribution. Reconcile the summary with the detailed budget."
    ],
    "Budgets & BOQs": [
      "This budget and bill of quantities provides a cost framework for the activities in the brief. Currency: Zambian kwacha (ZMW), unless otherwise stated.",
      "State the scope, implementation period, location, price date, specifications, tax treatment and assumptions. Explain whether delivery, installation and transport are included.",
      "For every item show description/specification, unit, quantity, unit rate and line total. Calculate line total as quantity multiplied by unit rate. Add subtotals by category.",
      "Show staffing and operational costs by role or item, number of units, rate, duration and total. Separate salaries, allowances, transport, utilities and other running costs.",
      "Set out procurement milestones, quotation requirements, order dates, delivery checks, payment approvals and responsible officers.",
      "Reconcile all subtotals to the grand total. Separate confirmed funding, pending funding and organisational contributions. Attach current quotations and approval records."
    ],
    Proposals: [
      "This proposal presents the need, proposed response, expected results, implementation arrangements and resources required for the initiative described in the brief.",
      "Describe the specific problem, who is affected, where it occurs and why action is needed. Support the statement with reliable local data, consultation or documented evidence.",
      "Explain why the proposed response is appropriate, how it addresses the identified need and how it complements existing services or initiatives.",
      "State the overall goal and measurable objectives. Link each objective to indicators, baselines, targets and a realistic timeframe.",
      "Define beneficiary groups, location, estimated numbers and selection criteria. Explain how inclusion, accessibility and participant consultation will be addressed.",
      "Describe preparation, mobilisation, delivery, follow-up and reporting. Identify methods, locations, partners, staffing and safeguards.",
      "Distinguish outputs from outcomes. Set measurable targets and identify the source and frequency of data collection for each result.",
      "Explain monitoring responsibilities, reporting intervals, verification methods and how evaluation findings will inform improvements.",
      "Describe local ownership, skills transfer, partnerships, maintenance and how recurrent costs or activities can continue after project funding.",
      "Provide an itemised budget linked to activities and results. Justify quantities and rates, identify funding contributions and attach a detailed budget."
    ],
    Letters: [
      "To: [Recipient name and title]\nOrganisation: [Organisation]\nAddress: [Postal or physical address]\nDate: [Day Month Year]",
      "Subject: [Clear subject of the letter]",
      "Dear [Title and surname / Sir or Madam],",
      "I am writing on behalf of [name/organisation] regarding [matter]. The purpose of this letter is to [state the purpose clearly].",
      "Set out the relevant background, facts and request in a logical order. Include accurate dates, reference numbers and supporting information where necessary. Keep the tone respectful and concise.",
      "We would appreciate your consideration and guidance on the next steps. Kindly direct your response to [contact person and contact details] by [date, if applicable].",
      "Yours faithfully,\n[Full name]\n[Position]\n[Organisation]\n[Telephone / Email]"
    ],
    "Training manuals": [
      "This manual provides a structured guide for training on the subject in the brief. It is intended for [participant group] and should be adapted to learners' experience, language and local context.",
      "By the end of the training, participants should be able to explain key concepts, demonstrate relevant skills and apply the learning in practical situations. Add measurable learning outcomes.",
      "Describe participant profile, entry requirements, class size and any accessibility or prior-learning considerations.",
      "Module 1: Introduction and key concepts. Module 2: Methods, procedures and demonstrations. Module 3: Practical application and problem-solving. Add subject-specific explanations, examples and technical content.",
      "Prepare the venue and materials, introduce objectives, present content in manageable sessions, demonstrate procedures, encourage questions and check understanding.",
      "Use discussions, case studies, demonstrations, role-play and individual or group exercises. Give clear instructions, time limits and feedback criteria.",
      "Assess learning through pre/post questions, practical observation, exercises and participant feedback. Record attendance, completion and areas requiring further support.",
      "List current references, technical standards, legislation and learning materials used. Verify each source before the manual is issued."
    ],
    "Forms & policies": [
      "This document establishes the purpose and intended use of the policy or form. It is designed to support consistent practice, accountability and reliable record keeping within [organisation].",
      "State the departments, staff, volunteers, members or other groups covered. Identify exclusions and explain how this document relates to existing organisational rules.",
      "Define key terms in plain language. Include only definitions needed to interpret and apply the document consistently.",
      "State the organisation's approved position and the standards expected of everyone covered. Requirements should be clear, fair and practical.",
      "Define oversight, implementation, supervision, reporting and individual responsibilities. Match roles to the organisation's actual structure.",
      "Set out the procedure in numbered steps, including who initiates, reviews, authorises, records and follows up each action. Include escalation routes for exceptions.",
      "Specify required records, responsible custodian, storage arrangements, access restrictions, confidentiality and retention period.",
      "Prepared by: [name]. Reviewed by: [name]. Approved by: [authorised body]. Effective date: [date]. Review date: [date]. Version: [number]."
    ]
  };
  const templateKind = (['Budget','Budget Narrative','Bill of Quantities'].includes(subtype) ? 'Budgets & BOQs' : ['Farm Business Plan','Enterprise Business Plan'].includes(subtype) ? 'Business plans' : ({Governance:'Forms & policies',Planning:'Work plans',Funding:'Proposals',Reporting:'Reports',Programmes:'Training manuals',Administration:'Forms & policies',Communications:'Letters'})[kind] || kind);
  const headings = subtypeSections[subtype] || sectionMap[templateKind] || sectionMap.Reports;
  const paragraphs = blocks[templateKind] || blocks.Reports;
  const out = [...npydfIdentity, '', title.toUpperCase(), kind.toUpperCase(), '', 'DOCUMENT PURPOSE',
    'This is a detailed professional working draft prepared from the instructions supplied. Review it for accuracy, completeness and suitability before formal use.',
    '', 'DOCUMENT BRIEF', brief, ''];
  headings.forEach((heading, i) => { out.push(heading.toUpperCase()); out.push(paragraphs[i] || 'Add verified details relevant to this section.'); out.push(''); });
  out.push('FINAL REVIEW AND APPROVAL');
  out.push('Before issue, replace all square-bracketed fields, verify all names, dates, figures, legal references and factual claims, attach required supporting schedules, and obtain approval from the authorised person.');
  out.push('', 'PREPARED BY: [Full name / Organisation]', 'POSITION: [Position / Title]', 'DATE: [Insert date]', 'APPROVED BY: [Name and authorised position]', 'SIGNATURE: ______________________________', 'DATE OF APPROVAL: ________________________');
  return out.join('\n');
}


function buildUniversalAutoSections({budgetFigures, targets, timelines, tablesNeeded}) {
  const makeRows = (raw, headers) => {
    const lines = String(raw || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (!lines.length) return [headers, ['To Be Confirmed', 'No verified information supplied']];
    const parsed = lines.map(line => line.includes('|') ? line.split('|').map(x => x.trim()) : line.includes('\t') ? line.split('\t').map(x => x.trim()) : [line]);
    const first = parsed[0];
    const headerLike = first.length > 1 && first.some(x => /activity|date|owner|responsible|amount|budget|target|indicator|evidence|item|quantity|rate|total|method/i.test(x));
    const out = headerLike ? [first, ...parsed.slice(1)] : [headers, ...parsed.map(row => row.length === 1 ? [row[0], 'To Be Confirmed'] : row)];
    return out.map(row => row.length < headers.length ? [...row, ...Array(headers.length-row.length).fill('To Be Confirmed')] : row);
  };
  const section = (title, rows) => ['AUTO TABLE - ' + title.toUpperCase(), ...rows.map(row => row.join(' | ')), ''];
  const parts = [
    'AUTOMATIC TABLES AND IMPLEMENTATION SCHEDULES',
    'The following schedules are generated from the information supplied. Check them against source records. No missing amount, target, date or owner has been invented.',
    '',
    ...section('Budget Detail', makeRows(budgetFigures, ['Budget Item', 'Amount / Calculation', 'Verification'])),
    ...section('Targets and Counting Methods', makeRows(targets, ['Indicator', 'Target', 'Counting Method'])),
    ...section('Activity Timeline and Responsibility', makeRows(timelines, ['Activity', 'Date / Timeline', 'Target', 'Responsible Person', 'Evidence']))
  ];
  if (tablesNeeded && tablesNeeded.trim()) parts.push('USER-REQUESTED ADDITIONAL TABLES', tablesNeeded.trim(), '');
  parts.push('AUTOMATIC CHART DATA');
  parts.push('Budget chart: use only verified numeric budget rows. If amounts cannot be extracted reliably, mark Chart To Be Confirmed.');
  parts.push('Targets chart: use verified targets and keep cumulative and unique counts separate.');
  parts.push('Gantt timeline: use confirmed dates and activities. Missing dates remain To Be Confirmed.');
  return parts.join('\n');
}
function runUniversalQualityChecks({period, purpose, budgetFigures, targets, timelines, preparedBy, reviewedBy, approvedBy, documentText}) {
  const checks = [];
  const add = (name, issue) => checks.push(name + ': ' + issue);
  if (!documentText || documentText.trim().length < 100) add('Completeness', 'document content is too short or missing');
  if (!period.trim()) add('Date / Period', 'period not supplied; mark Period To Be Confirmed');
  if (!purpose.trim()) add('Purpose / Audience', 'purpose and intended readers need confirmation');
  if (!preparedBy.trim() || !reviewedBy.trim() || !approvedBy.trim()) add('Approval', 'prepared, reviewed and approved signatories must be confirmed');
  if (!budgetFigures.trim()) add('Budget', 'Budget To Be Confirmed; no amounts have been invented');
  if (!targets.trim()) add('Targets', 'Targets To Be Confirmed; no targets have been invented');
  if (!timelines.trim()) add('Responsibility', 'dates, owners and evidence need confirmation');
  const equations = [...String(budgetFigures).matchAll(/([0-9,]+(?:\.[0-9]{1,2})?)\s*\+\s*([0-9,]+(?:\.[0-9]{1,2})?)\s*=\s*([0-9,]+(?:\.[0-9]{1,2})?)/g)];
  equations.forEach(m => {
    const a=Number(m[1].replace(/,/g,'')), b=Number(m[2].replace(/,/g,'')), total=Number(m[3].replace(/,/g,''));
    if (Math.abs(a+b-total)>0.01) add('Mathematics', 'calculation does not reconcile: ' + m[0]);
  });
  if (budgetFigures.trim() && !equations.length && !/\btotal\b|=/.test(budgetFigures)) add('Mathematics', 'show calculations and reconciled totals for each budget subtotal');
  const dates=[...String(timelines).matchAll(/\b(20\d{2}-\d{2}-\d{2})\b/g)].map(m=>m[1]);
  for(let i=1;i<dates.length;i++) if(new Date(dates[i])<new Date(dates[i-1])) { add('Date Logic', 'timeline dates are not chronological'); break; }
  if (timelines.trim()) {
    const rows=timelines.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if (rows.length && rows.some(row => !/(responsible|owner|lead|person|assigned|\|)/i.test(row))) add('Activity Ownership', 'confirm a named owner for every activity');
    if (!/evidence|verification|register|report|photo|receipt/i.test(timelines)) add('Evidence', 'identify evidence for each activity');
  }
  if (documentText && /(^|\n)\s*[#*_]/m.test(documentText)) add('Clean Text', 'remove markdown symbols from the final document');
  if (documentText && !/ANNEXES AND SUPPORTING DOCUMENTS/i.test(documentText)) add('Annex', 'add annex list or state None');
  return checks;
}

function App() {
  const [prompt, setPrompt] = useState('');
  const [kind, setKind] = useState('Reporting');
  const [documentSubtype, setDocumentSubtype] = useState('Annual Report');
  const [notice, setNotice] = useState('');
  const [aiPromptText, setAiPromptText] = useState('');
  const [aiResponseText, setAiResponseText] = useState('');
  const [title, setTitle] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [coverLogo, setCoverLogo] = useState(null);
  const [preparedBy, setPreparedBy] = useState('Francis Banda, Executive Director and Chairperson');
  const [organisation, setOrganisation] = useState('National Pride for Youth Development Foundation (NPYDF)');
  const [period, setPeriod] = useState('');
  const [purpose, setPurpose] = useState('');
  const [reviewedBy, setReviewedBy] = useState('Artness Banda, Secretary');
  const [approvedBy, setApprovedBy] = useState('Annie Mwanza, Treasurer');
  const [tablesNeeded, setTablesNeeded] = useState('');
  const [budgetFigures, setBudgetFigures] = useState('');
  const [targets, setTargets] = useState('');
  const [timelines, setTimelines] = useState('');
  const [signatories, setSignatories] = useState('');
  const [annexes, setAnnexes] = useState('');
  useEffect(() => {
    try { setSavedDrafts(JSON.parse(localStorage.getItem('documind-drafts') || '[]')); } catch { setSavedDrafts([]); }
  }, []);

  function chooseCategory(name) {
    setKind(name);
    setDocumentSubtype(documentOptions[name]?.[0] || 'Annual Report');
    document.getElementById('create')?.scrollIntoView({ behavior: 'smooth' });
  }

  function startDraft(e) {
    e.preventDefault();
    if (!prompt.trim()) {
      setNotice('Please describe the document you want to create.');
      return;
    }
    const heading = prompt.trim().split(/[.!?\n]/)[0].slice(0, 90);
    const docTitle = heading || documentSubtype + ' Draft';
    const brief = [
      'DOCUMENT CATEGORY: ' + kind,
      'DOCUMENT TYPE: ' + documentSubtype,
      'PERIOD COVERED: ' + (period || 'Not specified'),
      'PURPOSE AND INTENDED READERS: ' + (purpose || 'Not specified'),
      'MAIN CONTENT: ' + prompt.trim(),
      'TABLES REQUIRED: ' + (tablesNeeded || 'Not specified'),
      'BUDGET FIGURES: ' + (budgetFigures || 'Not specified'),
      'TARGETS AND COUNTING METHODS: ' + (targets || 'Not specified'),
      'DATES, TIMELINES AND RESPONSIBLE PERSONS: ' + (timelines || 'Not specified'),
      'PREPARED BY: ' + (preparedBy || 'Francis Banda, Executive Director and Chairperson'),
      'REVIEWED BY: ' + reviewedBy,
      'APPROVED BY: ' + approvedBy,
      'ANNEXES: ' + (annexes || 'Not specified')
    ].join('\n\n');
    const generatedAiPrompt = [
      'You are helping prepare a formal document for National Pride for Youth Development Foundation (NPYDF), Zambia.',
      'Follow the supplied facts exactly. Do not invent names, dates, figures, legal status, signatures or evidence. Mark missing information To Be Confirmed.',
      'Use formal professional language. Return a complete, structured document with numbered sections, clear tables, budget calculations, timelines, responsible persons, evidence, approval signatures and annexes where relevant.',
      'Use NPYDF identity accurately. Legal status is Registered Youth Organisation under NYDC, registration number NYDC 0008509. Do not call NPYDF an NGO.',
      'Do not include markdown symbols in the final Word/PDF document content. Avoid unsupported claims.',
      '',
      'DOCUMENT REQUEST',
      brief,
      '',
      'Return the complete document text, including tables in pipe-separated rows so they can be converted into formatted Word and PDF tables.'
    ].join('\n');
    setAiPromptText(generatedAiPrompt);
    const draft = buildProfessionalDraft(kind, brief, docTitle, documentSubtype).replace(/[*_`#]/g, '').replace(/^\s*[-•]\s+/gm, '');
    const approvalBlock = [
      'PREPARED BY',
      preparedBy || 'Francis Banda, Executive Director and Chairperson',
      'Signature: ____________________________________',
      'Date: _________________________________________',
      '',
      'REVIEWED BY',
      reviewedBy || 'Artness Banda, Secretary',
      'Signature: ____________________________________',
      'Date: _________________________________________',
      '',
      'APPROVED BY',
      approvedBy || 'Annie Mwanza, Treasurer',
      'Signature: ____________________________________',
      'Date: _________________________________________',
      ...(signatories.trim() ? ['', 'ADDITIONAL SIGNATURE REQUIREMENTS', signatories] : [])
    ].join('\n');
    const finalDraft = draft.replace(
      /PREPARED BY: \[Full name \/ Organisation\][\s\S]*$/,
      approvalBlock
    ).replace(
      'FINAL REVIEW AND APPROVAL',
      'ANNEXES AND SUPPORTING DOCUMENTS\n' +
      (annexes || 'List the supporting documents required. Attach copies, not originals.') +
      '\n\nFINAL REVIEW AND APPROVAL'
    );
    const autoSections = buildUniversalAutoSections({budgetFigures, targets, timelines, tablesNeeded});
    const completedDraft = finalDraft + '\n\n' + autoSections;
    setPreparedBy(preparedBy || 'Francis Banda, Executive Director and Chairperson');
    setDocumentText(completedDraft);
    const checks = runUniversalQualityChecks({period, purpose, budgetFigures, targets, timelines, preparedBy, reviewedBy, approvedBy, documentText: completedDraft});
    setTitle(docTitle);
    setDocumentText(completedDraft);
    setSaved(false);
    setNotice('Professional draft created. ' + (checks.length ? 'Quality review required: ' + checks.join('; ') + '.' : 'Initial completeness checks passed. Verify source records before approval.'));
    setTimeout(() => document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }

  async function copyAiPrompt() {
    if (!aiPromptText.trim()) { setNotice('Build a document first to prepare the ChatGPT prompt.'); return; }
    try {
      await navigator.clipboard.writeText(aiPromptText);
      setNotice('ChatGPT prompt copied. Open ChatGPT, paste it and generate the full document.');
    } catch {
      setNotice('Copy was blocked by this browser. Select and copy the prompt text manually.');
    }
  }

  function applyAiResponse() {
    if (!aiResponseText.trim()) { setNotice('Paste the completed ChatGPT response first.'); return; }
    setDocumentText(aiResponseText.trim());
    setSaved(false);
    setNotice('ChatGPT response added to the document editor. Review it before exporting.');
    document.getElementById('workspace')?.scrollIntoView({behavior:'smooth',block:'start'});
  }

  function saveDraft() {
    if (!documentText.trim()) return;
    const item = { title: title || 'Untitled document', kind: documentSubtype, content: documentText, savedAt: new Date().toISOString() };
    try {
      const existing = JSON.parse(localStorage.getItem('documind-drafts') || '[]');
      const next = [item, ...existing.filter(d => d.title !== item.title)].slice(0, 20);
      localStorage.setItem('documind-drafts', JSON.stringify(next));
      setSavedDrafts(next);
      setSaved(true);
      setNotice('Draft saved on this device.');
    } catch {
      setNotice('Could not save this draft in this browser. Please download a copy instead.');
    }
  }

  function downloadDraft() {
    if (!documentText.trim()) return;
    const blob = new Blob([documentText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (title || 'documind-document').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-') + '.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice('Your document text file has been prepared for download.');
  }

  function safeFileName() {
    const clean = (documentSubtype || kind || title || 'Document').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '_');
    const span = (period || '').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '_');
    return 'NPYDF_' + clean + (span ? '_' + span : '');
  }

  async function exportPdf() {
    if (!documentText.trim()) return;
    const exportText = documentText.replace(/[*_`#]/g, '').replace(/^\s*[-•]\s+/gm, '');
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const margin = 22;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const contentWidth = pageWidth - margin * 2;
    const footerY = pageHeight - 16;
    const bottomLimit = footerY - 7;
    let y = 20;
    const headingNames = new Set([...Object.values(sectionMap).flat(), ...Object.values(subtypeSections).flat()].map(item => item.toLowerCase()));
    const drawRunningHeader = () => {
      pdf.setFillColor(10, 92, 46);
      pdf.rect(0, 0, pageWidth, 3, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(10, 92, 46);
      pdf.text('NPYDF | NYDC 0008509 | CHIPATA, EASTERN PROVINCE, ZAMBIA', margin, 13);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(125, 130, 148);
      pdf.text((documentSubtype || kind || 'DOCUMENT').toUpperCase(), pageWidth - margin, 13, { align: 'right' });
      pdf.setDrawColor(226, 228, 237);
      pdf.setLineWidth(0.25);
      pdf.line(margin, 17, pageWidth - margin, 17);
    };
    const addPage = () => {
      pdf.addPage();
      y = 27;
      drawRunningHeader();
    };
    const drawFooter = () => {
      const total = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= total; i += 1) {
        pdf.setPage(i);
        pdf.setDrawColor(226, 228, 237);
        pdf.setLineWidth(0.25);
        pdf.line(margin, footerY, pageWidth - margin, footerY);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(125, 130, 148);
        pdf.text('NPYDF | Building a Pride of Empowered Youths, One Youth at a Time.', margin, pageHeight - 9);
        pdf.text('Page ' + i + ' of ' + total, pageWidth - margin, pageHeight - 9, { align: 'right' });
      }
    };

    drawRunningHeader();
    y = 43;
    pdf.setFillColor(248, 251, 248);
    pdf.roundedRect(margin, y - 8, contentWidth, 42, 2, 2, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(10, 92, 46);
    pdf.text((kind || 'DOCUMENT').toUpperCase(), margin + 7, y + 1);
    pdf.setFontSize(20);
    pdf.setTextColor(10, 92, 46);
    const titleLines = pdf.splitTextToSize(title || 'Untitled document', contentWidth - 14);
    let titleY = y + 12;
    titleLines.forEach(line => {
      if (titleY > bottomLimit) { addPage(); titleY = y + 5; }
      pdf.text(line, margin + 7, titleY);
      titleY += 8;
    });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(110, 116, 133);
    pdf.text('Generated ' + new Date().toLocaleDateString(), margin + 7, y + 27);
    y = Math.max(y + 45, titleY + 8);

    const exportLines = exportText.split(/\r?\n/);
    for (let lineIndex = 0; lineIndex < exportLines.length; lineIndex += 1) {
      const line = exportLines[lineIndex].trim();
      if (!line) { y += 3; continue; }
      if (line.startsWith('AUTO TABLE - ')) {
        const tableTitle = line.replace('AUTO TABLE - ', '');
        const tableRows = [];
        let cursor = lineIndex + 1;
        while (cursor < exportLines.length && exportLines[cursor].includes('|')) {
          tableRows.push(exportLines[cursor].split('|').map(cell => cell.trim()));
          cursor += 1;
        }
        if (tableRows.length) {
          if (y + 12 > bottomLimit) addPage();
          pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(10, 92, 46);
          pdf.text(tableTitle, margin, y + 2); y += 7;
          const cols = Math.max(...tableRows.map(row => row.length));
          const colWidth = contentWidth / cols;
          tableRows.forEach((row, rowIndex) => {
            const cells = Array.from({length: cols}, (_, col) => pdf.splitTextToSize(row[col] || 'To Be Confirmed', colWidth - 4));
            const rowHeight = Math.max(9, ...cells.map(cell => cell.length * 3.4 + 4));
            if (y + rowHeight > bottomLimit) addPage();
            if (rowIndex === 0) pdf.setFillColor(11, 61, 46);
            else if (rowIndex % 2 === 0) pdf.setFillColor(244, 247, 245);
            else pdf.setFillColor(255, 255, 255);
            pdf.setDrawColor(184, 200, 190); pdf.setLineWidth(0.2);
            pdf.rect(margin, y, contentWidth, rowHeight, 'FD');
            for (let col = 0; col < cols; col += 1) {
              if (col > 0) pdf.line(margin + col * colWidth, y, margin + col * colWidth, y + rowHeight);
              pdf.setFont('helvetica', rowIndex === 0 ? 'bold' : 'normal');
              pdf.setFontSize(7.5);
              pdf.setTextColor(rowIndex === 0 ? 255 : 74, rowIndex === 0 ? 255 : 74, rowIndex === 0 ? 255 : 74);
              pdf.text(cells[col], margin + col * colWidth + 2, y + 4 + (rowIndex === 0 ? 0 : 0));
            }
            y += rowHeight;
          });
          y += 5;
          lineIndex = cursor - 1;
          continue;
        }
      }
      const upperHeading = line.length < 90 && /^[A-Z0-9][A-Z0-9 &(),.'’:/-]*$/.test(line) && /[A-Z]/.test(line);
      const titleCaseHeading = line.length < 75 && headingNames.has(line.toLowerCase());
      const isHeading = upperHeading || titleCaseHeading;
      const isBullet = /^([•*-]|\d+[.)])\s+/.test(line);
      const bodyText = isBullet ? line.replace(/^([•*-]|\d+[.)])\s+/, '') : line;
      const lineHeight = isHeading ? 6.4 : 5.2;
      const textWidth = isBullet ? contentWidth - 7 : contentWidth;
      pdf.setFont('helvetica', isHeading ? 'bold' : 'normal');
      pdf.setFontSize(isHeading ? 16 : 9.2);
      const wrapped = pdf.splitTextToSize(bodyText, textWidth);
      if (isHeading) {
        if (y + lineHeight * wrapped.length + 8 > bottomLimit) addPage();
        y += 3; pdf.setFillColor(197, 150, 26); pdf.roundedRect(margin, y - 4.2, 2, 6, 0.7, 0.7, 'F');
        pdf.setTextColor(10, 92, 46);
        wrapped.forEach((part, index) => pdf.text(part, margin + 5, y + index * lineHeight));
        y += wrapped.length * lineHeight + 3; continue;
      }
      pdf.setTextColor(48, 55, 50);
      wrapped.forEach((part, index) => {
        if (y + lineHeight > bottomLimit) addPage();
        if (index === 0 && isBullet) { pdf.setFillColor(10, 92, 46); pdf.circle(margin + 1.2, y - 1.2, 0.65, 'F'); }
        pdf.text(part, margin + (isBullet ? 5 : 0), y); y += lineHeight;
      });
      y += 4;
    }


    const drawSimpleBarChart = (chartTitle, raw, unitLabel) => {
      const items = String(raw || '').split(/\r?\n/).map(line => line.trim()).filter(line => line.includes('|')).map(line => {
        const cells = line.split('|').map(x => x.trim());
        if (cells.length < 2 || /^(item|category|indicator|target|budget)/i.test(cells[0])) return null;
        const amountText = cells.slice(1).join(' ');
        const match = amountText.match(/(?:K|ZMW|USD)?\s*([0-9][0-9,]*(?:\.[0-9]+)?)/i);
        if (!match) return null;
        return {label: cells[0], value: Number(match[1].replace(/,/g,''))};
      }).filter(item => item && Number.isFinite(item.value) && item.value > 0).slice(0,10);
      if (!items.length) return;
      if (y + 28 + items.length * 12 > bottomLimit) addPage();
      y += 5;
      pdf.setFont('helvetica','bold'); pdf.setFontSize(11); pdf.setTextColor(10,92,46);
      pdf.text(chartTitle, margin, y); y += 8;
      const maxValue = Math.max(...items.map(item=>item.value));
      const labelWidth = 43, valueWidth = 24, barMax = contentWidth-labelWidth-valueWidth-5;
      items.forEach(item => {
        if (y + 9 > bottomLimit) addPage();
        pdf.setFont('helvetica','normal'); pdf.setFontSize(7.5); pdf.setTextColor(74,74,74);
        pdf.text(pdf.splitTextToSize(item.label,labelWidth-2)[0] || '', margin, y+3);
        pdf.setFillColor(235,241,237); pdf.rect(margin+labelWidth,y,barMax,4,'F');
        pdf.setFillColor(10,92,46); pdf.rect(margin+labelWidth,y,Math.max(1,barMax*item.value/maxValue),4,'F');
        pdf.setTextColor(74,74,74); pdf.text(unitLabel + item.value.toLocaleString(), margin+labelWidth+barMax+3, y+3);
        y += 10;
      });
      y += 7;
    };
    drawSimpleBarChart('BUDGET ALLOCATION - BAR CHART', budgetFigures, 'K');
    drawSimpleBarChart('TARGET INDICATORS - BAR CHART', targets, '');
    pdf.setFont('helvetica','italic'); pdf.setFontSize(7.5); pdf.setTextColor(110,116,133);
    pdf.text('Source: Budget Detail and Targets and Counting Methods tables supplied in this document.', margin, Math.min(y+1,bottomLimit));

    const timelineRows = String(timelines || '').split(/\r?\n/).map(line => line.trim()).filter(line => line.includes('|')).map(line => {
      const cells = line.split('|').map(cell => cell.trim());
      const dates = cells.slice(1).flatMap(cell => (cell.match(/20\d{2}-\d{2}-\d{2}/g) || []).map(value => new Date(value))).filter(date => !Number.isNaN(date.getTime()));
      return dates.length >= 2 ? {label: cells[0], start: dates[0], end: dates[1]} : null;
    }).filter(Boolean).slice(0,10);
    if (timelineRows.length) {
      const minDate = Math.min(...timelineRows.map(row => row.start.getTime()));
      const maxDate = Math.max(...timelineRows.map(row => row.end.getTime()));
      const span = Math.max(1, maxDate - minDate);
      if (y + 25 + timelineRows.length * 12 > bottomLimit) addPage();
      y += 5; pdf.setFont('helvetica','bold'); pdf.setFontSize(11); pdf.setTextColor(10,92,46);
      pdf.text('MASTER IMPLEMENTATION GANTT CHART', margin, y); y += 8;
      const labelWidth = 48, chartWidth = contentWidth - labelWidth;
      timelineRows.forEach(row => {
        if (y + 10 > bottomLimit) addPage();
        pdf.setFont('helvetica','normal'); pdf.setFontSize(7.2); pdf.setTextColor(74,74,74);
        pdf.text(pdf.splitTextToSize(row.label,labelWidth-3)[0] || '', margin, y+3);
        pdf.setFillColor(235,241,237); pdf.rect(margin+labelWidth,y,chartWidth,4,'F');
        const left = (row.start.getTime()-minDate)/span*chartWidth;
        const width = Math.max(1.5,(row.end.getTime()-row.start.getTime())/span*chartWidth);
        pdf.setFillColor(10,92,46); pdf.rect(margin+labelWidth+left,y,width,4,'F');
        pdf.setFontSize(6.5); pdf.setTextColor(110,116,133);
        pdf.text(row.start.toISOString().slice(0,10)+' to '+row.end.toISOString().slice(0,10),margin+labelWidth,y+9);
        y += 12;
      });
      y += 6;
    } else {
      pdf.setFont('helvetica','italic'); pdf.setFontSize(8); pdf.setTextColor(110,116,133);
      if (y + 12 > bottomLimit) addPage();
      pdf.text('Gantt chart: To Be Confirmed. Provide start and end dates for each activity in the timeline input.', margin, y+2);
      y += 8;
    }
    drawFooter();
    try {
      const mainBytes=pdf.output('arraybuffer'), finalPdf=await PDFDocument.create();
      const font=await finalPdf.embedFont(StandardFonts.Helvetica), bold=await finalPdf.embedFont(StandardFonts.HelveticaBold);
      const size=[595.28,841.89], cover=finalPdf.addPage(size);
      const green=rgb(.039,.361,.18), gold=rgb(.961,.773,.094), muted=rgb(.38,.41,.39);
      cover.drawRectangle({x:0,y:0,width:size[0],height:size[1],color:rgb(1,1,1)});
      cover.drawRectangle({x:32,y:78,width:size[0]-64,height:size[1]-156,color:green,borderColor:gold,borderWidth:2});
      if(coverLogo){
        const logoBytes=await coverLogo.arrayBuffer();
        const logoImage=coverLogo.type==='image/png'?await finalPdf.embedPng(logoBytes):await finalPdf.embedJpg(logoBytes);
        const logoScale=Math.min(78/logoImage.width,58/logoImage.height);
        cover.drawImage(logoImage,{x:58,y:690,width:logoImage.width*logoScale,height:logoImage.height*logoScale});
      } else {
        cover.drawText('N',{x:270,y:700,size:44,font:bold,color:rgb(1,1,1)});
      }
      cover.drawText('NATIONAL PRIDE FOR YOUTH DEVELOPMENT FOUNDATION',{x:58,y:630,size:20,font:bold,color:rgb(1,1,1)});
      cover.drawText((documentSubtype||kind||'DOCUMENT').toUpperCase(),{x:58,y:565,size:13,font,color:rgb(1,1,1)});
      const words=(title||'Untitled document').split(/\\s+/);let lines=[],line='';
      for(const word of words){const test=line?line+' '+word:word;if(bold.widthOfTextAtSize(test,29)>455&&line){lines.push(line);line=word;}else line=test;}
      if(line)lines.push(line);let ty=510;lines.slice(0,4).forEach(t=>{cover.drawText(t,{x:58,y:ty,size:29,font:bold,color:rgb(1,1,1)});ty-=39;});
      cover.drawText(period||'Period not specified',{x:58,y:ty-10,size:25,font:bold,color:rgb(1,1,1)});
      cover.drawText('Building a Pride of Empowered Youths, One Youth at a Time.',{x:58,y:ty-53,size:11,font,color:rgb(1,1,1)});
      cover.drawText('CHIPATA, EASTERN PROVINCE, ZAMBIA',{x:58,y:ty-82,size:9,font:bold,color:rgb(1,1,1)});
      cover.drawLine({start:{x:58,y:ty-110},end:{x:537,y:ty-110},thickness:1,color:gold});
      [['PREPARED BY',preparedBy||'To Be Confirmed'],['ORGANISATION',organisation||'NPYDF'],['HEAD OFFICE','Plot No. 5683/5 Off Kalindawalo Road, Kalongwezi Extension, Chipata']].forEach(([label,value],i)=>{const yy=ty-145-i*28;cover.drawText(label,{x:58,y:yy,size:8,font:bold,color:gold});cover.drawText(String(value).slice(0,90),{x:180,y:yy,size:9,font,color:rgb(1,1,1)});});
      cover.drawText('NYDC Registration No. NYDC 0008509',{x:58,y:112,size:8,font,color:rgb(1,1,1)});
      const tocEntries = exportText.split(/\r?\n/).map(line=>line.trim()).filter(line=>line.length>2&&line.length<85&&line===line.toUpperCase()&&/[A-Z]/.test(line)&&!['NATIONAL PRIDE FOR YOUTH DEVELOPMENT FOUNDATION (NPYDF)','FINAL REVIEW AND APPROVAL'].includes(line));
      if(exportText.length>3500&&tocEntries.length>3){
        const toc=finalPdf.addPage(size);
        toc.drawRectangle({x:0,y:size[1]-15,width:size[0],height:15,color:navy});
        toc.drawText('TABLE OF CONTENTS',{x:58,y:770,size:20,font:bold,color:navy});
        let yy=730;
        tocEntries.slice(0,32).forEach((entry,i)=>{if(yy<55)return;toc.drawText(String(i+1).padStart(2,'0')+'.',{x:62,y:yy,size:9,font:bold,color:navy});toc.drawText(entry.slice(0,75),{x:88,y:yy,size:9,font,color:navy});yy-=21;});
      }
      if(attachments.length){const reg=finalPdf.addPage(size);reg.drawRectangle({x:0,y:size[1]-15,width:size[0],height:15,color:navy});reg.drawText('ATTACHMENT REGISTER',{x:58,y:770,size:18,font:bold,color:navy});reg.drawText('Supporting files supplied with this document',{x:58,y:748,size:9,font,color:muted});
        attachments.forEach((file,i)=>{const ext=file.name.split('.').pop().toLowerCase(),yy=700-i*48;reg.drawText((i+1)+'. '+file.name.slice(0,75),{x:65,y:yy,size:10,font:bold,color:navy});const desc=ext==='pdf'?'PDF pages appended':(['png','jpg','jpeg'].includes(ext)?'Image page appended':'Original Word file retained separately');reg.drawText(desc,{x:78,y:yy-16,size:8,font,color:muted});});
        reg.drawText('Word files remain in their original format and are not converted into PDF pages.',{x:58,y:45,size:8,font,color:muted});}
      const mainDoc=await PDFDocument.load(mainBytes);(await finalPdf.copyPages(mainDoc,mainDoc.getPageIndices())).forEach(pg=>finalPdf.addPage(pg));
      for(const file of attachments){const name=file.name.toLowerCase(),bytes=await file.arrayBuffer();
        if(name.endsWith('.pdf')){const ap=await PDFDocument.load(bytes);(await finalPdf.copyPages(ap,ap.getPageIndices())).forEach(pg=>finalPdf.addPage(pg));}
        else if(/\.(png|jpg|jpeg)$/.test(name)){const img=name.endsWith('.png')?await finalPdf.embedPng(bytes):await finalPdf.embedJpg(bytes),pg=finalPdf.addPage(size);const scale=Math.min((size[0]-80)/img.width,(size[1]-100)/img.height),w=img.width*scale,h=img.height*scale;pg.drawText(file.name.slice(0,90),{x:40,y:size[1]-38,size:9,font,color:navy});pg.drawImage(img,{x:(size[0]-w)/2,y:(size[1]-h)/2,width:w,height:h});}}
      const blob=new Blob([await finalPdf.save()],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=safeFileName()+'.pdf';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
      setNotice('PDF created with a professional cover, attachment register, and appended PDF/image files. Word files remain downloadable in their original format.');
    }catch(error){console.error(error);setNotice('PDF export could not process an attachment. Check that PDF files are not password-protected and try again.');}
  }

  async function exportWord() {
    if (!documentText.trim()) return;
    try {
      const exportText = documentText.replace(/[*_`#]/g, '').replace(/^\s*[-•]\s+/gm, '');
      const lines = exportText.split(/\r?\n/);
      const headingNames = new Set([...Object.values(sectionMap).flat(), ...Object.values(subtypeSections).flat()].map(x => x.toUpperCase()));
      const bodyParagraphs = [];
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const value = lines[lineIndex].trim();
        if (value.startsWith('AUTO TABLE - ')) {
          const tableTitle = value.replace('AUTO TABLE - ', '');
          const tableLines = [];
          let cursor = lineIndex + 1;
          while (cursor < lines.length && lines[cursor].includes('|')) {
            tableLines.push(lines[cursor].split('|').map(cell => cell.trim()));
            cursor += 1;
          }
          if (tableLines.length) {
            bodyParagraphs.push(new Paragraph({
              children: [new TextRun({text: tableTitle, bold: true, font: 'Arial', size: 23, color: '0A5C2E'})],
              spacing: {before: 220, after: 100},
              border: {bottom: {color: 'C5961A', space: 4, value: 'single', size: 8}}
            }));
            const columnCount = Math.max(...tableLines.map(row => row.length));
            const rows = tableLines.map((row, rowIndex) => new TableRow({
              tableHeader: rowIndex === 0,
              children: Array.from({length: columnCount}, (_, colIndex) => new TableCell({
                width: {size: 100 / columnCount, type: WidthType.PERCENTAGE},
                shading: rowIndex === 0 ? {fill: '0B3D2E', type: ShadingType.CLEAR} : undefined,
                margins: {top: 90, bottom: 90, left: 100, right: 100},
                children: [new Paragraph({
                  children: [new TextRun({
                    text: row[colIndex] || 'To Be Confirmed',
                    font: 'Arial',
                    size: 18,
                    bold: rowIndex === 0,
                    color: rowIndex === 0 ? 'FFFFFF' : '4A4A4A'
                  })],
                  alignment: AlignmentType.LEFT,
                  spacing: {after: 0}
                })]
              }))
            }));
            bodyParagraphs.push(new Table({
              width: {size: 100, type: WidthType.PERCENTAGE},
              columnWidths: Array(columnCount).fill(Math.floor(9000 / columnCount)),
              rows,
              borders: {
                top: {style: BorderStyle.SINGLE, size: 4, color: 'B8C8BE'},
                bottom: {style: BorderStyle.SINGLE, size: 4, color: 'B8C8BE'},
                left: {style: BorderStyle.SINGLE, size: 4, color: 'B8C8BE'},
                right: {style: BorderStyle.SINGLE, size: 4, color: 'B8C8BE'},
                insideHorizontal: {style: BorderStyle.SINGLE, size: 3, color: 'D8E1DB'},
                insideVertical: {style: BorderStyle.SINGLE, size: 3, color: 'D8E1DB'}
              }
            }));
            lineIndex = cursor - 1;
            continue;
          }
        }
        const isHeading = value.length > 0 && value.length < 90 &&
          (/^[A-Z0-9][A-Z0-9 &(),.'’:/-]*$/.test(value) && /[A-Z]/.test(value) || headingNames.has(value.toUpperCase()));
        const isBullet = /^[-•]\\s+/.test(value);
        bodyParagraphs.push(new Paragraph({
          children: [new TextRun({text: isBullet ? value.replace(/^[-•]\\s+/, '') : (value || ' '), bold: isHeading, font: 'Arial', size: isHeading ? 32 : 18, color: isHeading ? '0A5C2E' : '333333'})],
          heading: isHeading ? HeadingLevel.HEADING_1 : undefined,
          bullet: isBullet ? {indent: 360} : undefined,
          alignment: AlignmentType.LEFT,
          spacing: {before: isHeading ? 260 : 0, after: isHeading ? 120 : 110, line: 276},
          keepNext: isHeading,
          border: isHeading ? {bottom: {color: 'C5961A', space: 4, value: 'single', size: 8}} : undefined
        }));
      }
      const header = new Header({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'NPYDF  |  NYDC 0008509  |  CHIPATA, EASTERN PROVINCE, ZAMBIA', font: 'Arial', size: 16, bold: true, color: '0A5C2E' })],
        border: { bottom: { color: 'F5C518', space: 5, value: 'single', size: 8 } }
      })] });
      const footer = new Footer({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: 'National Pride for Youth Development Foundation  |  Building a Pride of Empowered Youths, One Youth at a Time.  |  Page ', font: 'Arial', size: 15, color: '666666' }),
          new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 15, color: '666666' })
        ]
      })] });
      const cover = [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300, after: 120 }, shading: { fill: '0A5C2E', type: ShadingType.CLEAR }, border: { top: { color: 'F5C518', space: 8, value: 'single', size: 18 }, bottom: { color: 'F5C518', space: 8, value: 'single', size: 18 }, left: { color: 'F5C518', space: 8, value: 'single', size: 18 }, right: { color: 'F5C518', space: 8, value: 'single', size: 18 } }, children: [new TextRun({ text: 'NATIONAL PRIDE FOR YOUTH DEVELOPMENT FOUNDATION', bold: true, font: 'Arial', size: 50, color: 'FFFFFF' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, shading: { fill: '0A5C2E', type: ShadingType.CLEAR }, spacing: { after: 90 }, children: [new TextRun({ text: (title || documentSubtype).toUpperCase(), bold: true, font: 'Arial', size: 50, color: 'FFFFFF' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, shading: { fill: '0A5C2E', type: ShadingType.CLEAR }, spacing: { after: 90 }, children: [new TextRun({ text: (period || 'Period not specified'), bold: true, font: 'Arial', size: 50, color: 'FFFFFF' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, shading: { fill: '0A5C2E', type: ShadingType.CLEAR }, spacing: { after: 90 }, children: [new TextRun({ text: 'Building a Pride of Empowered Youths, One Youth at a Time.', italics: true, font: 'Arial', size: 22, color: 'FFFFFF' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, shading: { fill: '0A5C2E', type: ShadingType.CLEAR }, spacing: { after: 350 }, children: [new TextRun({ text: 'CHIPATA, EASTERN PROVINCE, ZAMBIA', bold: true, font: 'Arial', size: 18, color: 'FFFFFF' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 250, after: 160 }, children: [new TextRun({ text: 'Prepared by: ' + (preparedBy || 'To Be Confirmed'), font: 'Arial', size: 18, color: '333333' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Head Office: Plot No. 5683/5 Off Kalindawalo Road, Kalongwezi Extension, Chipata, Eastern Province, Zambia', font: 'Arial', size: 18, color: '555555' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Operational Base: Chinjala Central, Kasenengwa, Chipata', font: 'Arial', size: 18, color: '555555' })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 150 }, children: [new TextRun({ text: 'Registered Youth Organisation  |  NYDC Registration No. NYDC 0008509  |  Registered 22 June 2026', font: 'Arial', size: 18, color: '555555' })] }),
        new Paragraph({ children: [new PageBreak()] })
      ];
      const tocEntries = exportText.split(/\r?\n/).map(line=>line.trim()).filter(line=>line.length>2&&line.length<85&&line===line.toUpperCase()&&/[A-Z]/.test(line)&&!['NATIONAL PRIDE FOR YOUTH DEVELOPMENT FOUNDATION (NPYDF)','FINAL REVIEW AND APPROVAL'].includes(line));
      const contentsPage = exportText.length>3500&&tocEntries.length>3 ? [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 260 }, children: [new TextRun({ text: 'TABLE OF CONTENTS', bold: true, font: 'Arial', size: 30, color: '0A5C2E' })] }),
        ...tocEntries.slice(0,32).map((entry,i)=>new Paragraph({ children:[new TextRun({text:String(i+1).padStart(2,'0')+'.  '+entry,font:'Calibri',size:21,color:'0A5C2E'})], spacing:{after:110} })),
        new Paragraph({ children: [new PageBreak()] })
      ] : [];
      const doc = new Document({
        creator: 'National Pride for Youth Development Foundation',
        title: title || documentSubtype,
        description: 'NPYDF professional document',
        styles: {
          default: {
            document: { run: { font: 'Arial', size: 18, color: '333333' }, paragraph: { alignment: AlignmentType.LEFT, spacing: { line: 276, after: 120 } } },
            heading1: { run: { font: 'Arial', size: 32, bold: true, color: '0A5C2E' }, paragraph: { spacing: { before: 260, after: 120 }, outlineLevel: 0 } }
          }
        },
        sections: [{
          properties: { page: { margin: { top: 1200, right: 1200, bottom: 1200, left: 1200 } } },
          headers: { default: header },
          footers: { default: footer },
          children: [...cover, ...contentsPage, ...bodyParagraphs]
        }]
      });
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = safeFileName() + '.docx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setNotice('NPYDF Word document downloaded with a cover page, Arial / Helvetica styling, running header, footer and page numbering.');
    } catch (error) {
      console.error(error);
      setNotice('Word export failed in this browser. Please try again.');
    }
  }

  function openSavedDraft(item) {
    try {
      const existing = JSON.parse(localStorage.getItem('documind-drafts') || '[]');
      if (!existing.length) { setNotice('No saved drafts were found on this device yet.'); return; }
      const latest = item || existing[0];
      setTitle(latest.title);
      setDocumentSubtype(latest.kind || 'Annual Report');
      setKind(Object.entries(documentOptions).find(([,items])=>items.includes(latest.kind))?.[0]||'Reporting');
      setDocumentText(latest.content);
      setSaved(true);
      setNotice('Your most recently saved draft is open.');
      document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
    } catch {
      setNotice('Saved drafts could not be opened in this browser.');
    }
  }


  function deleteSavedDraft(savedAt) {
    const next = savedDrafts.filter(item => item.savedAt !== savedAt);
    localStorage.setItem('documind-drafts', JSON.stringify(next));
    setSavedDrafts(next);
    setNotice('Saved draft deleted from this device.');
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="DOCUMIND AI home"><span className="brand-mark"><FileText size={25}/></span><span><b>DOCUMIND <em>AI</em></b><small>INTELLIGENT DOCUMENT STUDIO</small></span></a>
      <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
      <nav className={mobileOpen ? 'nav open' : 'nav'}>
        <a href="#home" onClick={() => setMobileOpen(false)}>Home</a><a href="#features" onClick={() => setMobileOpen(false)}>Features</a><a href="#templates" onClick={() => setMobileOpen(false)}>Templates</a><a href="#workspace" onClick={() => setMobileOpen(false)}>Editor</a><a href="#library" onClick={() => setMobileOpen(false)}>My drafts</a>
        <button className="login-link nav-button" onClick={() => {setMobileOpen(false);setNotice('User accounts will be added in a later step.');}}>Log in</button>
        <a className="signup" href="#create" onClick={() => setMobileOpen(false)}>Create a document <ArrowRight size={16}/></a>
      </nav>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-glow"></div>
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse"></span> YOUR DOCUMENT WORKSPACE</div>
          <h1>Every document<br/>begins with <span>an idea.</span></h1>
          <p className="hero-lead">Create a structured document, edit it in your workspace and keep your drafts together with DOCUMIND AI.</p>
          <div className="hero-actions"><a className="primary-btn" href="#create"><Sparkles size={18}/> Create a document</a><a className="text-btn" href="#templates">Explore templates <ArrowRight size={16}/></a></div>
          <div className="trust-line"><ShieldCheck size={16}/> Your workspace. Your documents. Your control.</div>
        </div>
        <div className="hero-art" aria-label="Document workspace illustration">
          <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
          <div className="doc-sheet"><div className="doc-top"><span></span><span></span><span></span></div><div className="doc-symbol"><FileCheck2 size={34}/></div><div className="doc-line wide"></div><div className="doc-line"></div><div className="doc-line short"></div><div className="doc-highlight"><Sparkles size={15}/> Document workspace</div><div className="doc-line wide"></div><div className="doc-line"></div></div>
          <div className="float-chip chip-one"><FileCheck2 size={17}/> Edit in app</div><div className="float-chip chip-two"><Download size={17}/> Download drafts</div>
        </div>
      </section>

      <section className="create-section section-wrap" id="create">
        <div className="section-heading"><div className="eyebrow purple">START CREATING</div><h2>What would you like to make?</h2><p>Choose a document type, complete the relevant details and provide the source content. NPYDF styling is applied automatically.</p></div>
        <form className="prompt-card" onSubmit={startDraft}>
          <div className="prompt-head"><span className="sparkle-box"><Sparkles size={19}/></span><div><b>New document</b><small>Generate a complete professional working draft</small></div><span className="draft-tag">NEW DRAFT</span></div>
          <label htmlFor="document-type">Document type</label>
          <div className="select-wrap"><select id="document-type" value={documentSubtype} onChange={e=>{const selected=e.target.value;setDocumentSubtype(selected);setKind(Object.entries(documentOptions).find(([,items])=>items.includes(selected))?.[0]||'Reporting');}}>{Object.entries(documentOptions).flatMap(([group,items])=>[<optgroup key={group} label={group}>{items.map(item=><option key={item} value={item}>{item}</option>)}</optgroup>])}</select><ChevronDown size={17}/></div>
          <div className="universal-fields">
            <div><label htmlFor="period">Period covered</label><input id="period" value={period} onChange={e=>setPeriod(e.target.value)} placeholder="e.g. January–December 2027"/></div>
            <div><label htmlFor="prepared-by-input">Prepared by</label><input id="prepared-by-input" value={preparedBy} onChange={e=>setPreparedBy(e.target.value)} placeholder="Francis Banda, Executive Director"/></div>
            <div><label htmlFor="reviewed-by">Reviewed by</label><input id="reviewed-by" value={reviewedBy} onChange={e=>setReviewedBy(e.target.value)}/></div>
            <div><label htmlFor="approved-by">Approved by</label><input id="approved-by" value={approvedBy} onChange={e=>setApprovedBy(e.target.value)}/></div>
            <div className="wide-field"><label htmlFor="purpose">Purpose and intended readers</label><textarea id="purpose" rows="2" value={purpose} onChange={e=>setPurpose(e.target.value)} placeholder="What is this document for and who will read it?"/></div>
            <div className="wide-field"><label htmlFor="tables-needed">Tables required</label><textarea id="tables-needed" rows="2" value={tablesNeeded} onChange={e=>setTablesNeeded(e.target.value)} placeholder="List table headings and rows."/></div>
            <div className="wide-field"><label htmlFor="budget-figures">Budget figures and calculations</label><textarea id="budget-figures" rows="2" value={budgetFigures} onChange={e=>setBudgetFigures(e.target.value)} placeholder="Enter each amount, quantity, rate and total."/></div>
            <div className="wide-field"><label htmlFor="targets">Targets and counting methods</label><textarea id="targets" rows="2" value={targets} onChange={e=>setTargets(e.target.value)} placeholder="State each target and how it will be counted."/></div>
            <div className="wide-field"><label htmlFor="timelines">Dates, timelines and responsible persons</label><textarea id="timelines" rows="2" value={timelines} onChange={e=>setTimelines(e.target.value)} placeholder="Activity, date, target and owner."/></div>
            <div className="wide-field"><label htmlFor="signatories">Additional signatures required (optional)</label><textarea id="signatories" rows="2" value={signatories} onChange={e=>setSignatories(e.target.value)} placeholder="Add any other signatories or special signature instructions."/></div>
            <div className="wide-field"><label htmlFor="annexes">Annexes and attachments</label><textarea id="annexes" rows="2" value={annexes} onChange={e=>setAnnexes(e.target.value)} placeholder="List supporting documents to attach."/></div>
          </div>
          <label htmlFor="prompt">Main content and facts (plain sentences)</label>
          <textarea id="prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Enter the facts, headings, activities, decisions, evidence and other content to include. Use plain sentences; the NPYDF format is applied automatically..." rows="5"/>
          <div className="prompt-bottom"><span>{prompt.length} characters</span><button className="primary-btn" type="submit"><Sparkles size={17}/> Build document <ArrowRight size={16}/></button></div>
          {notice && <p className="notice" role="status">{notice}</p>}
        </form>
        {aiPromptText && <div className="ai-workflow">
          <div className="workflow-title"><b>ChatGPT Free document enhancement</b><small>Use the free ChatGPT website without an API key or paid integration. Copy the prepared prompt, generate the full document in ChatGPT, then paste the result back here.</small></div>
          <textarea className="generated-prompt" rows="6" readOnly value={aiPromptText} aria-label="Prepared ChatGPT prompt"/>
          <div className="workflow-actions">
            <button type="button" className="primary-btn" onClick={copyAiPrompt}>Copy ChatGPT prompt</button>
            <a className="chatgpt-btn" href="https://chatgpt.com/" target="_blank" rel="noreferrer">Open ChatGPT <ArrowRight size={15}/></a>
          </div>
          <label htmlFor="chatgpt-response">Paste the completed ChatGPT document here</label>
          <textarea id="chatgpt-response" rows="7" value={aiResponseText} onChange={e=>setAiResponseText(e.target.value)} placeholder="Paste the full response from ChatGPT. Then select Use ChatGPT response."/>
          <div className="workflow-actions"><button type="button" className="primary-btn" onClick={applyAiResponse}>Use ChatGPT response in editor</button></div>
        </div>}
        <p className="helper-note">ChatGPT Free is connected through a copy-and-paste workflow. No API key, subscription or payment details are required. Review all facts and calculations before approval.</p>
      </section>

      {documentText && <section className="workspace-section section-wrap" id="workspace">
        <div className="section-heading left"><div className="eyebrow purple">YOUR WORKSPACE</div><h2>Edit your document.</h2><p>Make changes below, save a draft on this device or download your text.</p></div>
        <div className="editor-card">
          <label htmlFor="doc-title">Document title</label>
          <input id="doc-title" className="title-input" value={title} onChange={e=>{setTitle(e.target.value);setSaved(false);}} placeholder="Enter document title"/>
          <div className="editor-toolbar"><span><FileText size={16}/> {kind}</span><span className="editor-status">{saved ? 'Saved on this device' : 'Unsaved changes'}</span></div>
          <div className="cover-logo-panel">
            <div><b>Cover logo</b><small>Upload your organisation logo (PNG or JPG) to display it on the PDF cover.</small></div>
            <label className="attachment-picker" htmlFor="cover-logo-upload"><FilePlus2 size={16}/> {coverLogo?'Change logo':'Upload cover logo'}</label>
            <input id="cover-logo-upload" className="attachment-input" type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" onChange={e=>{const file=e.target.files?.[0];if(file)setCoverLogo(file);e.target.value='';}}/>
            {coverLogo && <div className="cover-logo-selected"><img src={URL.createObjectURL(coverLogo)} alt="Selected cover logo"/><span>{coverLogo.name}</span><button type="button" onClick={()=>setCoverLogo(null)}>Remove</button></div>}
          </div>
          <div className="cover-details">
            <div><label htmlFor="prepared-by">Prepared by (cover page)</label><input id="prepared-by" value={preparedBy} onChange={e=>setPreparedBy(e.target.value)} placeholder="Name and position"/></div>
            <div><label htmlFor="organisation-name">Organisation (cover page)</label><input id="organisation-name" value={organisation} onChange={e=>setOrganisation(e.target.value)} placeholder="Organisation or institution"/></div>
          </div>
          <div className="attachment-panel">
            <div className="attachment-heading"><span><Paperclip size={17}/> Supporting attachments</span><small>PDF, Word and image files</small></div>
            <label className="attachment-picker" htmlFor="attachment-upload"><FilePlus2 size={17}/> Add attachment files</label>
            <input id="attachment-upload" className="attachment-input" type="file" multiple accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={e=>{const incoming=Array.from(e.target.files||[]);setAttachments(old=>[...old,...incoming].filter((file,index,all)=>all.findIndex(x=>x.name===file.name&&x.size===file.size)===index));e.target.value='';}}/>
            {attachments.length>0 && <div className="attachment-list">{attachments.map((file,index)=><div className="attachment-row" key={file.name+'-'+file.size}><span><FileText size={15}/>{file.name}<small>{(file.size/1024).toFixed(0)} KB</small></span><button type="button" onClick={()=>setAttachments(old=>old.filter((_,i)=>i!==index))} aria-label={'Remove '+file.name}><X size={15}/></button><button type="button" className="attachment-download" onClick={()=>{const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=file.name;a.click();URL.revokeObjectURL(url);}}>Download original</button></div>)}</div>}
            <p>PDFs and JPG/PNG images are appended to the exported PDF. Word files are listed in the register and can be downloaded in their original format.</p>
          </div>
          <textarea className="document-editor" aria-label="Document editor" value={documentText} onChange={e=>{setDocumentText(e.target.value);setSaved(false);}} spellCheck="true"/>
          <div className="editor-actions">
            <button type="button" className="primary-btn" onClick={saveDraft}><Save size={16}/> Save draft</button>
            <button type="button" className="secondary-btn" onClick={downloadDraft}><Download size={16}/> Download .txt</button>
            <button type="button" className="secondary-btn" onClick={exportPdf}><Download size={16}/> Download PDF</button>
            <button type="button" className="secondary-btn" onClick={exportWord}><FileText size={16}/> Download Word</button>
            <button type="button" className="secondary-btn" onClick={()=>window.print()}><Printer size={16}/> Print</button>
            <button type="button" className="secondary-btn" onClick={() => openSavedDraft()}><RotateCcw size={16}/> Open latest saved</button>
          </div>
          <p className="storage-note">Drafts are saved only in this browser on this device. PDF and Word exports are generated in this app.</p>
          {notice && <p className="notice" role="status">{notice}</p>}
        </div>
      </section>}


      <section className="library-section section-wrap" id="library">
        <div className="section-heading left"><div className="eyebrow purple">YOUR DOCUMENTS</div><h2>Saved drafts library.</h2><p>Open or remove documents saved in this browser on this device.</p></div>
        <div className="library-card">
          {savedDrafts.length === 0 ? <p className="empty-library">No saved drafts yet. Create a document and select Save draft to see it here.</p> :
            savedDrafts.map(item => <div className="library-item" key={item.savedAt}>
              <div className="library-file-icon"><FileText size={20}/></div>
              <div className="library-item-copy"><b>{item.title || 'Untitled document'}</b><small>{item.kind} · {new Date(item.savedAt).toLocaleString()}</small></div>
              <button className="secondary-btn" onClick={() => openSavedDraft(item)} type="button">Open</button>
              <button className="delete-draft" onClick={() => deleteSavedDraft(item.savedAt)} type="button">Delete</button>
            </div>)}
        </div>
      </section>

      <section className="categories-section section-wrap" id="templates">
        <div className="section-heading left"><div className="eyebrow purple">ONE STUDIO, MANY POSSIBILITIES</div><h2>Documents for every goal.</h2><p>Choose a category to start with a focused document structure.</p></div>
        <div className="category-grid">{categories.map(({name,detail,icon:Icon})=><button className="category-card" key={name} onClick={()=>chooseCategory(name)}><span className="category-icon"><Icon size={22}/></span><span className="category-copy"><b>{name}</b><small>{detail}</small></span><ArrowRight className="category-arrow" size={18}/></button>)}</div>
      </section>

      <section className="features-section" id="features"><div className="section-wrap"><div className="section-heading"><div className="eyebrow">A BETTER WAY TO WORK</div><h2>From first thought to final file.</h2><p>Build, edit and manage your documents in one workspace.</p></div><div className="feature-grid"><article><span><FileCheck2/></span><h3>Structured templates</h3><p>Start with sections suited to your document type.</p></article><article><span><Save/></span><h3>In-app editing</h3><p>Write and revise your content in the document editor.</p></article><article><span><Download/></span><h3>Save and export</h3><p>Save drafts locally or download your document text.</p></article></div></div></section>

      <section className="steps-section section-wrap" id="about"><div className="section-heading"><div className="eyebrow purple">SIMPLE BY DESIGN</div><h2>Three steps. A clearer document.</h2></div><div className="steps"><div><strong>01</strong><h3>Describe</h3><p>Enter the document details and source content.</p></div><div><strong>02</strong><h3>Review & edit</h3><p>Improve the document in your workspace.</p></div><div><strong>03</strong><h3>Save or download</h3><p>Keep a draft or export your work.</p></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark"><FileText size={22}/></span><span><b>DOCUMIND <em>AI</em></b><small>INTELLIGENT DOCUMENT STUDIO</small></span></a><p>Ideas into documents. Made simpler.</p><span className="copyright">© {new Date().getFullYear()} DOCUMIND AI</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
