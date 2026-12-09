from pathlib import Path

app = Path("src/App.jsx")
s = app.read_text(encoding="utf-8-sig")

# Backup
Path("src/App.jsx.backup-module-routing").write_text(s, encoding="utf-8")

# Import module workspace
if 'import ModuleWorkspace from "./ModuleWorkspace";' not in s:
    s = s.replace(
        'import AgentHome from "./AgentHome";',
        'import AgentHome from "./AgentHome";\nimport ModuleWorkspace from "./ModuleWorkspace";'
    )

# Correct module selection
old_handler = '''onSelect={(name) => {
          if (name === "Neural Core") setActivePage("neural");
          else if (name === "Research Search") setActivePage("chat");
          else setActivePage("chat");
        }}'''

new_handler = '''onSelect={(name) => {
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

if old_handler not in s:
    raise SystemExit("Could not find the old module handler. Backup created; App.jsx unchanged.")

s = s.replace(old_handler, new_handler, 1)

# Add individual module screen before chat fallback
old_branch = '''        ) : activePage === "neural" ? (
          <NeuralCore />
        ) : (
          <>'''

new_branch = '''        ) : activePage === "neural" ? (
          <NeuralCore />
        ) : activePage !== "chat" ? (
          <ModuleWorkspace page={activePage} />
        ) : (
          <>'''

if old_branch not in s:
    raise SystemExit("Could not find the page-rendering branch. Backup created; App.jsx unchanged.")

s = s.replace(old_branch, new_branch, 1)
app.write_text(s, encoding="utf-8")

# Create separate workspace screens
workspace = r'''
import { motion } from "framer-motion";
import {
  FlaskConical, Database, Atom, Search, ShieldCheck,
  ArrowLeft, Sparkles
} from "lucide-react";

const pages = {
  discovery: {
    title: "Discovery Lab",
    subtitle: "Generate hypotheses and run computational experiments.",
    icon: FlaskConical,
    status: "ENGINE INTEGRATION PENDING",
    features: ["Hypothesis generation", "Experiment design", "Result comparison"]
  },
  memory: {
    title: "Scientific Memory",
    subtitle: "Explore and recall ZENO's saved research records.",
    icon: Database,
    status: "MEMORY ENGINE INTEGRATION NEXT",
    features: ["Research history", "Memory recall", "Related investigations"]
  },
  quantum: {
    title: "Quantum Lab",
    subtitle: "Explore quantum communication and simulation concepts.",
    icon: Atom,
    status: "SIMULATION INTEGRATION PENDING",
    features: ["BB84 simulation", "Eavesdropping demonstration", "Quantum security concepts"]
  },
  research: {
    title: "Research Search",
    subtitle: "Research resources and organize useful references.",
    icon: Search,
    status: "EXTERNAL SEARCH NOT CONNECTED",
    features: ["Resource discovery", "Reference collection", "Research summaries"]
  },
  verification: {
    title: "Verification Centre",
    subtitle: "Review evidence, assumptions and experimental results.",
    icon: ShieldCheck,
    status: "VERIFICATION ENGINE INTEGRATION NEXT",
    features: ["Evidence review", "Consistency checks", "Uncertainty analysis"]
  }
};

export default function ModuleWorkspace({ page }) {
  const data = pages[page] || pages.discovery;
  const Icon = data.icon;

  return (
    <motion.section className="module-workspace"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .3 }}>
      <button className="module-back" onClick={() => window.dispatchEvent(
        new CustomEvent("zeno-home")
      )}>
        <ArrowLeft size={16}/> Return to Agent Home
      </button>

      <div className="workspace-heading">
        <div className="workspace-icon"><Icon size={30}/></div>
        <div>
          <div className="workspace-kicker"><Sparkles size={13}/> ZENO INTELLIGENCE MODULE</div>
          <h1>{data.title}</h1>
          <p>{data.subtitle}</p>
        </div>
      </div>

      <div className="workspace-status">{data.status}</div>

      <div className="workspace-grid">
        {data.features.map((feature, index) => (
          <motion.div className="workspace-card" key={feature}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * .08 }}>
            <span>0{index + 1}</span>
            <b>{feature}</b>
            <small>Available in the upcoming engine integration</small>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
'''
Path("src/ModuleWorkspace.jsx").write_text(workspace, encoding="utf-8")

# Add navigation event listener to App
if 'zeno-home' not in s:
    marker = '  useEffect(() => {'
    listener = '''  useEffect(() => {
    const goHome = () => setActivePage("home");
    window.addEventListener("zeno-home", goHome);
    return () => window.removeEventListener("zeno-home", goHome);
  }, []);

'''
    if marker not in s:
        raise SystemExit("Could not locate useEffect for navigation listener.")
    s = s.replace(marker, listener + marker, 1)
    app.write_text(s, encoding="utf-8")

css = Path("src/App.css")
with css.open("a", encoding="utf-8") as f:
    f.write(r'''

.module-workspace {
  width: min(1050px, 100%);
  margin: 0 auto;
  padding: 35px 25px;
  animation: neuralEnter .35s ease both;
}
.module-back {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #83caff;
  background: transparent;
  border: 1px solid #234568;
  border-radius: 9px;
  padding: 10px 14px;
  transition: .2s;
}
.module-back:hover {
  background: #123252;
  border-color: #55baff;
}
.workspace-heading {
  display: flex;
  align-items: center;
  gap: 20px;
  margin: 55px 0 30px;
}
.workspace-icon {
  width: 70px;
  height: 70px;
  display: grid;
  place-items: center;
  border: 1px solid #3289d9;
  border-radius: 18px;
  color: #75caff;
  background: #102b48;
  box-shadow: 0 0 25px #168bff22;
}
.workspace-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #72c6ff;
  font: 11px Orbitron, sans-serif;
  letter-spacing: 1px;
}
.workspace-heading h1 {
  margin: 9px 0;
  font: 700 clamp(24px, 4vw, 36px) Orbitron, sans-serif;
}
.workspace-heading p { color: #91a9c4; }
.workspace-status {
  display: inline-block;
  padding: 9px 13px;
  border: 1px solid #795f2c;
  border-radius: 8px;
  color: #f0c878;
  background: #292213;
  font-size: 11px;
  letter-spacing: 1px;
}
.workspace-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
  margin-top: 28px;
}
.workspace-card {
  display: flex;
  flex-direction: column;
  gap: 13px;
  min-height: 145px;
  padding: 20px;
  border: 1px solid #1d3857;
  border-radius: 13px;
  background: linear-gradient(145deg, #102139, #091321);
}
.workspace-card span { color: #63baff; font: 12px Orbitron, sans-serif; }
.workspace-card small { color: #8da6c1; line-height: 1.5; }
@media(max-width:700px) {
  .workspace-grid { grid-template-columns: 1fr; }
  .workspace-heading { align-items: flex-start; }
}
''')

print("SUCCESS: All six modules now have separate routes.")
print("SUCCESS: ModuleWorkspace.jsx created.")
print("SUCCESS: Existing chat and Neural Core preserved.")
