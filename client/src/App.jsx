import { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, LayoutDashboard, Plus, Search, LogOut, Pencil, Trash2, ExternalLink, X, Menu, ChevronDown, CheckCircle2, Clock3, Users, XCircle } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const emptyForm = { company: "", role: "", location: "", jobType: "Internship", status: "Applied", appliedDate: new Date().toISOString().slice(0,10), jobUrl: "", notes: "" };
const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const dateLabel = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

async function request(path, options = {}, token) {
  const response = await fetch(`${API}${path}`, { ...options, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed. Please try again.");
  return data;
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (key, value) => setForm(p => ({ ...p, [key]: value }));
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try { const data = await request(`/auth/${mode}`, { method: "POST", body: JSON.stringify(form) }); onAuth(data); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-art"><div className="brand brand-light"><span className="brand-mark"><BriefcaseBusiness size={20}/></span> CareerTrack</div><div className="art-copy"><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>Make every<br/>opportunity count.</h1><p>One clear place to organize applications, prepare for interviews and keep your career moving.</p><div className="art-stats"><div><b>Stay organized</b><small>Track every application</small></div><div><b>Move forward</b><small>Know your next step</small></div></div></div><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div></div><section className="auth-panel"><div className="auth-box"><div className="mobile-brand brand"><span className="brand-mark"><BriefcaseBusiness size={20}/></span> CareerTrack</div><span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span><h2>{mode === "login" ? "Sign in to your workspace" : "Create your account"}</h2><p className="muted">{mode === "login" ? "Pick up where you left off." : "Start managing your job search in one place."}</p><form onSubmit={submit} className="auth-form">{mode === "register" && <label>Full name<input value={form.name} onChange={e=>update("name",e.target.value)} placeholder="Your name" minLength="2" maxLength="60" required/></label>}<label>Email address<input type="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="you@example.com" required/></label><label>Password<input type="password" value={form.password} onChange={e=>update("password",e.target.value)} placeholder="At least 8 characters" minLength="8" required/></label>{error && <div className="alert error">{error}</div>}<button className="btn primary full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button></form><p className="switch-auth">{mode === "login" ? "New to CareerTrack?" : "Already have an account?"} <button onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}}>{mode === "login" ? "Create an account" : "Sign in"}</button></p><p className="fine-print">By continuing, you agree to use CareerTrack responsibly.</p></div></section></main>;
}

function ApplicationModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key, value) => setForm(p=>({...p,[key]:value}));
  async function submit(e) { e.preventDefault(); setError(""); setBusy(true); try { await onSave(form); } catch(err) { setError(err.message); } finally { setBusy(false); } }
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal"><div className="modal-head"><div><span className="eyebrow">{initial ? "UPDATE RECORD" : "NEW OPPORTUNITY"}</span><h2>{initial ? "Edit application" : "Add application"}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20}/></button></div><form onSubmit={submit}><div className="form-grid"><label>Company name *<input value={form.company} onChange={e=>set("company",e.target.value)} maxLength="100" placeholder="e.g. Frigga Cloud Labs" required/></label><label>Job role *<input value={form.role} onChange={e=>set("role",e.target.value)} maxLength="100" placeholder="e.g. Software Developer Intern" required/></label><label>Location<input value={form.location} onChange={e=>set("location",e.target.value)} maxLength="100" placeholder="Remote / Kochi"/></label><label>Job type<select value={form.jobType} onChange={e=>set("jobType",e.target.value)}>{["Internship","Full-time","Part-time","Contract","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>Status<select value={form.status} onChange={e=>set("status",e.target.value)}>{statuses.map(x=><option key={x}>{x}</option>)}</select></label><label>Application date<input type="date" value={String(form.appliedDate).slice(0,10)} onChange={e=>set("appliedDate",e.target.value)} required/></label><label className="span-two">Job posting URL<input type="url" value={form.jobUrl} onChange={e=>set("jobUrl",e.target.value)} placeholder="https://…"/></label><label className="span-two">Notes<textarea rows="3" maxLength="1000" value={form.notes} onChange={e=>set("notes",e.target.value)} placeholder="Recruiter contact, interview preparation, follow-up date…"/></label></div>{error && <div className="alert error">{error}</div>}<div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Add application"}</button></div></form></section></div>;
}

function App() {
  const [auth, setAuth] = useState(()=>({ token: localStorage.getItem("ct_token"), user: null }));
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(()=>{ if(auth.token) { request("/auth/me", {}, auth.token).then(d=>setAuth(a=>({...a,user:d.user}))).catch(()=>logout()); } else setLoading(false); },[]);
  useEffect(()=>{ if(auth.token && auth.user) loadApplications(); },[auth.token, auth.user, filter, sort, query]);
  async function loadApplications() {
    setLoading(true); setError("");
    try { const params = new URLSearchParams({ q: query, sort, ...(filter!=="All" ? {status:filter}: {}) }); const data = await request(`/applications?${params}`, {}, auth.token); setApplications(data.applications); }
    catch(err) { setError(err.message); } finally { setLoading(false); }
  }
  function login(data) { localStorage.setItem("ct_token",data.token); setAuth({token:data.token,user:data.user}); setLoading(false); }
  function logout() { localStorage.removeItem("ct_token"); setAuth({token:null,user:null}); setApplications([]); setLoading(false); }
  async function saveApplication(form) {
    const editing = modal?.type === "edit";
    await request(editing ? `/applications/${modal.item._id}` : "/applications", { method: editing ? "PUT" : "POST", body: JSON.stringify(form) }, auth.token);
    setModal(null); showToast(editing ? "Application updated" : "Application added"); loadApplications();
  }
  async function deleteApplication(item) {
    if (!window.confirm(`Delete the ${item.role} application at ${item.company}?`)) return;
    try { await request(`/applications/${item._id}`, {method:"DELETE"},auth.token); showToast("Application deleted"); loadApplications(); }
    catch(err) { setError(err.message); }
  }
  function showToast(message) { setToast(message); window.setTimeout(()=>setToast(""),2600); }
  const stats = useMemo(()=>({total:applications.length, interviews:applications.filter(a=>a.status==="Interview").length, selected:applications.filter(a=>a.status==="Selected").length, pending:applications.filter(a=>["Applied","Shortlisted"].includes(a.status)).length}),[applications]);
  if (!auth.token || !auth.user) return <AuthScreen onAuth={login}/>;

  return <div className="app-shell"><aside className={`sidebar ${mobileNav?"open":""}`}><div className="brand"><span className="brand-mark"><BriefcaseBusiness size={20}/></span> CareerTrack</div><div className="nav-label">WORKSPACE</div><button className="nav-item active"><LayoutDashboard size={18}/> Overview</button><div className="sidebar-tip"><div className="tip-icon">✦</div><b>Keep moving forward</b><p>Small, consistent steps make a big difference in your job search.</p></div><div className="sidebar-bottom"><div className="avatar">{auth.user.name.slice(0,1).toUpperCase()}</div><div className="profile"><b>{auth.user.name}</b><small>{auth.user.email}</small></div><button className="icon-btn logout" onClick={logout} title="Sign out"><LogOut size={17}/></button></div></aside><main className="main-content"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><span className="today">{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</span><div className="avatar small-avatar">{auth.user.name.slice(0,1).toUpperCase()}</div></div></header><div className="page-wrap"><div className="welcome-row"><div><span className="eyebrow">YOUR CAREER, ORGANIZED</span><h1>Good {new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}, {auth.user.name.split(" ")[0]} <span>✦</span></h1><p className="muted">Here's an overview of your job search progress.</p></div><button className="btn primary" onClick={()=>setModal({type:"add"})}><Plus size={18}/> Add application</button></div><section className="stats-grid"><Stat icon={<BriefcaseBusiness/>} label="Total applications" value={stats.total} tone="blue"/><Stat icon={<Clock3/>} label="In progress" value={stats.pending} tone="amber"/><Stat icon={<Users/>} label="Interviews" value={stats.interviews} tone="violet"/><Stat icon={<CheckCircle2/>} label="Offers received" value={stats.selected} tone="green"/></section><section className="list-section"><div className="section-heading"><div><h2>My applications</h2><p className="muted">Keep track of every opportunity you're pursuing.</p></div><span className="count-pill">{applications.length} records</span></div><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search company or role…"/></div><div className="filters"><select aria-label="Filter status" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{statuses.map(s=><option key={s}>{s}</option>)}</select><select aria-label="Sort applications" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div></div>{error && <div className="alert error">{error} <button onClick={loadApplications}>Retry</button></div>}{loading ? <div className="empty-state">Loading applications…</div> : applications.length===0 ? <div className="empty-state"><div className="empty-icon"><BriefcaseBusiness/></div><h3>No applications found</h3><p>{query||filter!=="All"?"Try changing your search or filter.":"Add your first opportunity to get started."}</p>{!query&&filter==="All"&&<button className="btn primary" onClick={()=>setModal({type:"add"})}><Plus size={17}/> Add application</button>}</div> : <div className="table-wrap"><table><thead><tr><th>COMPANY & ROLE</th><th>TYPE</th><th>APPLIED ON</th><th>STATUS</th><th className="actions-col">ACTIONS</th></tr></thead><tbody>{applications.map(item=><tr key={item._id}><td><div className="company-cell"><div className="company-logo">{item.company.slice(0,1).toUpperCase()}</div><div><b>{item.company}</b><span>{item.role}</span>{item.location&&<small>{item.location}</small>}</div></div></td><td><span className="type-text">{item.jobType}</span></td><td className="date-cell">{dateLabel(item.appliedDate)}</td><td><span className={`status status-${item.status.toLowerCase()}`}>{item.status}</span></td><td><div className="row-actions">{item.jobUrl&&<a className="icon-btn" href={item.jobUrl} target="_blank" rel="noreferrer" title="Open job posting"><ExternalLink size={16}/></a>}<button className="icon-btn" onClick={()=>setModal({type:"edit",item})} title="Edit"><Pencil size={16}/></button><button className="icon-btn danger-icon" onClick={()=>deleteApplication(item)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}</section><footer className="footer">CareerTrack <span>·</span> Make every opportunity count.</footer></div></main>{modal&&<ApplicationModal initial={modal.type==="edit"?{...modal.item,appliedDate:String(modal.item.appliedDate).slice(0,10)}:null} onClose={()=>setModal(null)} onSave={saveApplication}/ >}{toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}</div>;
}

function Stat({icon,label,value,tone}) { return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong></div><span className="stat-decoration"></span></article>; }
export default App;
