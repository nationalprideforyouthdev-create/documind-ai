import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FileText, Sparkles, ArrowRight, Menu, X, FileCheck2, BriefcaseBusiness, CalendarDays, Calculator, Handshake, Mail, BookOpen, ClipboardList, WandSparkles, Download, ShieldCheck, Zap, ChevronDown } from 'lucide-react';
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

function App() {
  const [prompt, setPrompt] = useState('');
  const [kind, setKind] = useState('Reports');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  function chooseCategory(name) {
    setKind(name);
    document.getElementById('create')?.scrollIntoView({ behavior: 'smooth' });
  }
  function startDraft(e) {
    e.preventDefault();
    if (!prompt.trim()) { setNotice('Please describe the document you want to create.'); return; }
    setBusy(true);
    setNotice('Your brief is ready. AI generation will be connected in the next development stage.');
    setBusy(false);
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="DOCUMIND AI home"><span className="brand-mark"><FileText size={25}/></span><span><b>DOCUMIND <em>AI</em></b><small>INTELLIGENT DOCUMENT STUDIO</small></span></a>
      <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
      <nav className={mobileOpen ? 'nav open' : 'nav'}>
        <a href="#home" onClick={() => setMobileOpen(false)}>Home</a><a href="#features" onClick={() => setMobileOpen(false)}>Features</a><a href="#templates" onClick={() => setMobileOpen(false)}>Templates</a><a href="#about" onClick={() => setMobileOpen(false)}>About</a>
        <a className="login-link" href="#account" onClick={() => {setMobileOpen(false);setNotice('Account registration and login are planned for Step 3.');}}>Log in</a>
        <a className="signup" href="#account" onClick={() => {setMobileOpen(false);setNotice('Account registration and login are planned for Step 3.');}}>Create free account <ArrowRight size={16}/></a>
      </nav>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-glow"></div>
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse"></span> YOUR AI-POWERED DOCUMENT WORKSPACE</div>
          <h1>Every document<br/>begins with <span>an idea.</span></h1>
          <p className="hero-lead">Turn your thoughts into clear, professional documents. Plan, write and prepare your next great idea with DOCUMIND AI.</p>
          <div className="hero-actions"><a className="primary-btn" href="#create"><Sparkles size={18}/> Create a document</a><a className="text-btn" href="#templates">Explore templates <ArrowRight size={16}/></a></div>
          <div className="trust-line"><ShieldCheck size={16}/> Your workspace. Your documents. Your control.</div>
        </div>
        <div className="hero-art" aria-label="Document workspace illustration">
          <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
          <div className="doc-sheet"><div className="doc-top"><span></span><span></span><span></span></div><div className="doc-symbol"><FileCheck2 size={34}/></div><div className="doc-line wide"></div><div className="doc-line"></div><div className="doc-line short"></div><div className="doc-highlight"><Sparkles size={15}/> AI-assisted writing</div><div className="doc-line wide"></div><div className="doc-line"></div></div>
          <div className="float-chip chip-one"><WandSparkles size={17}/> Smart writing</div><div className="float-chip chip-two"><Download size={17}/> PDF & Word ready</div>
        </div>
      </section>

      <section className="create-section section-wrap" id="create">
        <div className="section-heading"><div className="eyebrow purple">START CREATING</div><h2>What would you like to make?</h2><p>Tell us what you need. Start with a simple description.</p></div>
        <form className="prompt-card" onSubmit={startDraft}>
          <div className="prompt-head"><span className="sparkle-box"><Sparkles size={19}/></span><div><b>New document</b><small>Describe your document in your own words</small></div><span className="draft-tag">NEW DRAFT</span></div>
          <label htmlFor="document-type">Document type</label>
          <div className="select-wrap"><select id="document-type" value={kind} onChange={e=>setKind(e.target.value)}>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select><ChevronDown size={17}/></div>
          <label htmlFor="prompt">Your instructions</label>
          <textarea id="prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Example: Write a detailed project proposal for a youth skills development programme, including objectives, activities, budget and monitoring plan..." rows="5"/>
          <div className="prompt-bottom"><span>{prompt.length} characters</span><button className="primary-btn" type="submit" disabled={busy}><Sparkles size={17}/>{busy ? 'Preparing...' : 'Generate document'} <ArrowRight size={16}/></button></div>
          {notice && <p className="notice" role="status">{notice}</p>}
        </form>
        <p className="helper-note">You will be able to review and edit your document before downloading it.</p>
      </section>

      <section className="categories-section section-wrap" id="templates">
        <div className="section-heading left"><div className="eyebrow purple">ONE STUDIO, MANY POSSIBILITIES</div><h2>Documents for every goal.</h2><p>Choose a category to start with a focused document brief.</p></div>
        <div className="category-grid">{categories.map(({name,detail,icon:Icon})=><button className="category-card" key={name} onClick={()=>chooseCategory(name)}><span className="category-icon"><Icon size={22}/></span><span className="category-copy"><b>{name}</b><small>{detail}</small></span><ArrowRight className="category-arrow" size={18}/></button>)}</div>
      </section>

      <section className="features-section" id="features"><div className="section-wrap"><div className="section-heading"><div className="eyebrow">A BETTER WAY TO WORK</div><h2>From first thought to final file.</h2><p>Everything you need for a smoother document workflow.</p></div><div className="feature-grid"><article><span><WandSparkles/></span><h3>AI writing assistant</h3><p>Turn a brief into a structured first draft, then refine the content.</p></article><article><span><FileCheck2/></span><h3>Professional formatting</h3><p>Use organised headings, tables and consistent document layouts.</p></article><article><span><Download/></span><h3>Ready to export</h3><p>Prepare documents for PDF and editable Word downloads.</p></article></div></div></section>

      <section className="steps-section section-wrap" id="about"><div className="section-heading"><div className="eyebrow purple">SIMPLE BY DESIGN</div><h2>Three steps. A clearer document.</h2></div><div className="steps"><div><strong>01</strong><h3>Describe</h3><p>Tell DOCUMIND what you want to create.</p></div><div><strong>02</strong><h3>Review & edit</h3><p>Improve the draft and make it your own.</p></div><div><strong>03</strong><h3>Download</h3><p>Prepare your finished document to share.</p></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark"><FileText size={22}/></span><span><b>DOCUMIND <em>AI</em></b><small>INTELLIGENT DOCUMENT STUDIO</small></span></a><p>Ideas into documents. Made simpler.</p><span className="copyright">© {new Date().getFullYear()} DOCUMIND AI</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);