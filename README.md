# DOCUMIND AI — NPYDF Universal Professional Document Generator

A standalone public-facing document creation studio for National Pride for Youth Development Foundation (NPYDF), Zambia.

## Implemented features
- Universal document categories and templates for governance, planning, funding, reporting, programmes, administration and communications.
- NPYDF identity and registration details included in generated drafts.
- Structured budget, target and activity-timeline schedules from user-supplied data.
- Quality checks for missing information, arithmetic expressions, date order, activity ownership, evidence, approval details and clean document text.
- Formatted Word exports with styled tables, cover page, running header, footer and page numbers.
- PDF exports with cover page, formatted tables, budget and target bar charts, and a date-based Gantt chart when start and end dates are supplied.
- ChatGPT Free workflow: prepare and copy a prompt, open ChatGPT, paste the response back into the app, then review and export. No API key or paid API is required.
- Local draft saving in the current browser/device.

## Important operating rules
- Do not invent amounts, dates, targets, names, signatures or evidence. Missing values must be marked To Be Confirmed.
- NPYDF is identified as a Registered Youth Organisation under NYDC, not as an NGO.
- Budget, target and timeline data should be entered one record per line. Use the pipe character to separate columns. Example: Pride Pathway | K75,000 | Approved
- For a Gantt chart, provide two ISO dates (YYYY-MM-DD) per activity row, for example: Office Setup | 2027-02-01 | 2027-03-31 | Francis Banda
- Always review generated documents and supporting records before signing or submission.

## Technology
- React 18
- Vite
- docx
- jsPDF and pdf-lib
- GitHub Pages

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Deployment
A push to the main branch runs the GitHub Actions workflow in .github/workflows/deploy.yml and deploys the Vite build to GitHub Pages.

## Current limitations
- ChatGPT is connected through a user-operated copy-and-paste workflow; there is no direct ChatGPT API connection.
- Drafts are stored locally in the browser and are not synchronised across devices.
- PDF and Word are exported separately from the same edited document content. After editing, regenerate both files.
- The Gantt chart requires start and end dates in ISO format.
