"""Render the two portfolio dashboard illustrations from fictional workspace records."""
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright


ASSETS = Path(__file__).resolve().parents[1] / "public" / "assets"
STYLES = """
*{box-sizing:border-box}
body{margin:0;font:15px/1.4 "Segoe UI",sans-serif;background:var(--bg);color:var(--ink);font-variant-numeric:tabular-nums}
.recruit{--bg:#f4f6f1;--panel:#fff;--ink:#172d26;--muted:#61746c;--line:#d9e2d9;--brand:#227654;--wash:#e6f4e9}
.links{--bg:#111723;--panel:#192133;--ink:#eef3ff;--muted:#a2b0c5;--line:#313c50;--brand:#a7adff;--wash:#2a3151}
header,section,.head,.meta,footer{display:flex;align-items:center;justify-content:space-between}
header{height:60px;background:var(--panel);border-bottom:1px solid var(--line);padding:0 32px}
header b{font-size:19px;letter-spacing:-.6px}
.monogram{display:inline-grid;place-items:center;width:32px;height:32px;margin-right:10px;border-radius:8px;background:var(--ink);color:var(--bg);font-size:17px}
header small,.muted,footer{color:var(--muted)}
main{max-width:1232px;margin:0 auto;padding:24px 24px 0}
.kicker,th,.cap{font:600 11px/1.4 "Segoe UI",sans-serif;letter-spacing:1.2px;text-transform:uppercase;color:var(--muted)}
h1,h2,h3,p{margin:0}h1{font-size:39px;letter-spacing:-1.8px;font-weight:650}h2{font-size:20px;letter-spacing:-.5px}h3{font-size:17px}
.pill{display:inline-block;font-size:12px;padding:4px 10px;border-radius:20px;background:var(--wash);color:var(--brand);font-weight:600;white-space:nowrap}
.meta{justify-content:flex-start;gap:12px;color:var(--muted);margin:3px 0 18px;font-size:14px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);margin:0 0 20px;background:var(--panel);border:1px solid var(--line);border-radius:12px}
.stat{padding:14px 20px}.stat+.stat{border-left:1px solid var(--line)}.stat strong{font-size:31px;letter-spacing:-1.5px;line-height:1.15;display:block;margin-top:3px}
.grid{display:grid;grid-template-columns:1.9fr 1fr;gap:16px;align-items:stretch}
.panel{min-width:0;background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.head{padding:16px 18px;border-bottom:1px solid var(--line)}.head small{color:var(--muted)}
table{width:100%;border-collapse:collapse;text-align:left}th,td{padding:9px 14px;border-bottom:1px solid var(--line)}
th{font-size:10px;background:var(--bg)}tbody tr:last-child td{border-bottom:0}
td b{font-size:14px;font-weight:600}td small,.profile small{display:block;color:var(--muted);font-size:12px}
.avatar{display:inline-grid;place-items:center;vertical-align:middle;border-radius:50%;width:32px;height:32px;margin-right:9px;font-size:11px;font-weight:700}
.person{display:inline-block;vertical-align:middle}.score{color:var(--brand);font-weight:700}
.side{padding:16px 20px}.side h3{margin:10px 0 2px}.profile{display:flex;align-items:center;margin-top:12px}
.profile .avatar{width:46px;height:46px;font-size:15px}.profile b{font-size:19px}
.tags{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.tags span{padding:3px 8px;border:1px solid var(--line);border-radius:6px;font-size:12px}
.note{margin:13px 0;padding:12px;border-left:3px solid var(--brand);background:var(--wash);font-size:13px;line-height:1.55}
.barrow{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;margin:14px 0;font-size:13px}
.barrow i{grid-column:span 2;display:block;height:6px;border-radius:4px;background:var(--line);overflow:hidden}
.barrow i b{height:100%;display:block;background:var(--brand)}
footer{padding:14px 0;font-size:12px;border-top:1px solid var(--line);margin-top:16px}
.links .grid{grid-template-columns:1fr 2.45fr}
.links .stats{background:transparent}
.links .stat:first-child strong{color:var(--brand)}
.workspace{display:grid;grid-template-columns:198px minmax(0,1fr);min-height:100vh}
.rail{display:flex;flex-direction:column;padding:23px 13px 15px;background:var(--panel);border-right:1px solid var(--line)}
.rail-brand,.rail-user,.rail-item{display:flex;align-items:center;gap:10px}
.rail-brand{margin:0 6px 36px;font-size:17px;font-weight:650;line-height:1.15;letter-spacing:-.4px}
.rail-brand .monogram{flex:none;margin:0;background:var(--brand);color:var(--panel)}
.rail .cap{margin:0 10px 8px;font-size:10px}
.rail nav{display:grid;gap:4px;margin-bottom:26px}
.rail-item{padding:9px 10px;border-radius:6px;color:var(--muted);font-size:14px;font-weight:550}
.rail-item svg{width:17px;height:17px;flex:none}
.rail-item.active{color:var(--brand);background:var(--wash);box-shadow:inset 3px 0 var(--brand)}
.rail-item small{margin-left:auto;font-size:11px;font-weight:650}
.rail-user{margin-top:auto;border-top:1px solid var(--line);padding:16px 5px 0}
.rail-user .avatar{margin:0;background:var(--wash);color:var(--brand)}
.rail-user b,.rail-user small{display:block}.rail-user small{color:var(--muted)}
.workspace header{height:51px;padding:0 22px;font-size:13px}
.workspace main{padding:23px 22px 0}
.workspace th,.workspace td{padding-inline:10px}
.workspace .grid{grid-template-columns:minmax(0,1.8fr) minmax(0,1fr)}
.links .grid{grid-template-columns:minmax(0,.82fr) minmax(0,2fr)}
.recruit tbody tr:first-child{background:#f1f8f2;box-shadow:inset 3px 0 var(--brand)}
.recruit .pending{color:#785616;background:#fbefd2}.recruit .new{color:#4d6272;background:#ebf1f4}
.links .pending{color:#f3c781;background:#3a3127}.links .done{color:#8edac0;background:#213b38}
"""

