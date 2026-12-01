#!/usr/bin/env python3
"""tickle_refresh.py - keep the Tickle dataset fresh (standard library only, needs internet for Yahoo prices).

  python3 tickle_refresh.py add NEW_EVENTS.json   validate new events, fill every price field from Yahoo daily bars,
                                                  append them to the dataset and splice the dataset into tickle.jsx
  python3 tickle_refresh.py check                 re-measure EVERY event against Yahoo and lint every text (no writes)
  python3 tickle_refresh.py rebuild               re-splice tickle-dataset.json into tickle.jsx (after hand edits)
  python3 tickle_refresh.py scan TICKER DATE      print a +/-4 session table to find the true reaction day

Options:  --dataset tickle-dataset.json   --jsx tickle.jsx   --dry-run (add: validate and print, write nothing)

NEW_EVENTS.json is a list of objects you wrote (and fact-checked) yourself:
  { "ticker": "AAPL", "date": "2027-01-29", "type": "earnings",
    "headline": "{Co} beats on iPhone sales ...", "summary": "... {co} ...", "explanation": "Apple rose ...",
    "exp": "EPS $2.10 · revenue $124B"   (optional consensus line),
    "name": "Facebook"                    (optional: only if the company had another name at the time),
    "src": ["Reuters", "CNBC"]            (optional outlets shown as "event checked against ..."),
    "allowSpoiler": true                  (optional: the outcome-word lint is skipped, e.g. a literal "plane crash") }
The script fills id, company, sector, prior1m, actual, sp500, vol, n1, n5, sec itself. A brand-new ticker also needs
"company", "short" and "sector" on one of its events.

RULES THE LINT ENFORCES (same as the original build):
  - date = the REACTION day (first session whose close reflects the news; after-close news -> next session)
  - |actual| <= 15 (slider range), date between 2018-01-01 and today, a real trading day, at most 2 events per date
  - headline <= 90 chars, summary <= 360, explanation <= 300; headline+summary use only {Co}/{co} for the company and
    contain no outcome words (jumps, plunges, ...), dates, months, weekdays, ticker or company name
IMPORTANT: the daily game is dealt from the whole pool, so adding events reshuffles which events land on which dates
(games already played keep their saved events). Publish updates when everyone can switch to the new file at once.
"""
import sys, os, re, json, math, time, collections, urllib.request
from datetime import datetime, date, timezone
from zoneinfo import ZoneInfo

NY = ZoneInfo('America/New_York')
TYPES = {'earnings', 'ma', 'fda', 'product', 'macro', 'other'}
SECTOR_ETF = {'Technology': 'XLK', 'Communication Services': 'XLC', 'Consumer Discretionary': 'XLY', 'Consumer Staples': 'XLP',
              'Healthcare': 'XLV', 'Financials': 'XLF', 'Energy': 'XLE', 'Industrials': 'XLI'}
SPOILERS = re.compile(r"\b(jump(s|ed)?|surg(e|es|ed)|soar(s|ed)?|plung(e|es|ed)|tumbl(e|es|ed)|slid(e|es)?|slump(s|ed)?|rall(y|ies|ied)|sell-?off|skyrocket(s|ed)?|crash(es|ed)?|sank|sink(s)?|"
                      r"shares (rose|fell|gained|dropped|climbed|slipped)|stock (rose|fell|gained|dropped|climbed|slipped)|after-hours|premarket|pre-market|wall street reacted)\b", re.I)
DATE_LEAK = re.compile(r"\b(19|20)\d{2}\b|\b(january|february|march|april|may|june|july|august|september|october|november|december)\b|\b(monday|tuesday|wednesday|thursday|friday)\b", re.I)
_series = {}
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.yahoo_cache')  # git-ignored


