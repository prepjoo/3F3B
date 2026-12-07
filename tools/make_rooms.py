"""짧게 적은 창업자 원고(tools/specs/*.py)를 앱의 방 원고(content/founders/<id>.json)로 펼친다.
실행: python3 tools/make_rooms.py            (specs 폴더의 모든 원고)
      python3 tools/make_rooms.py google lego (몇 명만)

원고 한 명 = dict 하나. 꼭 지킬 것
- 창업자의 말을 지어내지 않는다. 이야기의 사실은 sources에 적은 기록에 있어야 한다.
- cells의 밑줄(<u>…</u>)은 삼장법사가 보탠 곳이다. added에 (칸, 밑줄 글, 왜)를 꼭 적는다.
- 블록의 정답 문장은 밑줄을 뺀 문장(삼장법사가 고치기 전 문장)으로 자동으로 만든다.
"""
import json, os, re, sys, glob, runpy

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCALE = {'PREP': '사실과 생각', 'AHWA': '이해와 행동', 'CRIB': '손실과 이익'}
PANS = {'PREP': ['사실', '생각'], 'AHWA': ['이해', '행동'], 'CRIB': ['손실', '이익']}
ROOTCELL = {'PREP': '프렙 결론(주장)', 'AHWA': '아하 결론(행동 제안)', 'CRIB': '크립 결론(아이디어)'}
PART = {'PREP': 1, 'AHWA': 2, 'CRIB': 3}


def unmark(c):
    """밑줄 부분을 뺀 문장 = 고치기 전 문장"""
    t = re.sub(r'\s*<u>.*?</u>\s*', ' ', c)
    t = re.sub(r'\s+([,.?!])', r'\1', t)
    return re.sub(r'\s{2,}', ' ', t).strip()


def expand(s):
    f = s['form']
    cells = s['cells']
    added = [dict(cell=a[0], text=a[1], scale=SCALE[f], why=a[2]) for a in s.get('added', [])]
    for a in added:
        assert f'<u>{a["text"]}</u>' in cells[a['cell']], (s['id'], a['text'])
    blocks = []
    for i, (trap, why) in enumerate(s['traps']):
        blocks.append(dict(cell=i, right=s.get('rough', {}).get(i, unmark(cells[i])), trap=trap, trapWhy=why))
    opts = [s['dropped']] + list(s['others'])
    return {
        'id': s['id'], 'name': s['name'], 'short': s['short'], 'josa': s.get('josa', '이'),
        'company': s['company'], 'year': s['year'], 'country': s['country'], 'field': s['field'],
        'part': PART[f], 'form': f, 'no': s.get('no', 0),
        'scales': {'form': SCALE[f], 'extra': '고른 것과 버린 것'}, 'pans': PANS[f],
        'title': {'elem': {'main': s['title'], 'sub': s['sub']}, 'ms': {'main': s['title'], 'sub': s['sub']},
                  'root': ROOTCELL[f], 'opening': s.get('opening', '장면')},
        'idea': {'elem': s['idea']}, 'scaleNote': {'elem': s['note']},
        'sources': [u for _, u in s['src']],
        'elem': {
            'story': [{'title': t, 'text': x} for t, x in s['story']],
            'cells': cells, 'added': added,
            'sift': [{'text': t, 'fact': bool(b)} for t, b in s['sift']],
            'choose': {'chosen': s['chosen'], 'dropped': s['dropped']},
            'blocks': blocks,
        },
        'choose': {'elem': {'q': f"{s['short']}{s.get('josa', '이')} 고르지 않은 길은 무엇일까요?", 'options': opts, 'answer': 0, 'why': s['choose_why']}},
        'adult': {'elem34': s['adult'], 'elem56': s['adult'][1:], 'ms': []},
        'levels': {'elem': '초급'},
        'book': {
            'oneliner': s['oneliner'], 'words': [list(w) for w in s['words']], 'qs': [list(q) for q in s['qs']],
            'real': s['real'], 'fixed': s['fixed'], 'adult': s['adult'], 'src': [list(x) for x in s['src']],
            'field': s['field'], 'know': list(s['know']), 'pre': {'q': s['pre'][0], 'options': list(s['pre'][1])},
            'more': s.get('more', ''), 'timeline': [list(t) for t in s.get('timeline', [])], 'game': list(s['game']) if s.get('game') else None,
        },
    }


GAMES = [
    ['빠진 칸 맞히기', '한 사람이 네 칸 가운데 한 칸을 일부러 빼고 말해요. 듣는 사람은 어느 칸이 빠졌는지 맞히고, 그 칸을 채워 다시 말해 줘요.'],
    ['30초 릴레이', '네 사람이 한 칸씩 맡아 차례로 말해요. 앞사람의 말을 이어받아 30초 안에 네 칸을 끝내 보세요.'],
    ['저울 맞히기', '한 사람이 문장 하나를 말하면, 나머지는 그 문장이 어느 접시에 올라가는지 손으로 가리켜요. 왼손은 왼쪽 접시, 오른손은 오른쪽 접시예요.'],
]


def main(only):
    out = []
    for p in sorted(glob.glob(os.path.join(ROOT, 'tools/specs/*.py'))):
        for k, s in enumerate(runpy.run_path(p)['ROOMS']):
            if only and s['id'] not in only: continue
            s.setdefault('game', GAMES[len(out) % len(GAMES)])
            d = expand(s)
            fn = os.path.join(ROOT, 'content/founders', d['id'] + '.json')
            json.dump(d, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            out.append(d['id'])
    print('방', len(out), out)


if __name__ == '__main__':
    main(sys.argv[1:])
