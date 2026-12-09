from pathlib import Path
import re

app = Path("src/App.jsx")
s = app.read_text(encoding="utf-8-sig")

# Preserve original
Path("src/App.jsx.backup-module-fix").write_text(s, encoding="utf-8")

# Add import
if 'import ModuleWorkspace from "./ModuleWorkspace";' not in s:
    if 'import AgentHome from "./AgentHome";' not in s:
        raise SystemExit("AgentHome import missing. No changes made.")
    s = s.replace(
        'import AgentHome from "./AgentHome";',
        'import AgentHome from "./AgentHome";\nimport ModuleWorkspace from "./ModuleWorkspace";',
        1
    )

# Replace the module click handler
handler_pattern = r'onSelect=\{\(name\)\s*=>\s*\{.*?\}\}'
handler_replacement = '''onSelect={(name) => {
          const routes = {
            "Neural Core": "neural",
            "Discovery Lab": "discovery",
            "Scientific Memory": "memory",
            "Quantum Lab": "quantum",
            "Research Search": "research",
            "Verification": "verification"
          };
          setActivePage(routes[name] || "home");
        }}'''

if re.search(handler_pattern, s, re.S):
    s = re.sub(handler_pattern, handler_replacement, s, count=1, flags=re.S)
else:
    raise SystemExit("Module click handler not found. No changes saved.")

# Replace the actual page-rendering branch, ignoring indentation
branch_pattern = (
    r'\)\s*:\s*activePage\s*===\s*"neural"\s*\?\s*'
    r'\(\s*<NeuralCore\s*/>\s*\)\s*:\s*\(\s*<>'
)
branch_replacement = ''') : activePage === "neural" ? (
          <NeuralCore />
        ) : activePage !== "chat" ? (
          <ModuleWorkspace
            page={activePage}
            onBack={() => setActivePage("home")}
          />
        ) : (
          <>'''

if not re.search(branch_pattern, s, re.S):
    raise SystemExit("Page-rendering branch not found. No changes saved.")

s = re.sub(branch_pattern, branch_replacement, s, count=1, flags=re.S)

# Create module component
component = r'''
import { motion } from "framer-motion";
import {
  FlaskConical, Database, Atom, Search, ShieldCheck, ArrowLeft
} from "lucide-react";

const modules = {
  discovery: ["Discovery Lab", "Generate hypotheses and plan computational experiments.", FlaskConical,
    ["Hypothesis generation", "Experiment design", "Result comparison"]],
  memory: ["Scientific Memory", "Review and recall saved research.", Database,
    ["Research history", "Memory recall", "Related investigations"]],
  quantum: ["Quantum Lab", "Explore quantum communication simulations.", Atom,
    ["BB84 simulation", "Eavesdropping demonstration", "Quantum security"]],
  research: ["Research Search", "Find and organize external research resources.", Search,
    ["Resource discovery", "Reference collection", "Research summaries"]],
  verification: ["Verification Centre", "Review evidence and experimental conclusions.", ShieldCheck,
    ["Evidence review", "Consistency checks", "Uncertainty analysis"]]
};

export default function ModuleWorkspace({ page, onBack }) {
  const item = modules[page] || modules.discovery;
  const [title, description, Icon, features] = item;

  return (
    <motion.section className="module-workspace"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}>
      <button className="module-back" onClick={onBack}>
        <ArrowLeft size={16}/> Agent Home
      </button>
      <div className="workspace-heading">
        <div className="workspace-icon"><Icon size={30}/></div>
        <div>
          <div className="workspace-kicker">ZENO INTELLIGENCE MODULE</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      <div className="workspace-status">MODULE WORKSPACE</div>
      <div className="workspace-grid">
        {features.map((feature, index) => (
          <div className="workspace-card" key={feature}>
            <span>0{index + 1}</span>
            <b>{feature}</b>
            <small>Engine connection will be added in the next development phase.</small>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
'''

Path("src/ModuleWorkspace.jsx").write_text(component, encoding="utf-8")

css = Path("src/App.css")
with css.open("a", encoding="utf-8") as f:
    f.write("""
.module-workspace{width:min(1050px,100%);margin:auto;padding:35px 25px;animation:neuralEnter .35s ease}
.module-back{display:flex;align-items:center;gap:8px;padding:10px 14px;color:#83caff;background:#0b1728;border:1px solid #234568;border-radius:9px;cursor:pointer}
.module-back:hover{background:#15365a;border-color:#55baff}
.workspace-heading{display:flex;align-items:center;gap:20px;margin:55px 0 30px}
.workspace-icon{width:70px;height:70px;display:grid;place-items:center;border:1px solid #3289d9;border-radius:18px;color:#75caff;background:#102b48}
.workspace-kicker{color:#72c6ff;font:11px Orbitron,sans-serif;letter-spacing:1px}
.workspace-heading h1{margin:9px 0;font:700 clamp(24px,4vw,36px) Orbitron,sans-serif}
.workspace-heading p{color:#91a9c4}
.workspace-status{display:inline-block;padding:9px 13px;border:1px solid #795f2c;border-radius:8px;color:#f0c878;background:#292213;font-size:11px}
.workspace-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-top:28px}
.workspace-card{display:flex;flex-direction:column;gap:13px;min-height:145px;padding:20px;border:1px solid #1d3857;border-radius:13px;background:linear-gradient(145deg,#102139,#091321);color:#e8f3ff}
.workspace-card span{color:#63baff;font:12px Orbitron,sans-serif}
.workspace-card small{color:#8da6c1;line-height:1.5}
@media(max-width:700px){.workspace-grid{grid-template-columns:1fr}.workspace-heading{align-items:flex-start}}
""")

app.write_text(s, encoding="utf-8")
print("SUCCESS: Module routing repaired.")
print("SUCCESS: Five separate module workspaces created.")
print("SUCCESS: Chat and Neural Core preserved.")
print("Backup: App.jsx.backup-module-fix")