def fetch(symbol):
    if symbol in _series:
        return _series[symbol]
    path = os.path.join(CACHE, symbol.replace('^', '_') + '.json')
    raw = None
    if os.path.exists(path) and time.time() - os.path.getmtime(path) < 6 * 3600:
        try:
            raw = json.load(open(path))
        except Exception:
            raw = None
    if raw is None:
        p1 = int(datetime(2017, 6, 1, tzinfo=timezone.utc).timestamp())
        p2 = int(time.time()) + 5 * 86400
        url = f'https://query1.finance.yahoo.com/v8/finance/chart/{urllib.request.quote(symbol)}?period1={p1}&period2={p2}&interval=1d&events=split'
        err = None
        for attempt in range(6):
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=40) as r:
                    raw = json.load(r)
                break
            except Exception as e:
                err = e
                time.sleep(2 * (attempt + 1))
        if raw is None:
            raise SystemExit(f'could not fetch {symbol} from Yahoo: {err}')
        os.makedirs(CACHE, exist_ok=True)
        json.dump(raw, open(path, 'w'))
    res = raw['chart']['result'][0]
    q = res['indicators']['quote'][0]
    out = []
    for i, t in enumerate(res['timestamp']):
        c = q['close'][i]
        if c is None:
            continue
        v = (q.get('volume') or [0] * len(res['timestamp']))[i] or 0
        out.append((datetime.fromtimestamp(t, tz=timezone.utc).astimezone(NY).date(), float(c), v))
    out.sort()
    _series[symbol] = out
    return out


def month_back(d):
    import calendar
    y, m = d.year, d.month - 1
    if m == 0:
        y, m = y - 1, 12
    return date(y, m, min(d.day, calendar.monthrange(y, m)[1]))


def measure(ticker, ds, sector):
    ev = date.fromisoformat(ds)
    s = fetch(ticker)
    dates = [x[0] for x in s]
    if ev not in dates:
        return {'error': f'{ds} is not a trading day for {ticker} in Yahoo data'}
    i = dates.index(ev)
    if i < 70:
        return {'error': 'not enough history'}
    prev = s[i - 1]
    spx = {d: c for d, c, _ in fetch('^GSPC')}
    if ev not in spx or prev[0] not in spx:
        return {'error': 'S&P 500 data missing'}
    base = [(d, c) for d, c, _ in s if d <= month_back(prev[0])][-1]
    rets = [(s[j][1] / s[j - 1][1] - 1) * 100 for j in range(i - 63, i)]
    mean = sum(rets) / len(rets)
    vol = math.sqrt(sum((r - mean) ** 2 for r in rets) / (len(rets) - 1))
    out = {
        'prior1m': round((prev[1] / base[1] - 1) * 100, 2),
        'actual': round((s[i][1] / prev[1] - 1) * 100, 2),
        'sp500': round((spx[ev] / spx[prev[0]] - 1) * 100, 2),
        'vol': round(vol, 2),
        'n1': round((s[i + 1][1] / s[i][1] - 1) * 100, 2) if i + 1 < len(s) else None,
        'n5': round((s[i + 5][1] / s[i][1] - 1) * 100, 2) if i + 5 < len(s) else None,
    }
    etf = {d: c for d, c, _ in fetch(SECTOR_ETF[sector])}
    out['sec'] = round((etf[ev] / etf[prev[0]] - 1) * 100, 2) if ev in etf and prev[0] in etf else None
    avg20 = sum(x[2] for x in s[i - 20:i]) / 20
    out['_vol_ratio'] = round(s[i][2] / avg20, 2) if avg20 else None
    return out


def lint(e, names, tk):
    """Returns (errors, warnings) for one event's text and fields."""
    er, wa = [], []
    for f in ('headline', 'summary', 'explanation'):
        if not isinstance(e.get(f), str) or not e[f].strip():
            er.append(f'missing {f}')
    if er:
        return er, wa
    if e.get('type') not in TYPES:
        er.append(f"bad type {e.get('type')}")
    h, s, x = e['headline'].strip(), e['summary'].strip(), e['explanation'].strip()
    if len(h) > 90: wa.append(f'headline {len(h)} chars')
    if len(s) > 360: wa.append(f'summary {len(s)} chars')
    if len(x) > 300: wa.append(f'explanation {len(x)} chars')
    for label, txt in (('headline', h), ('summary', s)):
        if any(re.search(r'\b' + re.escape(n) + r'\b', txt, re.I) for n in names) or re.search(r'\b' + re.escape(tk) + r'\b', txt):
            er.append(f'{label} names the company/ticker directly')
        m = None if e.get('allowSpoiler') else SPOILERS.search(txt)
        if m: er.append(f'{label} outcome word "{m.group(0)}"')
        m = DATE_LEAK.search(txt)
        if m: wa.append(f'{label} date-ish word "{m.group(0)}"')
        bad = [b for b in re.findall(r'\{[^}]*\}', txt) if b not in ('{Co}', '{co}')]
        if bad: er.append(f'{label} bad token {bad}')
    if '{Co}' not in h + s and '{co}' not in h + s:
        wa.append('no company token in headline/summary')
    if e.get('exp') and re.search(r'\b(beat|miss|topped|surpass|exceed)', e['exp'], re.I):
        er.append('exp line contains a result word')
    return er, wa


