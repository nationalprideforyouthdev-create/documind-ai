import React, { useEffect, useState } from 'react';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { jsPDF } from 'jspdf';
import { createRoot } from 'react-dom/client';
import { FileText, Sparkles, ArrowRight, Menu, X, FileCheck2, BriefcaseBusiness, CalendarDays, Calculator, Handshake, Mail, BookOpen, ClipboardList, Download, ShieldCheck, ChevronDown, Save, Printer, RotateCcw } from 'lucide-react';
import './style.css';

const categories = [
  { name: 'Reports', detail: 'Annual, impact and progress reports', icon: FileText },
  { name: 'Business plans', detail: 'Business plans and strategies', icon: BriefcaseBusiness },
  { name: 'Work plans', detail: 'Activities, milestones and timelines', icon: CalendarDays },
  { name: 'Budgets & BOQs', detail: 'Cost estimates and financial tables', icon: Calculator },
  { name: 'Proposals', detail: 'Funding and project proposals', icon: Handshake },
  { name: 'Letters', detail: 'Formal letters and correspondence', icon: Mail },
  { name: 'Training manuals', detail: 'Guides, modules and learning material', icon: BookOpen },
  { name: 'Forms & policies', detail: 'Organisational forms and policies', icon: ClipboardList }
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

function App() {
  const [prompt, setPrompt] = useState('');
  const [kind, setKind] = useState('Reports');
  const [notice, setNotice] = useState('');
  const [title, setTitle] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedDrafts, setSavedDrafts] = useState([]);
  useEffect(() => {
    try { setSavedDrafts(JSON.parse(localStorage.getItem('documind-drafts') || '[]')); } catch { setSavedDrafts([]); }
  }, []);

  function chooseCategory(name) {
    setKind(name);
    document.getElementById('create')?.scrollIntoView({ behavior: 'smooth' });
  }

  function startDraft(e) {
    e.preventDefault();
    if (!prompt.trim()) {
      setNotice('Please describe the document you want to create.');
      return;
    }
    const heading = prompt.trim().split(/[.!?\n]/)[0].slice(0, 90);
    const docTitle = heading || kind + ' Draft';
    const sections = sectionMap[kind] || sectionMap.Reports;
    const draft = [
      docTitle.toUpperCase(),
      kind.toUpperCase(),
      '',
      'DOCUMENT BRIEF',
      prompt.trim(),
      '',
      ...sections.flatMap((section, index) => [section.toUpperCase(), index === 0 ? '[Develop this section with the relevant details.]' : '[Add accurate information for this section. Replace this guidance with your content.]', '']),
      'PREPARED BY: [Name / Organisation]',
      'DATE: [Insert date]'
    ].join('\n');
    setTitle(docTitle);
    setDocumentText(draft);
    setSaved(false);
    setNotice('Your editable document structure is ready. Add your details in the editor below.');
    setTimeout(() => document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }

  function saveDraft() {
    if (!documentText.trim()) return;
    const item = { title: title || 'Untitled document', kind, content: documentText, savedAt: new Date().toISOString() };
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
    return (title || 'documind-document').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-') || 'documind-document';
  }

  function exportPdf() {
    if (!documentText.trim()) return;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const margin = 20;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const contentWidth = pageWidth - margin * 2;
    let y = 25;
    let page = 1;
    const addPage = () => {
      pdf.addPage();
      page += 1;
      y = 25;
      drawPageHeader();
    };
    const drawPageHeader = () => {
      pdf.setDrawColor(225, 226, 237);
      pdf.line(margin, 15, pageWidth - margin, 15);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(105, 94, 170);
      pdf.text('DOCUMIND AI  |  DOCUMENT STUDIO', margin, 11);
    };
    const drawFooter = () => {
      const total = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= total; i += 1) {
        pdf.setPage(i);
        pdf.setDrawColor(225, 226, 237);
        pdf.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(125, 130, 148);
        pdf.text('Created with DOCUMIND AI', margin, pageHeight - 8);
        pdf.text('Page ' + i + ' of ' + total, pageWidth - margin, pageHeight - 8, { align: 'right' });
      }
    };
    drawPageHeader();
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.setTextColor(30, 39, 67);
    const titleLines = pdf.splitTextToSize(title || 'Untitled document', contentWidth);
    titleLines.forEach(line => { if (y > pageHeight - 25) addPage(); pdf.text(line, margin, y); y += 9; });
    y += 4;
    pdf.setDrawColor(125, 100, 220);
    pdf.setLineWidth(0.7);
    pdf.line(margin, y, margin + 28, y);
    y += 9;
    const paragraphs = documentText.split('\n');
    paragraphs.forEach((paragraph) => {
      const line = paragraph.trim();
      if (!line) { y += 3; return; }
      const isHeading = line.length < 85 && /^[A-Z0-9][A-Z0-9 &(),.'’:/-]*$/.test(line) && /[A-Z]/.test(line);
      pdf.setFont('helvetica', isHeading ? 'bold' : 'normal');
      pdf.setFontSize(isHeading ? 11.5 : 10.5);
      pdf.setTextColor(isHeading ? 78 : 48, isHeading ? 61 : 57, isHeading ? 145 : 78);
      const wrapped = pdf.splitTextToSize(line, contentWidth);
      if (isHeading) y += 3;
      wrapped.forEach(wrappedLine => {
        if (y > pageHeight - 22) addPage();
        pdf.text(wrappedLine, margin, y);
        y += isHeading ? 6.5 : 5.3;
      });
      y += isHeading ? 2 : 1;
    });
    drawFooter();
    pdf.save(safeFileName() + '.pdf');
    setNotice('Professionally formatted PDF downloaded.');
  }

  async function exportWord() {
    if (!documentText.trim()) return;
    try {
      const paragraphs = documentText.split('\n').map(line => {
        const isHeading = line.trim().length > 0 && line.trim().length < 85 && /^[A-Z0-9][A-Z0-9 &(),.'’:/-]*$/.test(line.trim()) && /[A-Z]/.test(line.trim());
        return new Paragraph({
          text: line || ' ',
          heading: isHeading ? HeadingLevel.HEADING_1 : undefined,
          spacing: { before: isHeading ? 220 : 0, after: isHeading ? 100 : 140 },
          keepNext: isHeading,
          children: [new TextRun({ text: line || ' ', bold: isHeading })]
        });
      });
      const doc = new Document({
        creator: 'DOCUMIND AI',
        title: title || 'Untitled document',
        description: 'Document created with DOCUMIND AI',
        styles: {
          default: {
            document: {
              run: { font: 'Aptos', size: 22, color: '26314B' },
              paragraph: { spacing: { line: 300, after: 120 } }
            }
          },
          paragraphStyles: [
            { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
              run: { font: 'Aptos Display', size: 28, bold: true, color: '5946B1' },
              paragraph: { spacing: { before: 260, after: 120 }, outlineLevel: 0 } }
          ]
        },
        sections: [{
          properties: { page: { margin: { top: 1200, right: 1200, bottom: 1200, left: 1200 } } },
          children: [
            new Paragraph({ children: [new TextRun({ text: title || 'Untitled document', bold: true, size: 36, color: '1E2947', font: 'Aptos Display' })], spacing: { after: 260 } }),
            ...paragraphs
          ]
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
      setNotice('Professionally formatted Word document downloaded.');
    } catch {
      setNotice('Word export failed in this browser. Please try again.');
    }
  }

  function openSavedDraft(item) {
    try {
      const existing = JSON.parse(localStorage.getItem('documind-drafts') || '[]');
      if (!existing.length) { setNotice('No saved drafts were found on this device yet.'); return; }
      const latest = item || existing[0];
      setTitle(latest.title);
      setKind(latest.kind);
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
        <div className="section-heading"><div className="eyebrow purple">START CREATING</div><h2>What would you like to make?</h2><p>Choose a document type and describe what you need.</p></div>
        <form className="prompt-card" onSubmit={startDraft}>
          <div className="prompt-head"><span className="sparkle-box"><Sparkles size={19}/></span><div><b>New document</b><small>Build an editable document structure</small></div><span className="draft-tag">NEW DRAFT</span></div>
          <label htmlFor="document-type">Document type</label>
          <div className="select-wrap"><select id="document-type" value={kind} onChange={e=>setKind(e.target.value)}>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select><ChevronDown size={17}/></div>
          <label htmlFor="prompt">Your instructions</label>
          <textarea id="prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Example: Create a five-year youth development work plan with objectives, activities, timelines, responsibilities and a budget..." rows="5"/>
          <div className="prompt-bottom"><span>{prompt.length} characters</span><button className="primary-btn" type="submit"><Sparkles size={17}/> Build document <ArrowRight size={16}/></button></div>
          {notice && <p className="notice" role="status">{notice}</p>}
        </form>
        <p className="helper-note">This version builds an editable template structure. Live AI writing will be connected when an authorised AI service is available.</p>
      </section>

      {documentText && <section className="workspace-section section-wrap" id="workspace">
        <div className="section-heading left"><div className="eyebrow purple">YOUR WORKSPACE</div><h2>Edit your document.</h2><p>Make changes below, save a draft on this device or download your text.</p></div>
        <div className="editor-card">
          <label htmlFor="doc-title">Document title</label>
          <input id="doc-title" className="title-input" value={title} onChange={e=>{setTitle(e.target.value);setSaved(false);}} placeholder="Enter document title"/>
          <div className="editor-toolbar"><span><FileText size={16}/> {kind}</span><span className="editor-status">{saved ? 'Saved on this device' : 'Unsaved changes'}</span></div>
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

      <section className="steps-section section-wrap" id="about"><div className="section-heading"><div className="eyebrow purple">SIMPLE BY DESIGN</div><h2>Three steps. A clearer document.</h2></div><div className="steps"><div><strong>01</strong><h3>Describe</h3><p>Tell DOCUMIND what you want to create.</p></div><div><strong>02</strong><h3>Review & edit</h3><p>Improve the document in your workspace.</p></div><div><strong>03</strong><h3>Save or download</h3><p>Keep a draft or export your work.</p></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark"><FileText size={22}/></span><span><b>DOCUMIND <em>AI</em></b><small>INTELLIGENT DOCUMENT STUDIO</small></span></a><p>Ideas into documents. Made simpler.</p><span className="copyright">© {new Date().getFullYear()} DOCUMIND AI</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
