"""중급 책 원고(make_book_ms2.py)의 서문과 원효대사 쪽을 content/reading_ms.json 으로 옮긴다.
실행: python3 tools/reading_ms.py <책 만드는 폴더>   (make_book_ms2.py 와 ms2_content.py 가 있는 곳)"""
import re, json, types, sys, os, importlib.util
B = sys.argv[1]
src = open(os.path.join(B, 'make_book_ms2.py'), encoding='utf-8').read()
code = src[src.index("DIFF = tbl("):src.index("V.flow('서문'")]
def tbl(head, rows, widths=None, fs=None): return '<table><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table>'
M = lambda t: '\x00' + t + '\x00'
strip = lambda t: re.sub(r' style="[^"]*"', '', t)
spec = importlib.util.spec_from_file_location('c', os.path.join(B, 'ms2_content.py')); C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
ns = dict(tbl=tbl, C=C, NAVY='', GOLD='', FW={'프렙': [0, 0, '']}, K=lambda x: x,
          V=types.SimpleNamespace(nm=lambda k: {'프렙': '프렙 PREP', '아하': '아하 AWHA', '크립': '크립 CRIB'}[k]),
          h1=lambda t, k=None, c=None: M('답을 받는 시대, 답을 지키는 말이 필요합니다'), hwhy=M, h2=lambda t, c=None: M(t),
          p=lambda t, fs=None: f'<p>{t}</p>', pull=lambda t, c=None: f'<blockquote>{t}</blockquote>',
          eg=lambda a, t, c=None: f'<p><b>{a}.</b> {t}</p>', box=lambda t, bg=None, fs=None: f'<p>{strip(t)}</p>',
          ul=lambda items, fs=None: '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>')
exec(code, ns)
parts = ''.join(ns['PREFACE']).split('\x00')
secs = [{'title': parts[i], 'html': parts[i + 1]} for i in range(1, len(parts) - 1, 2)]
w = src[src.index("YEARS = tbl("):src.index("V.flow('원효대사'")]
years = eval(w[w.index('tbl('):w.index('WONHYO = [')].strip(), dict(tbl=tbl))
html = ''
for m in re.finditer(r"(K\(h2\('([^']+)'|p\('((?:[^'\\]|\\.)*)', 16\)|YEARS,)", w):
    html += f'<h3>{m.group(2)}</h3>' if m.group(2) else (f'<p>{m.group(3)}</p>' if m.group(3) else years)
html = html.replace(' 원효대사가 나오는 곳은 그가 걸친 가사와 같은 청록빛으로 표시했다.', '')
html += '<h3>원효대사에게 배우는 반론의 세 가지 규칙</h3><ul><li><b>같은 규칙으로 따진다.</b> 상대가 쓴 틀 그대로, 주장과 근거와 사례를 놓고 따진다.</li><li><b>사람이 아니라 주장을 향한다.</b> 따지는 것은 흠잡기가 아니다. 주장이 정말 단단한지 확인하는 일이다.</li><li><b>가장 센 반론을 고른다.</b> 약한 반론을 이기는 것으로는 말이 단단해지지 않는다.</li></ul>'
secs.append({'title': '반론의 길잡이, 원효대사', 'html': html})
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'content/reading_ms.json')
json.dump({'source': '중급 1차본 서문과 ‘반론의 길잡이, 원효대사’', 'sections': secs}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in secs: print(s['title'], len(s['html']))
