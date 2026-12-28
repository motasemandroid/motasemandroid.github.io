"""Edit catalog.json, then run python _codex/build_catalog.py to refresh both static homepages."""
from pathlib import Path
from html import escape
import json

root = Path(__file__).resolve().parents[1]
products = json.loads(Path(__file__).with_name('catalog.json').read_text(encoding='utf8'))


def card(product, lang):
    ar = lang == 'ar'
    local = product[lang]
    name, description, category = (escape(local[k]) for k in ('name', 'description', 'category'))
    copy = f'<span class="product-category">{category}</span><h3>{name}</h3><p>{description}</p>'
    if 'art' in product:
        label = 'عرض اللعبة ←' if ar else 'View game →'
        return (f'<a class="game-card" href="{escape(local["page"])}">'
                f'<div class="game-card-media"><img src="{escape(product["art"])}" width="1024" height="500" alt="" loading="lazy"></div>'
                f'<div class="card-copy">{copy}<span class="card-link">{label}</span></div></a>')
    icon = ''
    if product.get('icon'):
        icon = f'<img src="{escape(product["icon"])}" width="72" height="72" alt="" loading="lazy">'
    actions = []
    if product.get('store'):
        actions.append(f'<a class="button" href="{escape(product["store"])}" target="_blank" rel="noopener">Google Play</a>')
    if local.get('policy'):
        label = 'سياسة الخصوصية' if ar else 'Privacy Policy'
        actions.append(f'<a class="button secondary" href="{escape(local["policy"])}">{label}</a>')
    if product.get('expansion'):
        label = 'اللعبة الأساسية' if ar else 'View base game'
        actions.append(f'<a class="card-link" href="{escape(local["page"])}">{label}</a>')
    links = '<div class="actions">' + ''.join(actions) + '</div>' if actions else ''
    return f'<article class="app-card"><div class="app-card-head">{icon}<div>{copy}</div></div>{links}</article>'


for lang, filename, headings in [('en','index-en.html',['Our Games','Applications','Coming Soon']),
                                 ('ar','index-ar.html',['ألعابنا','التطبيقات','قريبًا'])]:
    sections = []
    for group, heading in zip(['games','apps','coming-soon'], headings):
        cards = [card(p, lang) for p in products if p['group'] == group]
        if not cards:
            continue
        grid = 'games-grid' if group == 'games' else 'apps-grid'
        sections.extend([f'<section class="wrap section catalog" id="{group}" aria-labelledby="{group}-title">',
                         f'<div class="section-head"><div><span class="accent-rule" aria-hidden="true"></span><h2 id="{group}-title">{heading}</h2></div></div>',
                         f'<div class="{grid}" id="{group}-list">', *cards, '</div></section>'])
    path = root / filename
    html = path.read_text(encoding='utf8')
    start = html.index('<!-- catalog:start -->')
    end = html.index('<!-- catalog:end -->')
    path.write_text(html[:start] + '<!-- catalog:start -->\n' + '\n'.join(sections) + '\n' + html[end:], encoding='utf8')

(root / 'index.html').write_bytes((root / 'index-en.html').read_bytes())