def load_dataset(path):
    return json.load(open(path))


def company_table(data, extra):
    tab = {}
    for e in data:
        tab.setdefault(e['ticker'], {'company': e['company'], 'sector': e['sector'], 'short': e.get('_short')})
    tab.update(extra)
    return tab


def short_names_from_jsx(jsx):
    m = re.search(r'const SHORT = (\{.*?\});', jsx)
    return json.loads(m.group(1)) if m else {}


def splice(jsx_text, data, short):
    order = ['id', 'ticker', 'company', 'sector', 'type', 'date', 'headline', 'summary', 'exp', 'prior1m', 'actual', 'sp500', 'explanation', 'name', 'vol', 'n1', 'n5', 'sec', 'src']
    used = {e['ticker'] for e in data}
    lines = ['const SHORT = ' + json.dumps({k: v for k, v in sorted(short.items()) if k in used}, ensure_ascii=False) + ';', 'const EVENTS = [']
    for e in data:
        o = {k: e[k] for k in order if k in e and e[k] not in ('', [])}
        if 'sec' in e and e['sec'] is None:
            o['sec'] = None
        lines.append('  ' + json.dumps(o, ensure_ascii=False) + ',')
    lines.append('];')
    block = '\n'.join(lines)
    a = jsx_text.index('const SHORT = ')
    b = jsx_text.index('\n];', jsx_text.index('const EVENTS = [', a)) + len('\n];')
    return jsx_text[:a] + block + jsx_text[b:]


def opt(args, name, default):
    return args[args.index(name) + 1] if name in args else default


