"""content/ 의 원고를 public/data.js 한 파일로 묶는다.  실행: python3 tools/build.py
- content/founders/*.json : 초급 방 원고 (기존 앱 founder-rooms 와 같은 꼴)
- content/ms/*.json       : 중급 방 원고 (책 make_book_ms2.py 가 만든 꼴)
- content/roster99.json   : 창업자 99명 명단 (열린 방과 이름이 같으면 열린 방이 앞선다)
- content/reading.json    : 초급 서문 등 읽을거리
"""
import json, glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORM = {'PREP': 'prep', 'AHWA': 'aha', 'AWHA': 'aha', 'CRIB': 'crib'}
KO = {'프렙': 'prep', '아하': 'aha', '크립': 'crib'}
BOOK6 = ['hassabis', 'choi', 'chung', 'slat', 'leebc', 'ando']          # 초급 책에 실린 여섯 명
ORDER = BOOK6 + ['shin', 'jobs', 'dyson', 'khan', 'perkins', 'koo']
load = lambda p: json.load(open(p, encoding='utf-8'))


def elem(d):
    b, e = d.get('book', {}), d['elem']
    inbook = d['id'] in BOOK6
    return dict(
        id=d['id'], level='elem', form=FORM[d['form']], name=d['name'], short=d.get('short', d['name']),
        company=d['company'], year=str(d['year']), country=d['country'], field=b.get('field', d.get('field', '')),
        title=d['title']['elem']['main'], sub=d['title']['elem']['sub'], oneliner=b.get('oneliner', ''),
        page=b.get('page') if inbook else None,
        pre=b.get('pre'), words=b.get('words', []), story=e['story'], timeline=b.get('timeline', []),
        know=b.get('know'), talk=b.get('adult', []), qs=b.get('qs', []), cells=e['cells'],
        real=b.get('real', ''), fixed=b.get('fixed', ''), more=b.get('more', ''), game=b.get('game'),
        blocks=[dict(cell=b['cell'], right=b['right'], trap=b['trap'], why=b.get('trapWhy', '')) for b in e.get('blocks', [])],
        sift=[{'text': s['text'], 'left': bool(s['fact'])} for s in e['sift']], siftNote='',
        monk=d.get('scaleNote', {}).get('elem', ''),
        choose=dict(chosen=e['choose']['chosen'], dropped=e['choose']['dropped'], why=d['choose']['elem'].get('why', ''), loss=''),
        src=b.get('src', []))


def ms(d):
    return dict(
        id=d['id'], level='ms', form=FORM[d['form']], name=d['name'], short=d.get('short', d['name']),
        company=d['company'], year=str(d['year']), country=d['country'], field=d.get('field', ''),
        title=d['title']['main'], sub=d['title']['sub'], oneliner=d.get('oneliner', ''), page=d.get('page'),
        pre={'q': d['pre']['q'], 'options': []}, words=d['words'], story=d['story'], timeline=d['timeline'],
        know=d['know'], talk=d['adult'], qs=d['qs'], rebutQ=d['rebutQ'], rebuts=d['rebuts'], cells=d['cells'],
        real=d['real'], fixed=d['fixed'], more=d['more'], game=d['game'],
        sift=[{'text': s['text'], 'left': bool(s['fact'])} for s in d['sift']], siftNote=d.get('siftNote', ''),
        monk=d['monk'], wonhyo=d['wonhyo'], choose=d['choose'], src=d['src'])


def main():
    rooms = {}
    for p in glob.glob(os.path.join(ROOT, 'content/founders/*.json')):
        r = elem(load(p)); rooms[r['id']] = r
    for p in glob.glob(os.path.join(ROOT, 'content/ms/*.json')):
        r = ms(load(p)); rooms[r['id']] = r
    # 열린 방 다음에는 99명 명단(1~4차) 순서를 따른다
    key0 = lambda n: re.sub(r'[\s·]', '', n)
    rank = {key0(f['name']): k for k, f in enumerate(load(os.path.join(ROOT, 'content/roster99.json'))['founders'])}
    order = [i for i in ORDER if i in rooms] + sorted((i for i in rooms if i not in ORDER), key=lambda i: (rank.get(key0(rooms[i]['name']), 999), i))
    for r in rooms.values():
        assert len(r['cells']) == 4 and len(r['sift']) == 4 and r['story'], r['id']
    key = lambda n: re.sub(r'[\s·]', '', n)
    opened = {key(r['name']) for r in rooms.values()}
    roster = [dict(round=f['round'], name=f['name'], co=f['co'], form=KO.get(f['form'], ''), title=f['title'] or '', sub=f['sub'] or '')
              for f in load(os.path.join(ROOT, 'content/roster99.json'))['founders'] if key(f['name']) not in opened]
    rd = load(os.path.join(ROOT, 'content/reading.json'))
    # 사이트에서는 '왜 이 시리즈인가'와 '왜 말하기인가'를 '왜 BALANCE 3인가' 하나로 묶는다 (책 원고는 그대로 둔다)
    secs, merged = [], None
    for sec in rd['sections']:
        if sec['title'] == '왜 이 시리즈인가':
            merged = dict(title='왜 BALANCE 3인가', html=sec['html']); secs.append(merged)
        elif sec['title'] == '왜 말하기인가' and merged:
            merged['html'] += '<h3>왜 말하기인가</h3>' + sec['html']
        else:
            secs.append(sec)
    rd['sections'] = secs
    data = dict(order=order, rooms=rooms, roster=roster, reading=rd, readingMs=load(os.path.join(ROOT, 'content/reading_ms.json')))
    out = os.path.join(ROOT, 'public/data.js')
    open(out, 'w', encoding='utf-8').write('window.B3DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('방', len(rooms), order, '· 명단(조사 중)', len(roster), '·', os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    main()
