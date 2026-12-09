from pathlib import Path

p = Path("src/App.jsx")
s = p.read_text(encoding="utf-8-sig")

if 'import AgentHome from "./AgentHome";' not in s:
    s = s.replace(
        'import NeuralCore from "./NeuralCore";',
        'import NeuralCore from "./NeuralCore";\nimport AgentHome from "./AgentHome";'
    )

if 'const [activePage, setActivePage]' not in s:
    s = s.replace(
        'const [messages, setMessages] = useState([]);',
        'const [messages, setMessages] = useState([]);\n  const [activePage, setActivePage] = useState("home");'
    )

s = s.replace(
    'async function sendMessage(e) {',
    'async function sendMessage(e, overrideMessage) {'
)

s = s.replace(
    'const message = input.trim();',
    'const message = (overrideMessage ?? input).trim();'
)

if 'function askFromHome' not in s:
    s = s.replace(
        'function newConversation() {',
        '''function askFromHome(value) {
    setActivePage("chat");
    sendMessage(undefined, value);
  }

  function newConversation() {
    setActivePage("chat");'''
    )

old = '{activePage === "neural" ? ('
new = '''{activePage === "home" ? (
      <AgentHome
        onAsk={askFromHome}
        onSelect={(name) => {
          if (name === "Neural Core") setActivePage("neural");
          else if (name === "Research Search") setActivePage("chat");
          else setActivePage("chat");
        }}
      />
    ) : activePage === "neural" ? ('''

if old in s:
    s = s.replace(old, new, 1)
elif 'activePage === "home"' not in s:
    raise SystemExit("Could not find the existing Neural Core page condition. No changes saved.")

if 'AgentHome' not in s or 'activePage === "home"' not in s:
    raise SystemExit("Integration check failed. No changes saved.")

Path("src/App.jsx.backup-phase11").write_text(
    p.read_text(encoding="utf-8-sig"), encoding="utf-8"
)
p.write_text(s, encoding="utf-8")
print("Agent Home connected successfully.")