def main():
    args = sys.argv[1:]
    if not args or args[0] in ('-h', '--help'):
        print(__doc__)
        return
    here = os.getcwd()
    # defaults: the website project layout (data/ + src/App.jsx), else the loose files next to each other
    d_def = os.path.join(here, 'data', 'tickle-dataset.json')
    d_def = d_def if os.path.exists(d_def) else os.path.join(here, 'tickle-dataset.json')
    j_def = os.path.join(here, 'src', 'App.jsx')
    j_def = j_def if os.path.exists(j_def) else os.path.join(here, 'tickle.jsx')
    ds_path = opt(args, '--dataset', d_def)
    jsx_path = opt(args, '--jsx', j_def)
    dry = '--dry-run' in args
    cmd = args[0]
    if cmd == 'scan':
        tk, ds = args[1].upper(), args[2]
        s = fetch(tk)
        ev = date.fromisoformat(ds)
        dates = [x[0] for x in s]
        if ev not in dates:
            raise SystemExit('not a trading day in the data')
        i = dates.index(ev)
        for j in range(max(1, i - 4), min(len(s), i + 5)):
            avg = sum(x[2] for x in s[max(0, j - 20):j]) / max(1, len(s[max(0, j - 20):j]))
            print(f'{s[j][0]}  {s[j][1]:10.2f}  {(s[j][1] / s[j - 1][1] - 1) * 100:+6.2f}%  vol x{(s[j][2] / avg if avg else 0):.2f}' + ('   <== event date' if j == i else ''))
        return
    data = load_dataset(ds_path)
    jsx = open(jsx_path).read()
    short = short_names_from_jsx(jsx)
    tab = {}
    for e in data:
        tab.setdefault(e['ticker'], {'company': e['company'], 'sector': e['sector']})
    names_for = lambda tk: [n for n in {short.get(tk, ''), tab.get(tk, {}).get('company', '').split(',')[0].replace(' Inc.', '').replace('Corporation', '').strip()} if n]

    if cmd == 'rebuild':
        open(jsx_path, 'w').write(splice(jsx, data, short))
        print('rebuilt', jsx_path, 'with', len(data), 'events')
        return

    if cmd == 'check':
        bad = 0
        for e in data:
            m = measure(e['ticker'], e['date'], e['sector'])
            if 'error' in m:
                print('ERR ', e['id'], m['error']); bad += 1; continue
            for f in ('prior1m', 'actual', 'sp500'):
                if abs(m[f] - e[f]) > 0.02:
                    print('DRIFT', e['id'], f, 'stored', e[f], 'yahoo now', m[f]); bad += 1
            er, wa = lint(e, names_for(e['ticker']), e['ticker'])
            for x in er: print('LINT ', e['id'], x); bad += 1
            for x in wa: print('warn ', e['id'], x)
        print('checked', len(data), 'events;', bad, 'problem(s)')
        sys.exit(1 if bad else 0)

    if cmd == 'add':
        new = json.load(open(args[1]))
        by_date = collections.Counter(e['date'] for e in data)
        have = {(e['ticker'], e['date']) for e in data}
        today = datetime.now(NY).date().isoformat()
        added, errors = [], 0
        for n in new:
            tk, ds = n.get('ticker', '').upper(), n.get('date', '')
            tag = f'{tk} {ds}'
            meta = tab.get(tk) or {}
            if not meta:
                if not all(n.get(k) for k in ('company', 'short', 'sector')):
                    print('ERR ', tag, 'new ticker needs company, short, sector'); errors += 1; continue
                meta = {'company': n['company'], 'sector': n['sector']}
                short[tk] = n['short']
                tab[tk] = meta
            if meta['sector'] not in SECTOR_ETF:
                print('ERR ', tag, 'unknown sector', meta['sector']); errors += 1; continue
            if (tk, ds) in have:
                print('ERR ', tag, 'already in the dataset'); errors += 1; continue
            if not ('2018-01-01' <= ds <= today):
                print('ERR ', tag, 'date out of range'); errors += 1; continue
            if by_date[ds] >= 2:
                print('ERR ', tag, 'two events already use this date'); errors += 1; continue
            m = measure(tk, ds, meta['sector'])
            if 'error' in m:
                print('ERR ', tag, m['error']); errors += 1; continue
            if abs(m['actual']) > 15:
                print('ERR ', tag, f"|actual| {m['actual']} > 15 (slider range)"); errors += 1; continue
            er, wa = lint(n, [short.get(tk, ''), meta['company'].split(',')[0]], tk)
            for x in er: print('ERR ', tag, x)
            for x in wa: print('warn', tag, x)
            if er:
                errors += 1; continue
            vr = m.pop('_vol_ratio')
            if vr is not None and vr < 1.3 and abs(m['actual']) < 1:
                print('warn', tag, f'volume only x{vr} the 20-day average - double-check this is the reaction day (python3 tickle_refresh.py scan {tk} {ds})')
            rec = {'id': f'{tk}-{ds}', 'ticker': tk, 'company': meta['company'], 'sector': meta['sector'], 'type': n['type'],
                   'date': ds, 'headline': n['headline'].strip(), 'summary': n['summary'].strip(), 'explanation': n['explanation'].strip(), **m}
            for k in ('exp', 'name', 'src', 'allowSpoiler'):
                if n.get(k): rec[k] = n[k]
            added.append(rec)
            have.add((tk, ds)); by_date[ds] += 1
            print(f"ok   {tag}  actual {m['actual']:+.2f}%  S&P {m['sp500']:+.2f}%  1m {m['prior1m']:+.2f}%  typical +/-{m['vol']}%  vol x{vr}")
        print(f'{len(added)} valid, {errors} rejected')
        if dry or not added:
            return
        data.extend(added)
        data.sort(key=lambda r: (r['ticker'], r['date']))
        json.dump(data, open(ds_path, 'w'), indent=1, ensure_ascii=False)
        open(jsx_path, 'w').write(splice(jsx, data, short))
        print('wrote', ds_path, 'and', jsx_path, '-', len(data), 'events total;', 'daily cycle is now', len(data) // 5, 'days')
        return
    raise SystemExit('unknown command; use --help')


if __name__ == '__main__':
    main()
