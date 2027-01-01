"""Read only the public Horn exhibition. No accounts, local source checkout or diary files."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

ORIGIN = 'https://horn-life-in-context-car.bigwallaby128.chatgpt.site/'
JS = re.compile(r'[a-zA-Z0-9_-]+\.js(?:\?v=[0-9.]+)?')
ADL = 'https://adventistdigitallibrary.org/adl-'
SLUG = re.compile(r'[A-Za-z][A-Za-z0-9_-]{0,59}')
RESERVED = set('__proto__ prototype constructor toString valueOf hasOwnProperty'.split())
QUOTES = {'dean', 'forum', 'freedom', 'origins', 'letters', 'journal'}
TOKENS = {'~ledger': '~hornRegister', '~shechemSeries': '~plan,centuries,tents',
          '~sixPlans': '~strata,levels', '~object1668': '~signs,greek',
          '~fiveWeeks': '~restart,team,science,results,railway',
          '~walkJournal': '~walks,classroom', '~shaftViews': '~ledger87,classroom',
          '~travelStops': '~nebo,sites89,cairo', '~clippedLine': '~giants,placejob',
          '~museumPair': '~program,reopen,naming'}
HOSTS = r'(?:www\.andrews\.edu|digitalcommons\.andrews\.edu|commons\.wikimedia\.org|encyclopedia\.adventist\.org|adventistdigitallibrary\.org)'


def require(condition, msg):
    if not condition:
        raise ValueError(msg)


class Index(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = []

    def handle_starttag(self, tag, attrs):
        if tag == 'script':
            src = dict(attrs).get('src')
            if src is None:
                return  # Hosting may inject inline metadata. Never read or execute it.
            require(JS.fullmatch(src), 'Unexpected script in the exhibition index')
            self.files.append(src)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError('Unexpected redirect from the public site')


def fetch(file):
    require(not file or JS.fullmatch(file), 'Unexpected source path')
    request = Request(ORIGIN + file, headers={'Cache-Control': 'no-cache'})
    with build_opener(NoRedirect).open(request, timeout=25) as response:
        data = response.read(1_000_001)
        require(response.status == 200 and len(data) <= 1_000_000, 'Invalid source response')
        return data.decode('utf-8')


def public_data(*, modules=None):
    index = Index()
    page = fetch('')
    index.feed(page)
    files = [s.split('?')[0] for s in index.files]
    require(2 <= len(files) <= 24 and files[0] == 'data.js' and files[-1] == 'app.js'
            and len(files) == len(set(files)), 'The public site format has changed')
    # The exhibition publishes data as JS declarations. Evaluate only the content modules
    # in a bounded, standalone JS engine without bridging Python, files, DOM or network.
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'private/horn-libs'))
    import quickjs
    ctx = quickjs.Context()
    ctx.set_memory_limit(32 * 1024 * 1024)
    ctx.set_time_limit(2)
    try:
        for name in index.files[:-1]:
            ctx.eval(fetch(name))
        result = ctx.eval('JSON.stringify({sources,stories,people,eras,issues,paths,readings,'
                          'readingOrder,diaryOrder,yearSources})')
    except quickjs.JSException:
        raise ValueError('The exhibition modules could not be read safely') from None
    require(isinstance(result, str) and len(result) < 4_000_000, 'Invalid exhibition data')
    check = Index()
    check.feed(fetch(''))
    require(check.files == index.files, 'Exhibition changed while reading. Retry later')
    if modules is not None:
        modules.extend(index.files[:-1])
    return json.loads(result)


def slug(value):
    require(isinstance(value, str) and SLUG.fullmatch(value) and value not in RESERVED,
            'Unexpected identifier')
    return value


def ref(value):
    require(value != 'hornRegister', 'Reserved Byington register alias')
    return 'hornRegister' if value == 'register' else slug(value)


def plain(value, limit=1600):
    require(isinstance(value, str) and 0 < len(value) <= limit and not
            re.search(r'[<>`\x00-\x1f]|(?:file|smb):|/Volumes/|/Users/|https?://|'
                      r'\b(?:password|api[_-]?key|access[_-]?token)\s*[:=]', value, re.I),
            'Invalid or unreviewable editorial text')
    return value


def url(value):
    require(isinstance(value, str) and re.fullmatch('https://' + HOSTS + r"/[A-Za-z0-9_./:%#?=+&~()-]{0,450}", value)
            and not re.search(r'(?:token|key|sig|password)=', value, re.I),
            'Reference requires a host or link review')
    return value


def paragraph(text):
    text = TOKENS.get(plain(text), text)
    if text.startswith('!'):
        require(text[1:] in QUOTES, 'New quotation requires separate editorial approval')
    if text.startswith('~') and text not in TOKENS.values():
        text = '~' + ','.join(ref(s) for s in text[1:].split(','))
    return text


def project(data):
    """Whitelist fields. Never serialize source quotation text, images, HTML or raw modules."""
    records, stories, people, years, paths, pairs = {}, {}, {}, {}, {}, {}
    for key, entry in data['sources'].items():
        name = ref(key)
        require(len(entry) in (7, 8), 'Source schema changed')
        title, kind, date, _, credit, note, link = entry[:7]
        require(kind in {'Diary', 'Manuscript', 'Publication', 'Photograph'}, 'Unknown material type')
        item = dict(title=plain(title, 300), type=kind, date=plain(date, 100),
                    credit=plain(credit, 850), context=plain(note), url=url(link))
        if key in data['issues']:
            issue = data['issues'][key]
            require(kind == 'Publication' and re.fullmatch(r'\d+/[a-z0-9-]+', issue), 'Invalid ADL issue')
            item['issue'] = ADL + issue
            if link == item['issue']:
                item['url'] = ''
        if (kind == 'Diary' and key not in QUOTES) or kind == 'Manuscript' or key == 'young':
            if key != 'index':
                item['research'] = key
            if 'encyclopedia.adventist.org' in link or key == 'young':
                item['url'] = ''
        records[name] = item
    require(set(data['issues']) <= set(data['sources']), 'Orphaned ADL issue')
    require(set(data['readingOrder']) == set(data['stories']), 'Story list incomplete')
    for key in data['readingOrder']:
        v = data['stories'][key]
        body = [paragraph(p) for p in v['body']]
        require(0 < len(body) <= 100, 'Unexpected story length')
        stories[slug(key)] = dict(title=plain(v['title'], 260), tag=plain(v['tag'], 100),
                                  year=plain(v['year'], 80), desc=plain(v['desc']), body=body,
                                  refs=[ref(k) for k in v['refs']], people=[slug(k) for k in v['people']])
    for key, (name, role, note, source) in data['people'].items():
        people[slug(key)] = [plain(name), plain(role), plain(note), ref(source)]
    for year, title, life, context, image, story in data['eras']:
        require(re.fullmatch(r'\d{4}', year) and year not in years, 'Invalid Horn year')
        years[year] = [year, plain(title), plain(life), plain(context), ref(data['yearSources'][year]),
                       slug(story), ref(image)]
    for key, (title, desc, steps) in data['paths'].items():
        paths[slug(key)] = dict(title=plain(title), desc=plain(desc), steps=[slug(s) for s in steps])
    for key in data['diaryOrder']:
        if key not in data['readings']:
            continue
        v = data['readings'][key]
        topic = plain(v['topic'], 70)
        require(re.fullmatch('[A-Za-z0-9 -]+', topic), 'Unexpected comparison topic')
        pairs[ref(key)] = dict(topic=topic, story=slug(v['story']), papers=[ref(p) for p in v['papers']],
                               kind=plain(v['kind']), title=plain(v['title']), intro=plain(v['intro']),
                               reading=plain(v['reading']), related=ref(v['related']))
    require(len(pairs) == len(data['readings']), 'Comparison list incomplete')
    return dict(records=records, stories=stories, people=people, hornTimeline=years,
                readingPaths=paths, pairings=pairs)