ICONS = {
    'grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    'search': '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    'people': '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
    'bookmark': '<path d="M5 4h14v17l-7-5-7 5z"/>',
    'mail': '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
    'export': '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    'layers': '<path d="m12 3 10 5-10 5L2 8zm-9 10 9 5 9-5M3 17l9 5 9-5"/>',
    'check': '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3.5 3.5L17 9"/>',
}


def sidebar(theme, mark, name):
    if theme == 'recruit':
        groups = [('Recruiting', [('search', 'Searches', ''), ('people', 'Candidates', '96'),
                                  ('bookmark', 'Shortlists', '17')]),
                  ('Outreach', [('mail', 'Message drafts', ''), ('export', 'Exports', '')])]
        active, user, role = 'Candidates', 'Alex Reed', 'Recruiter'
    else:
        groups = [('Outreach', [('grid', 'Campaigns', ''), ('layers', 'Publishers', '58'),
                                ('mail', 'Pitch review', '9')]),
                  ('Monitoring', [('check', 'Verified links', '18'), ('export', 'Reports', '')])]
        active, user, role = 'Campaigns', 'Jo Ellis', 'Campaign editor'
    navigation = ''
    for label, items in groups:
        navigation += f'<div class="cap">{label}</div><nav>'
        for icon, title, count in items:
            svg = f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{ICONS[icon]}</svg>'
            state = ' active' if title == active else ''
            navigation += f'<div class="rail-item{state}">{svg}{title}<small>{count}</small></div>'
        navigation += '</nav>'
    initials = ''.join(word[0] for word in user.split())
    return (f'<aside class="rail"><div class="rail-brand"><span class="monogram">{mark}</span>{name.removesuffix(" System")}</div>'
            f'{navigation}<div class="rail-user"><span class="avatar">{initials}</span>'
            f'<div><b>{user}</b><small>{role}</small></div></div></aside>')


def stats(items):
    return '<div class="stats">' + ''.join(
        f'<div class="stat"><span class="cap">{label}</span><strong>{value}</strong></div>'
        for label, value in items
    ) + '</div>'


def table(headers, rows):
    head = ''.join(f'<th>{name}</th>' for name in headers)
    body = ''.join('<tr>' + ''.join(f'<td>{cell}</td>' for cell in row) + '</tr>' for row in rows)
    return f'<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>'


def avatar(name, color):
    initials = ''.join(word[0] for word in name.split())
    return f'<span class="avatar" style="background:{color};color:#24372c">{initials}</span>'


def status_pill(label):
    tone = {'In review': 'pending', 'Verified': 'done', 'New lead': 'new'}.get(label, '')
    return f'<span class="pill {tone}">{label}</span>'


