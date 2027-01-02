"""Reads Queensland Parks' official alert feeds and writes alerts.json for Little Boots.
Usage: alerts.py OUT [PREVIOUS]   Fails (and writes nothing) if any feed can't be read, so old data shows its real age."""
import datetime as dt, email.utils, html, json, re, sys, time, urllib.request
import xml.etree.ElementTree as ET
FEED = 'https://parks.qld.gov.au/xml/rss/parkalerts-%s.xml'
REGIONS = ['brisbane', 'gold-coast', 'sunshine-coast', 'southern-queensland-country']
PARKS = re.compile(r"Springbrook|Lamington|Tamborine|Burleigh Head|Tallebudgera|David Fleay|D.Aguilar|Kondalilla|Mapleton Falls|Noosa National|Glass House Mountains|Beerburrum and Beerwah|Ravensbourne|Crows Nest|Bunya Mountains", re.I)
WAIT = 20  # the crawl delay their robots.txt asks for
MONTHS = 'january february march april may june july august september october november december'.split()
TZ = dt.timezone(dt.timedelta(hours=10))
last = 0

def get(url):
    global last
    time.sleep(max(0, last + WAIT - time.time()))
    req = urllib.request.Request(url, headers={'User-Agent': 'LittleBootsTrailGuide/1.0 (+https://cory125.github.io/corys-repository/little-boots/)'})
    with urllib.request.urlopen(req, timeout=60) as r:
        body = r.read(3_000_000).decode('utf-8', 'replace')
    last = time.time()
    return body

def items(xml):
    ch = ET.fromstring(xml.strip()).find('channel')
    if ch is None or not (ch.findtext('title') or '').startswith('Park alerts'):
        raise ValueError('not the park alerts feed')
    for i in ch.findall('item'):
        text = re.sub(r'<[^>]+>', ' ', i.findtext('description') or '')
        text = re.sub(r'\s+', ' ', html.unescape(text)).strip()
        text, _, parks = text.rpartition('Affected parks:')
        link = (i.findtext('link') or '').strip()
        if not re.fullmatch(r'https://parks\.qld\.gov\.au/park-alerts/\d+', link):
            continue
        yield {'id': (i.findtext('guid') or link).strip(), 'link': link, 'title': re.sub(r'\s*\(update[^)]*\)\s*$', '', (i.findtext('title') or '').strip()),
               'text': text.strip()[:600], 'parks': [p.strip() for p in parks.split(';') if p.strip()],
               'posted': email.utils.parsedate_to_datetime(i.findtext('pubDate')).astimezone(TZ).isoformat()}

def dates(s):
    """'1-5 January 2027', '5 January to 2 April 2027' and so on, to ISO start and end."""
    m = re.findall(r'(\d{1,2})(?:\s+([A-Za-z]{3,9}))?(?:\s+(\d{4}))?', s)
    out, mon, year = [], None, None
    for d, mo, y in reversed(m[:2]):
        k = next((n for n, x in enumerate(MONTHS, 1) if mo and x.startswith(mo.lower()[:3])), None)
        mon, year = k or mon, int(y) if y else year
        if not mon or not year:
            return None, None
        out.insert(0, dt.date(year, mon, int(d)).isoformat())
    return (out[0], out[-1]) if out else (None, None)

def details(page):
    t = re.sub(r'(?is)<(script|style).*?</\1>', ' ', page)
    t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t)))
    a = re.search(r'Applies:\s*(.{4,80}?)\s*Published:', t)
    c = re.search(r'Closure status:\s*(.{4,160}?)\s*Category:', t)
    s, e = dates(a.group(1)) if a else (None, None)
    return {'applies': a.group(1) if a else '', 'start': s, 'end': e, 'status': c.group(1) if c else ''}

def main(out, prev=None):
    try:
        old = {a['id']: a for a in json.load(open(prev))['alerts']} if prev else {}
    except (OSError, ValueError, KeyError):
        old = {}
    found = {}
    for r in REGIONS:
        for a in items(get(FEED % r)):
            if any(PARKS.search(p) for p in a['parks']):
                found[a['id']] = a
    for a in found.values():
        seen = old.get(a['id'])
        if seen and seen.get('applies'):
            a.update({k: seen.get(k) for k in ('applies', 'start', 'end', 'status')})
            continue
        a.update(applies='', start=None, end=None, status='')
        try:
            a.update(details(get(a['link'])))
        except Exception as e:  # the alert itself still shows, just without its dates
            print('no details for', a['link'], e)
    data = {'checked': dt.datetime.now(TZ).isoformat(timespec='seconds'), 'alerts': sorted(found.values(), key=lambda a: a['posted'], reverse=True)}
    json.dump(data, open(out, 'w'), ensure_ascii=False, indent=1)
    print(len(found), 'alerts')
    for a in data['alerts']:
        print('-', a['title'], '|', a['applies'], a['start'], a['end'], '|', a['status'])

if __name__ == '__main__':
    main(*sys.argv[1:3])
