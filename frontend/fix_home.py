from pathlib import Path
import re

p = Path("src/App.jsx")
s = p.read_text(encoding="utf-8-sig")

backup = Path("src/App.jsx.backup-home-fix")
backup.write_text(s, encoding="utf-8")

old = 'const [activePage, setActivePage] = useState("chat");'
if old not in s:
    raise SystemExit("Could not find activePage state. No changes made.")

s = s.replace(old, 'const [activePage, setActivePage] = useState("home");', 1)

if 'Agent Home' not in s:
    pattern = r'(?m)^(\s*)<button\s*\n\s*className=\{`side-nav-item \$\{activePage === "chat"'
    match = re.search(pattern, s)

    if not match:
        raise SystemExit("Could not find Chat navigation button. Backup created; no changes saved.")

    indent = match.group(1)
    home_button = (
        indent + '<button className="side-nav-item" '
        'onClick={() => setActivePage("home")}>\n'
        + indent + '  <Sparkles size={17}/> Agent Home\n'
        + indent + '</button>\n'
    )
    s = s[:match.start()] + home_button + s[match.start():]

p.write_text(s, encoding="utf-8")
print("SUCCESS: Agent Home is now the default page.")
print("SUCCESS: Agent Home navigation added.")
print("Backup: src/App.jsx.backup-home-fix")