def recruiting():
    candidates = [
        ('Nora Vale','Senior frontend engineer','Bristol',94,'Reviewed','#cee8d8'),
        ('Idris Lane','Frontend engineer','London',92,'In review','#f4ddb5'),
        ('Maya Noor','UI platform engineer','Leeds',89,'Shortlisted','#d9ddfa'),
        ('Sam Ellis','Senior UI engineer','Bath',88,'In review','#f0d7d0'),
        ('Ari Chen','Frontend engineer','York',85,'New lead','#d6e8ed'),
        ('Leah Day','Web platform engineer','London',83,'New lead','#e4d7ed'),
    ]
    rows = [(avatar(n,c)+f'<span class="person"><b>{n}</b><small>{role}</small></span>',
             location, f'<span class="score">{score}</span> / 100', status_pill(status))
            for n,role,location,score,status,c in candidates]
    return ('recruit', 'CS', 'Candidate Sourcing System', 'Recruiting operations',
            '<div class="kicker">Search workspace &nbsp; / &nbsp; Engineering</div>'
            '<section><h1>Frontend engineering shortlist</h1><span class="pill">Active search</span></section>'
            '<div class="meta">United Kingdom <span>·</span> Senior level <span>·</span> React and TypeScript</div>'
            + stats([('Profiles discovered',128),('Unique candidates',96),('In review',24),('Shortlisted',17)])
            + '<div class="grid"><div class="panel"><div class="head"><h2>Candidate queue</h2><small>Sorted by role fit</small></div>'
            + table(['Candidate','Location','Fit score','Review status'],rows)
            + '</div><aside class="panel"><div class="head"><h2>Candidate brief</h2><small>01 / 96</small></div>'
            + '<div class="side"><div class="profile">' + avatar('Nora Vale','#cee8d8')
            + '<div><b>Nora Vale</b><small>Senior frontend engineer · Bristol</small></div></div>'
            + '<div class="tags"><span>React</span><span>TypeScript</span><span>Design systems</span></div>'
            + '<h3>Why this profile matched</h3><div class="note">Led frontend work on a shared component library. Recent projects include accessibility testing and type-safe UI tooling.</div>'
            + '<p class="cap">Next review action</p><p>Review outreach draft</p></div></aside></div>',
            'Sourcing workspace', 'Queue preview · 6 of 96 candidates')


def backlinks():
    publications = [
        ('Fieldnotes Weekly','Design research','Ghost','Ready to pitch'),
        ('Studio Methods','Creative operations','WordPress','In review'),
        ('The Product Index','Product management','Ghost','Verified'),
        ('Northline Press','Technology','WordPress','Published'),
        ('Foundry Review','B2B software','Custom','In review'),
        ('Interface Journal','Design systems','Ghost','Verified'),
    ]
    rows = [(f'<b>{name}</b>', niche, cms, status_pill(state)) for name,niche,cms,state in publications]
    stages = [('Research',16),('In review',9),('Ready to pitch',8),('Published',7),('Verified',18)]
    bars = ''.join(f'<div class="barrow"><span>{label}</span><b>{n}</b><i><b style="width:{n/18*100:.1f}%"></b></i></div>' for label,n in stages)
    return ('links','↗','Backlink Automation System','Publisher operations',
            '<div class="kicker">Campaigns &nbsp; / &nbsp; Editorial partnerships</div>'
            '<section><h1>Campaign overview</h1><span class="pill">Research in progress</span></section>'
            '<div class="meta">Autumn editorial outreach <span>·</span> English-language publications</div>'
            + stats([('Publishers tracked',58),('Sites profiled',42),('Awaiting review',9),('Verified placements',18)])
            + '<div class="grid"><aside class="panel"><div class="head"><h2>Campaign stages</h2></div><div class="side">'
            + bars + '</div></aside><div class="panel"><div class="head"><h2>Publisher pipeline</h2><small>Latest activity</small></div>'
            + table(['Publication','Editorial focus','Platform','Stage'],rows)
            + '</div></div>', 'Editorial outreach workspace', 'Publisher research · Approval queue · Link monitoring')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        page = browser.new_page(viewport={'width':1280,'height':832},device_scale_factor=1.5)
        for filename, artwork in [('candidate-sourcing-dashboard',recruiting()),('backlink-automation-dashboard',backlinks())]:
            theme,mark,name,area,content,foot_left,foot_right = artwork
            page.set_content(f'<!doctype html><meta charset="utf-8"><style>{STYLES}</style><body class="{theme}">'
                             f'<div class="workspace">{sidebar(theme, mark, name)}<div>'
                             f'<header><span>{name}</span><small>{area}</small></header>'
                             f'<main>{content}<footer><span>{foot_left}</span><span>{foot_right}</span></footer></main></div></div></body>')
            assert page.locator('.rail-item.active').count() == 1
            assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
            footer = page.locator('footer').bounding_box()
            assert footer['y'] + footer['height'] <= 832, footer
            image = Image.open(BytesIO(page.screenshot()))
            image.save(ASSETS / (filename+'.webp'), 'WEBP', quality=92, method=6)
        browser.close()
