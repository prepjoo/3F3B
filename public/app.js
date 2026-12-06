/* BALANCE 3 · 삼지작법으로 창업자처럼 말하기
   서버 없는 정적 사이트. 원고는 data.js(tools/build.py 가 만듦), 기록은 localStorage 'b3-v1'. */
(function () {
'use strict';
var D = window.B3DATA, app = document.getElementById('app');
var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

var FORMS = {
  prep: { ko: '프렙', en: 'PREP', say: '믿게 하는 말', ask: '“왜 그렇게 생각해?”', use: '내 생각이 옳다고 말할 때', scale: '사실과 생각', pans: ['사실', '생각'], panNote: ['누가 확인해도 같은 것', '사람마다 다를 수 있는 것'], icon: 'palgye', mate: '저팔계', flow: '결론 → 근거 → 사례 → 다시 결론',
    cells: { elem: ['결론(주장)', '근거', '증명(사례)', '결론(다시 주장)'], ms: ['P 결론', 'R 근거', 'E 사례', 'P 다시 결론'] }, starts: ['나는', '왜냐하면', '예를 들면', '그래서'],
    check: { elem: '내 증명 칸에 누가 확인해도 같은 사실이 있어요', ms: '사례 칸에 누가 확인해도 같은 사실이 있다' } },
  aha: { ko: '아하', en: 'AWHA', say: '움직이게 하는 말', ask: '“그래서 나는 뭘 하면 돼?”', use: '상대에게 할 일을 권할 때', scale: '이해와 행동', pans: ['이해', '행동'], panNote: ['듣는 사람이 알게 되는 것', '듣는 사람이 하게 되는 것'], icon: 'ogong', mate: '손오공', flow: '행동 → 이유 → 방법 → 다시 행동',
    cells: { elem: ['결론(행동 제안)', '이유', '방법', '결론(행동 요청)'], ms: ['A 행동', 'W 이유', 'H 방법', 'A 다시 행동'] }, starts: ['', '왜냐하면', '이렇게 하면', '그러니'],
    check: { elem: '내 마지막 칸에 언제, 무엇을 할지 있어요', ms: '마지막 칸에 시점과 첫걸음이 있다' } },
  crib: { ko: '크립', en: 'CRIB', say: '귀 기울이게 하는 말', ask: '“그게 왜 문제야?”', use: '문제를 찾아서 알릴 때', scale: '손실과 이익', pans: ['손실', '이익'], panNote: ['그대로 두면 잃는 것', '바꾸면 얻는 것'], icon: 'ojeong', mate: '사오정', flow: '상황 → 손실 → 아이디어 → 이익',
    cells: { elem: ['문제 상황', '손실 근거', '결론(아이디어)', '이익 근거'], ms: ['C 상황', 'R 손실', 'I 아이디어', 'B 이익'] }, starts: ['지금', '그대로 두면', '그래서', '그러면'],
    check: { elem: '내 손실 칸에 듣는 사람이 잃는 것이 있어요', ms: '손실 칸에 듣는 사람이 잃는 것이 사실 그대로 있다' } }
};
var LV = { elem: { ko: '초급', act: '고르기' }, ms: { ko: '중급', act: '반박에 답하기' } };
var STEPS = [['read', '읽기'], ['find', '찾기'], ['compare', '견주기'], ['weigh', '달기'], ['speak', '말하기'], ['keep', '남기기']];
var NUM = ['①', '②', '③', '④'];

/* ---------- 기록 ---------- */
var S; try { S = JSON.parse(localStorage.getItem('b3-v1')) || {}; } catch (e) { S = {}; }
S.rooms = S.rooms || {}; S.growth = S.growth || {};
var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem('b3-v1', JSON.stringify(S)); } catch (e) {} }, 250); }
function rs(id) { var r = S.rooms[id]; if (!r) { r = S.rooms[id] = {}; } r.done = r.done || {}; return r; }
function gp(o, path) { var p = path.split('.'); for (var i = 0; i < p.length; i++) { if (o == null) return ''; o = o[p[i]]; } return o == null ? '' : o; }
function sp(o, path, v) { var p = path.split('.'); for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] == null || typeof o[p[i]] !== 'object') o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
var CUR = null; // 지금 열린 방 id
function ta(k, ph, rows) { return '<textarea data-k="' + k + '" rows="' + (rows || 2) + '" placeholder="' + h(ph || '') + '">' + h(gp(rs(CUR), k)) + '</textarea>'; }
function fld(label, k, ph, rows) { var id = 'f-' + k.replace(/\./g, '-'); return '<div class="field"><label for="' + id + '">' + label + '</label>' + ta(k, ph, rows).replace('<textarea ', '<textarea id="' + id + '" ') + '</div>'; }

/* ---------- 조각 ---------- */
function monk(t) { return '<div class="say"><img src="img/samjang_icon.png" alt=""><div><b>삼장법사</b><br>' + t + '</div></div>'; }
function won(t) { return '<div class="say won"><img src="img/wonhyo_icon.png" alt=""><div><b>원효대사</b><br>' + t + '</div></div>'; }
function roomCard(r) {
  var f = FORMS[r.form], st = S.rooms[r.id], n = st && st.done ? Object.keys(st.done).length : 0;
  return '<a class="card ' + r.form + '" href="#/room/' + r.id + '"><div class="meta"><span class="fc">' + f.say + ' · ' + f.ko + '</span><span>' + LV[r.level].ko + (r.page ? ' · 책 ' + r.page + '쪽' : '') + '</span></div>' +
    '<div class="nm">' + h(r.name) + ' <span class="mute" style="font-weight:400">· ' + h(r.company) + '</span></div><div class="tt">' + h(r.title) + '</div><div class="sb">' + h(r.sub) + '</div>' +
    (n ? '<div class="small fc" style="font-weight:700">' + (n >= 6 ? '도장 받음' : n + ' / 6 걸음') + '</div>' : '') + '</a>';
}
function bookForm() {
  return '<form class="inline" data-form="book"><div class="field"><label for="bk-lv">단계</label><select id="bk-lv" name="lv"><option value="elem">초급</option><option value="ms">중급</option></select></div>' +
    '<div class="field"><label for="bk-pg">쪽 번호</label><input id="bk-pg" name="pg" type="number" inputmode="numeric" min="1" max="200" placeholder="예: 19" required></div>' +
    '<button class="btn" type="submit">이어 하기</button></form><p class="small mute" id="bk-msg" role="status" style="margin-top:10px"></p>';
}
function lookup(lv, pg) {
  var off = ['read', 'read', 'read', 'find', 'compare', 'compare', 'weigh', 'speak', 'speak', 'keep'];
  for (var i = 0; i < D.order.length; i++) { var r = D.rooms[D.order[i]]; if (r.level === lv && r.page && pg >= r.page && pg < r.page + 10) return '#/room/' + r.id + '/' + off[pg - r.page]; }
  return null;
}

/* ---------- 저울 체험 ---------- */
var DEMOS = [
  { form: 'prep', said: '“우리 반 급식은 맛없어.”', L: ['', '반찬이 사흘째 같았다.'], R: ['맛없다.', '맛없다.'], before: '“그건 네 생각이지.”', after: '“사흘째였구나. 그건 몰랐네.”', m0: '사실 접시가 비었네. 듣는 사람은 생각만 듣고 넘길 걸세.', m1: '두 접시가 다 찼네. 생각은 결론 칸에, 사실은 사례 칸에 놓으면 프렙이 된다네.' },
  { form: 'aha', said: '“강아지랑 산책하면 기분이 좋아진대요. 강아지를 키우면 좋겠어요.”', L: ['강아지와 산책하면 기분이 좋아진다.', '강아지와 산책하면 기분이 좋아진다.'], R: ['', '이번 토요일 아침 10시에 동물 보호소에 같이 가 주세요.'], before: '“그렇구나, 알았어.”', after: '“토요일 10시? 좋아, 같이 가 보자.”', m0: '알아듣기는 했지만 할 일이 없네. 말이 이해에서 멈췄다네.', m1: '무엇을, 언제 할지가 올라갔네. 이제 사람이 움직인다네.' },
  { form: 'crib', said: '“쓰레기통을 큰 걸로 바꿔 주세요.”', L: ['', '쓰레기통이 점심마다 넘쳐서 청소가 날마다 10분씩 늦게 끝나요.'], R: ['', '큰 통으로 바꾸면 청소가 제시간에 끝나요.'], before: '“지금 것도 괜찮은데?”', after: '“10분씩이나? 그럼 바꿔 보자.”', m0: '두 접시가 모두 비었네. 듣는 사람은 이것이 왜 문제인지 모른다네.', m1: '잃는 것으로 귀를 열고, 얻는 것으로 마음을 움직였네. 잃는 것은 사실 그대로만 말하시게.' }
];
var demoOn = {};
function demo(i) {
  var d = DEMOS[i], f = FORMS[d.form], on = demoOn[i] ? 1 : 0;
  var pan = function (side, v) { return '<div class="pan ' + (v ? '' : 'empty') + '"><h4>' + f.pans[side] + ' · ' + f.panNote[side] + '</h4><div class="v">' + (v ? '“' + h(v) + '”' : '<span class="mute" style="font-weight:400">비어 있어요</span>') + '</div></div>'; };
  return '<div class="panel ' + d.form + '"><div class="small" style="font-weight:900;color:var(--c)">' + f.scale + ' 저울 · ' + f.say + '</div><div style="font-size:18px;font-weight:900;margin:6px 0 12px">' + d.said + '</div>' +
    '<div class="pans">' + pan(0, d.L[on]) + pan(1, d.R[on]) + '</div><div style="margin:12px 0;font-size:15.5px"><b>듣는 사람</b>　' + (on ? d.after : d.before) + '</div>' + monk(on ? d.m1 : d.m0) +
    '<div class="row" style="margin-top:14px"><button class="btn sm" data-act="demo" data-i="' + i + '" data-v="1"' + (on ? ' disabled' : '') + '>빈 접시 채우기</button><button class="btn ghost sm" data-act="demo" data-i="' + i + '" data-v="0">처음으로</button></div></div>';
}

/* ---------- 홈 ---------- */
function home() {
  var talks = ['prep', 'aha', 'crib'].map(function (k) { var f = FORMS[k]; return '<a class="card talk ' + k + '" href="#/library/' + k + '"><div class="row"><img class="ic" src="img/' + f.icon + '_icon.png" alt=""><div><div class="small fc" style="font-weight:700">' + f.ko + ' ' + f.en + ' · ' + f.mate + '와 함께</div><div style="font-size:21px;font-weight:900">' + f.say + '</div></div></div><div class="q">' + f.ask + '</div><div style="font-size:15px">' + f.use + '. ' + f.flow + '</div><div class="small mute" style="font-weight:700">' + f.scale + ' 저울</div></a>'; }).join('');
  var steps = ['내 생각을 먼저 적고 장면을 읽는다', '질문을 따라 네 칸을 찾는다', '다듬은 네 칸과 견주고 다시 말한다', '저울에 달고, 고른 것과 버린 것을 본다', '내 것을 네 칸으로 짜서 소리 내어 말한다', '카드에 남겨 다음에 꺼내 쓴다'];
  var last = lastRoom();
  return '<div class="wrap hero"><div class="txt"><div class="kick">삼지작법으로 창업자처럼 말하기</div><h1>답이 흔해진 시대,<br>남는 것은 ‘자기 말’입니다</h1>' +
    '<p>인공지능이 답을 대신 써 주는 시대입니다. 마주 앉아 받는 “왜 그렇게 생각해?”에는 나만 답할 수 있습니다. 창업자의 실제 장면을 네 칸으로 읽고, 내 생각을 내 말로 말해 봅니다.</p>' +
    '<div class="cta">' + (last ? '<a class="btn" href="#/room/' + last.id + '">' + h(last.short) + '의 방 이어 하기</a>' : '<a class="btn" href="#try">30초로 먼저 해 보기</a>') + '<a class="btn ghost" href="#levels">내 단계 고르기</a></div>' +
    '<p class="small mute" style="margin-top:16px;font-size:14px">가입 없이 바로 시작합니다. 기록은 이 기기에 남습니다.</p></div>' +
    '<div class="pic"><img class="a" src="img/samjang.png" alt="양팔저울을 든 삼장법사"><img class="b" src="img/wonhyo.png" alt="거울을 든 원효대사"></div></div>' +
    '<section class="band" id="try"><div class="wrap in"><div class="l"><div class="kick">30초 체험</div><h2>이 말은 왜 안 통할까요?</h2><p>저울은 점수를 매기지 않습니다. 어느 접시가 비었는지만 알려 줍니다. 빈 접시를 채우면 같은 말이 믿을 만한 말이 됩니다.</p><p><a href="#/scale" style="color:#fff;text-decoration:underline;font-weight:700">세 저울 모두 해 보기 →</a></p></div><div class="r" id="demo0">' + demo(0) + '</div></div></section>' +
    '<section class="wrap sec"><h2>지금 하고 싶은 말은 어느 쪽인가요?</h2><p class="lead">듣는 사람이 속으로 묻는 질문이 다르면, 말하는 순서가 달라집니다. 세 틀 모두 네 칸입니다.</p><div class="grid">' + talks + '</div></section>' +
    '<section class="wrap sec" id="levels"><h2>학년이 아니라 단계로 고릅니다</h2><p class="lead">같은 틀과 같은 저울을 쓰고, 단계가 오를수록 스스로 하는 몫과 듣는 사람이 넓어집니다. 단계를 바꿔도 기록은 그대로 남습니다.</p><div class="grid">' +
    '<div class="card lvcard lv-elem"><div class="k">초급 · 고르기</div><div class="p">내 생각을 내 말로 설명하는 아이로</div><div style="font-size:15px">두 가지 중 하나를 고르고 까닭을 붙여 <b>30초</b>로 말합니다. 듣는 사람은 가족·친구 한 명. 남는 것은 <b>경험카드</b>.</div><div class="small mute">책의 창업자 6명 + 서재의 방 4개</div><a class="btn" href="#/library/all/elem">초급 방 보기</a></div>' +
    '<div class="card lvcard lv-ms"><div class="k">중급 · 반박에 답하기</div><div class="p">근거로 설득하고, 반박에 답한다</div><div style="font-size:15px">선택지를 스스로 만들고, 가장 센 반론에 답합니다. <b>1분</b> 말하고 30초로 답하기. 남는 것은 <b>반박 카드</b>. 원효대사가 반대쪽 접시를 맡습니다.</div><div class="small mute">1부 프렙 2명 공개 · 2부와 3부는 준비 중</div><a class="btn" href="#/library/all/ms">중급 방 보기</a></div>' +
    '<div class="card lvcard lv-adv"><div class="k">고급 · 직접 설득하기</div><div class="p">면접에서 내 경험을 내 말로 증명하는 사람으로</div><div style="font-size:15px">크립 → 프렙 → 아하를 한 흐름으로 이어 <b>3분</b>으로 설득합니다. 듣는 사람은 면접관. 다섯 저울로 답변을 고칩니다.</div><div class="small mute">기획 단계 · 준비 중</div><span class="btn ghost" aria-disabled="true" style="border-color:#8a8a8a;color:#595959;cursor:default">준비 중</span></div></div></section>' +
    '<section class="wrap sec"><h2>창업자 한 명, 여섯 걸음</h2><p class="lead">읽기 전에 내 생각을 먼저 적고, 끝에서 다시 말합니다. 처음 한 말과 다시 한 말을 나란히 보면 무엇이 달라졌는지 보입니다.</p><div class="grid six">' +
    steps.map(function (t, i) { return '<div class="card step6" style="padding:16px"><b>' + (i + 1) + ' ' + STEPS[i][1] + '</b><div>' + t + '</div></div>'; }).join('') + '</div></section>' +
    '<section class="wrap sec"><div class="row" style="justify-content:space-between"><h2>지금 열려 있는 창업자의 방</h2><a href="#/library" style="font-weight:700;padding:10px 0">창업자 서재 전체 보기 →</a></div><div class="grid">' + D.order.slice(0, 8).map(function (id) { return roomCard(D.rooms[id]); }).join('') + '</div></section>' +
    '<section class="wrap sec"><div class="two" style="margin-top:0"><div class="box" id="book"><div class="kick">책에서 왔어요</div><h2>책 쪽 번호를 넣으면<br>그 방, 그 단계로 바로 갑니다</h2><div style="margin-top:16px">' + bookForm() + '</div><p class="small" style="margin-top:8px;color:#404040">책이 없어도 모든 단계를 할 수 있습니다.</p></div>' +
    '<div class="box w"><div class="kick">부모·선생님께</div><h2>“틀렸어” 대신<br>“둘째 칸이 비었네”</h2><ul><li>창업자의 말은 지어내지 않습니다. 기록에 있는 말만 쓰고 출처를 답니다.</li><li>삼장법사가 고친 곳은 밑줄로 구분합니다.</li><li>인물을 평가하지 않습니다. 말로 옮긴 장면만 다룹니다.</li><li>인공지능에게 묻는 단계는 만 13세 미만이면 어른과 함께 합니다.</li></ul><a href="#/guide" style="display:inline-block;margin-top:10px;padding:10px 0;font-weight:700">함께 읽는 법 →</a></div></div></section>';
}
function lastRoom() { var best = null, t = 0; for (var id in S.rooms) { var r = S.rooms[id]; if (D.rooms[id] && r.at > t && Object.keys(r.done || {}).length < 6) { t = r.at; best = D.rooms[id]; } } return best; }
function nextStep(id) { var d = rs(id).done; for (var i = 0; i < 6; i++) if (!d[STEPS[i][0]]) return STEPS[i][0]; return 'keep'; }

/* ---------- 서재 ---------- */
var LF = { form: 'all', lv: 'all', q: '' };
function library() {
  var forms = [['all', '전체'], ['prep', '믿게 하는 말 · 프렙'], ['aha', '움직이게 하는 말 · 아하'], ['crib', '귀 기울이게 하는 말 · 크립']], lvs = [['all', '전체'], ['elem', '초급'], ['ms', '중급'], ['wait', '조사 중']];
  var q = LF.q.trim().toLowerCase(), hit = function (s) { return !q || s.toLowerCase().indexOf(q) >= 0; };
  var open = D.order.map(function (id) { return D.rooms[id]; }).filter(function (r) { return (LF.form === 'all' || r.form === LF.form) && (LF.lv === 'all' || r.level === LF.lv) && hit(r.name + r.company + r.title); });
  var wait = (LF.lv === 'all' || LF.lv === 'wait') ? D.roster.filter(function (r) { return (LF.form === 'all' || r.form === LF.form) && hit(r.name + r.co + r.title); }) : [];
  var pills = function (list, key) { return list.map(function (x) { return '<button class="pill" data-act="lf" data-key="' + key + '" data-v="' + x[0] + '" aria-pressed="' + (LF[key] === x[0]) + '">' + x[1] + '</button>'; }).join(''); };
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">창업자 서재</h1><p class="lead" style="font-size:17px">처음으로 설명해야 했던 사람들의 장면입니다. 창업자 본인의 말이 기록으로 확인된 방만 열고, 나머지는 ‘조사 중’으로 둡니다.</p>' +
    '<div class="row" style="margin-top:22px;gap:10px 22px"><div class="row"><b class="small">어떤 말</b>' + pills(forms, 'form') + '</div><div class="row"><b class="small">단계</b>' + pills(lvs, 'lv') + '</div></div>' +
    '<div class="field" style="max-width:340px;margin-top:14px"><label for="lq">이름·회사로 찾기</label><input id="lq" type="text" data-lq value="' + h(LF.q) + '" placeholder="예: 교보문고"></div>' +
    '<p class="small mute" role="status" style="margin-top:14px">열린 방 ' + open.length + '개' + (wait.length ? ' · 조사 중 ' + wait.length + '명' : '') + '</p>' +
    '<div class="grid" style="margin-top:12px">' + open.map(roomCard).join('') + '</div>' +
    (wait.length ? '<h2 style="margin-top:44px;font-size:22px;font-weight:900;color:var(--navy)">조사 중인 창업자</h2><p class="lead" style="font-size:15px">제목은 가안입니다. 본인의 발언으로 확인하기 전에는 이야기를 싣지 않습니다.</p><div class="grid" style="margin-top:14px">' +
      wait.map(function (r) { var f = FORMS[r.form]; return '<div class="card wait ' + (r.form || '') + '"><div class="meta"><span class="fc">' + (f ? f.say + ' · ' + f.ko : '틀은 조사 뒤에 정함') + '</span><span>' + h(r.round) + ' · 조사 중</span></div><div class="nm">' + h(r.name) + ' <span class="mute" style="font-weight:400">· ' + h(r.co) + '</span></div><div class="tt" style="font-size:17px">' + h(r.title) + '</div><div class="sb">' + h(r.sub) + '</div></div>'; }).join('') + '</div>' : '') +
    (!open.length && !wait.length ? '<p style="margin-top:20px">조건에 맞는 창업자가 없습니다. 거르기를 ‘전체’로 바꿔 보세요.</p>' : '') + '</section>';
}

/* ---------- 방 ---------- */
function room(id, step) {
  var r = D.rooms[id]; if (!r) return notFound();
  CUR = id; var st = rs(id); st.at = Date.now(); save();
  var f = FORMS[r.form], ms = r.level === 'ms', C = f.cells[r.level], si = 0;
  STEPS.forEach(function (s, i) { if (s[0] === step) si = i; });
  var T = function (a, b) { return ms ? b : a; };
  var firstSay = st.pre && (st.pre.pick || st.pre.why) ? h((st.pre.pick ? st.pre.pick + ' ' : '') + (st.pre.why ? T('왜냐하면 ', '왜냐하면 ') + st.pre.why : '')) : '';
  var side = '<aside class="side"><div class="card ' + r.form + '" style="padding:18px"><div class="small fc" style="font-weight:700">' + f.ko + ' · ' + h(r.company) + ' · ' + h(r.year) + '년</div><div class="nm">' + h(r.name) + '</div><div class="tt">' + h(r.title) + '</div><div class="sb">' + h(r.sub) + (r.page ? ' · ' + LV[r.level].ko + ' 책 ' + r.page + '~' + (r.page + 9) + '쪽' : '') + '</div><div><span class="tag lv-' + r.level + '">' + LV[r.level].ko + ' · ' + LV[r.level].act + '</span></div></div>' +
    '<nav class="steps ' + r.form + '" aria-label="여섯 단계">' + STEPS.map(function (s, i) { return '<a href="#/room/' + id + '/' + s[0] + '"' + (i === si ? ' class="on" aria-current="step"' : '') + '><span>' + (i + 1) + ' ' + s[1] + '</span><span class="d">' + (st.done[s[0]] ? '마침' : '') + '</span></a>'; }).join('') + '</nav>' +
    (firstSay && si > 0 ? '<div class="first"><b>처음 내 말</b><div>“' + firstSay + '”</div></div>' : '') + '</aside>';
  var body = [stepRead, stepFind, stepCompare, stepWeigh, stepSpeak, stepKeep][si](r, st, f, C, ms, T);
  var prev = si > 0 ? '<a class="btn ghost" href="#/room/' + id + '/' + STEPS[si - 1][0] + '">← ' + si + ' ' + STEPS[si - 1][1] + '</a>' : '<a class="btn ghost" href="#/library">← 서재</a>';
  var next = si < 5 ? '<a class="btn" data-done="' + STEPS[si][0] + '" href="#/room/' + id + '/' + STEPS[si + 1][0] + '">' + (si + 2) + ' ' + STEPS[si + 1][1] + T('로 가요', '로') + ' →</a>' : '<a class="btn" data-done="keep" href="#/record">저장하고 도장 받기</a>';
  return '<div class="wrap room ' + r.form + '">' + side + '<div class="main">' + body + '<div class="navrow">' + prev + '<span class="small mute">적은 것은 자동으로 이 기기에 남습니다</span>' + next + '</div>' +
    '<div class="src">이야기 출처: ' + r.src.map(function (s) { return '<a href="' + h(s[1]) + '" target="_blank" rel="noopener">' + h(s[0]) + '</a>'; }).join(' · ') + '<br>견주기의 밑줄은 삼장법사가 교육용으로 고친 곳이며, 창업자가 실제로 한 말이 아닙니다.</div></div></div>';
}
function stepRead(r, st, f, C, ms, T) {
  var pre;
  if (ms) {
    pre = '<p>' + h(r.pre.q) + '</p><p class="small mute">보기는 주지 않는다. 내 선택지를 직접 만든다.</p>' + [0, 1, 2].map(function (i) { return fld(NUM[i] + ' 내 선택지', 'pre.opts.' + i, '', 1); }).join('') + fld('나는 무엇을 고르는가', 'pre.pick', '예: 나는 ②번을 고른다.', 1) + fld('왜냐하면', 'pre.why', '');
  } else if (r.pre && r.pre.options.length) {
    var pick = gp(st, 'pre.pick');
    pre = '<p>' + h(r.pre.q) + '</p><p class="small mute">정답은 없어요. 떠오르는 대로 한두 줄이면 돼요.</p><div class="radio" role="radiogroup" aria-label="내 선택">' + r.pre.options.map(function (o, i) { return '<label><input type="radio" name="prepick" data-k="pre.pick" value="' + h(o) + '"' + (pick === o ? ' checked' : '') + '>' + h(o) + '</label>'; }).join('') + '</div>' + fld('나는 이렇게 생각해. 왜냐하면', 'pre.why', '');
  } else {
    pre = '<p>제목 “' + h(r.title) + '”을 보고 떠오르는 내 생각을 먼저 적어요. 정답은 없어요.</p>' + fld('나는 이렇게 생각해. 왜냐하면', 'pre.why', '');
  }
  return '<div><div class="small mute">' + h(r.company) + ' · ' + h(r.year) + '년 · ' + h(r.country) + (r.field ? ' · ' + h(r.field) : '') + '</div><h1>' + h(r.title) + '</h1><p class="lead">' + h(r.oneliner) + '</p></div>' +
    '<div class="blk tint"><h2>읽기 전에</h2>' + pre + '</div>' +
    (r.words.length ? '<div class="words"><b class="fc">미리 알아 두기</b>　' + r.words.map(function (w) { return '<b>' + h(w[0]) + '</b> ' + h(w[1]); }).join(' · ') + '</div>' : '') +
    '<div class="story">' + r.story.map(function (s, i) { return '<div class="scene"><h3>' + (i + 1) + '. ' + h(s.title) + '</h3><p>' + s.text + '</p></div>'; }).join('') + '</div>' +
    (ms ? '<div class="blk wonb won"><h2>반대쪽 접시 · 받은 반론과 대답</h2><div class="scroll" style="border:0;padding:0;background:transparent"><table><tr><th>반론</th><th>누가</th><th>내놓은 것</th><th>답한 칸</th></tr>' + r.rebuts.map(function (b) { return '<tr><td>' + h(b[0]) + '</td><td>' + h(b[1]) + '</td><td>' + h(b[2]) + '</td><td>' + h(b[3]) + '</td></tr>'; }).join('') + '</table></div></div>' : '') +
    (r.timeline.length ? '<div><b>한눈에 보는 이야기</b><div class="tl" style="margin-top:14px">' + r.timeline.map(function (t) { return '<div><b>' + h(t[0]) + '</b>' + h(t[1]) + '</div>'; }).join('') + '</div></div>' : '') +
    (r.know ? '<div class="blk tint"><h2 class="fc">지식 상자 · ' + h(r.know[0]) + '</h2><p style="font-size:15px">' + h(r.know[1]) + '</p></div>' : '') +
    (r.talk.length ? '<div class="blk"><h2 style="color:var(--aha)">' + T('함께 이야기해요', '함께 이야기하자') + '</h2><ul style="margin:0;padding-left:20px;font-size:15px">' + r.talk.map(function (t) { return '<li>' + h(t) + '</li>'; }).join('') + '</ul></div>' : '');
}
function stepFind(r, st, f, C, ms, T) {
  var qs = r.qs.map(function (q, i) { return '<div class="q"><div class="h"><span class="no">' + (i + 1) + '</span><span>' + h(q[0]) + '</span><span class="tag">' + C[i] + '</span></div><div class="hint">도움말 · ' + h(q[1]) + '</div>' + ta('find.' + i, q[2] ? q[2] + ' …' : '') + '</div>'; }).join('');
  return '<div><h1>' + T('네 칸 찾기', '네 칸과 반론 찾기') + '</h1><p class="lead">' + T('이야기 속 말을 ' + f.ko + ' 네 칸으로 나눠 봐요. 삼장법사의 질문을 하나씩 따라가면 흩어진 조각이 제자리를 찾아요. 답은 내 말로 적어도 괜찮아요.', '이야기 속 말을 ' + f.ko + ' 네 칸으로 나눠 보자. 중급에서는 받은 반론과 그 대답도 찾는다. 다섯째 질문은 원효대사가 묻는다.') + '</p></div>' +
    '<div class="blk">' + qs + '</div>' +
    (ms ? '<div class="blk wonb won"><div class="q"><div class="h"><span class="no">5</span><span>' + h(r.rebutQ[0]) + '</span></div><div class="hint">도움말 · ' + h(r.rebutQ[1]) + '</div>' + ta('find.4', '', 3) + '</div></div>' : '');
}
function stepCompare(r, st, f, C, ms, T) {
  var cells = r.cells.map(function (c, i) { var mine = gp(st, 'find.' + i); return '<div class="cell"><span class="n">' + C[i] + '</span><span class="t">' + c + '</span>' + (mine ? '<span class="mine"><b class="small">내가 찾은 것</b>　' + h(mine) + '</span>' : '') + '</div>'; }).join('');
  var redo = C.map(function (c, i) { return fld(c, 'redo.' + i, f.starts[i] ? f.starts[i] + ' …' : ''); }).join('') + (ms ? '<div class="won" style="display:flex;flex-direction:column;gap:12px">' + fld('<span style="color:var(--won)">예상 반론</span>', 'redo.4', '“그건 아니지 않아?” 다음에 올 말') + fld('<span style="color:var(--won)">반론에 답</span>', 'redo.5', '') + '</div>' : '');
  var first = (gp(st, 'pre.pick') || gp(st, 'pre.why')) ? '<div class="first"><b>처음 내 말</b><div>“' + h((gp(st, 'pre.pick') + ' ' + (gp(st, 'pre.why') ? '왜냐하면 ' + gp(st, 'pre.why') : '')).trim()) + '”</div></div>' : '';
  return '<div><h1>삼장법사의 네 칸과 견주기</h1><p class="lead">' + T('내가 찾은 네 칸과 삼장법사가 다듬은 네 칸을 나란히 놓아 봐요. 똑같지 않아도 괜찮아요. 어디가 같고 어디가 다른지 찾는 것이 목표예요.', '내가 찾은 네 칸과 삼장법사가 다듬은 네 칸을 나란히 놓아 보자. 똑같지 않아도 된다. 어디가 다르고 왜 다른지를 찾는 것이 목표다.') + '</p></div>' +
    '<div class="blk"><h2 class="fc">' + h(r.short) + '의 말을 삼장법사가 다듬은 네 칸</h2><div class="cells">' + cells + '</div><p class="small" style="color:#5C3608"><u>밑줄</u>은 삼장법사가 교육용으로 고친 곳' + T('이에요. 창업자가 실제로 한 말이 아니에요.', '이다. 창업자가 실제로 한 말이 아니다.') + '</p></div>' +
    '<div class="ba"><div><b>실제로 한 일</b>' + h(r.real) + '</div><div class="af"><b>삼장법사가 고친 곳</b>' + h(r.fixed) + '</div></div>' +
    '<div class="blk"><h2>' + T('내 생각, 다시 말하기', '내 생각, 네 칸과 한 칸으로 다시 말하기') + '</h2>' + first + redo + '</div>' +
    (r.more ? '<div class="blk tint"><h2 style="color:var(--aha)">한 걸음 더</h2><p style="font-size:15px">' + h(r.more) + '</p>' + ta('more', '') + '</div>' : '') +
    (r.game ? '<div class="blk"><h2 class="fc">놀이 · ' + h(r.game[0]) + '</h2><p style="font-size:15px">' + h(r.game[1]) + '</p></div>' : '');
}
function stepWeigh(r, st, f, C, ms, T) {
  var pick = st.sift || {}, nL = 0, nR = 0;
  var rows = r.sift.map(function (s, i) { if (pick[i] === 'L') nL++; if (pick[i] === 'R') nR++; return '<div class="sift"><div class="t">' + NUM[i] + ' ' + h(s.text) + '</div><div class="b">' + [['L', f.pans[0]], ['R', f.pans[1]]].map(function (b) { return '<button class="pill" data-act="sift" data-i="' + i + '" data-v="' + b[0] + '" aria-pressed="' + (pick[i] === b[0]) + '">' + b[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
  var ansL = '', ansR = ''; r.sift.forEach(function (s, i) { if (s.left) ansL += NUM[i]; else ansR += NUM[i]; });
  var done = nL + nR === 4;
  var ch = r.choose, qn = ms ? [h(r.short) + '의 고른 길과 버린 길은 무엇인가?', '고른 길 때문에 잃은 것, 버린 길을 골랐다면 잃었을 것은 무엇인가? 그 손실은 사실인가, 짐작인가?'] : [h(r.short) + '의 고른 길과 버린 길은 무엇인가요?', '버린 길을 골랐다면 누가 무엇을 잃었을까요?', '나라면 어떤 기준으로 고르겠어요?'];
  return '<div><h1>' + T('저울에 달기', '저울과 반대쪽 접시에 달기') + '</h1><p class="lead">' + T('저울은 점수를 매기지 않아요. 말 속에 엉겨 붙은 것을 갈라내요. 네 문장을 알맞은 접시에 올려 봐요.', '네 문장을 ' + f.scale + ' 저울에 달고, 저울 옆 반대쪽 접시에 받은 반론을 올린다. 저울은 점수를 매기지 않는다.') + '</p></div>' +
    (r.monk ? monk(h(r.monk)) : '') +
    '<div class="blk"><div class="row" style="justify-content:space-between"><h2>' + f.scale + ' 저울</h2><span class="small" style="font-weight:700" role="status">' + f.pans[0] + ' ' + nL + ' · ' + f.pans[1] + ' ' + nR + ' · 남은 문장 ' + (4 - nL - nR) + '</span></div><p class="small mute">' + f.pans[0] + ': ' + f.panNote[0] + ' / ' + f.pans[1] + ': ' + f.panNote[1] + '</p>' + rows +
    (done ? '<div class="ans"><b>책의 답과 견주기.</b> 책은 ' + f.pans[0] + ' ' + ansL + ', ' + f.pans[1] + ' ' + ansR + '로 두었' + T('어요', '다') + '. ' + h(r.siftNote || '') + ' ' + T('내 답과 다르면 왜 다른지 이야기해 보세요.', '내 답이 다르면 왜 다른지 따져 보자.') + '</div>' : '') + '</div>' +
    (ms ? '<div class="blk wonb won">' + won(h(r.wonhyo[0])) + '<p style="background:#fff;border-radius:12px;padding:12px 14px;font-size:15.5px"><b style="color:var(--won)">받은 반론</b>　' + h(r.rebuts[0][0]) + '</p>' + fld('이 반론은 사실인가, 생각인가', 'pan3.0', '') + fld('대답, 그리고 그 대답은 반론에 닿았는가', 'pan3.1', '') + '</div>' : '') +
    '<div class="blk"><h2 style="color:var(--aha)">고른 것과 버린 것</h2>' + qn.map(function (q, i) { return fld(q, 'chq.' + i, ''); }).join('') +
    '<div><button class="btn ghost sm" data-act="reveal">' + (st.reveal ? '답 접기' : '책의 답 보기') + '</button></div>' +
    (st.reveal ? '<div class="ans"><b>고른 길</b> ‘' + h(ch.chosen) + '’ · <b>버린 길</b> ‘' + h(ch.dropped) + '’<br>' + h(ch.why) + ' ' + h(ch.loss || '') + '</div>' : '') + '</div>';
}
function stepSpeak(r, st, f, C, ms, T) {
  var one, cellsIn = C.map(function (c, i) { return fld(c, 'speak.cells.' + i, f.starts[i] ? f.starts[i] + ' …' : ''); }).join('');
  if (ms) {
    one = '<div class="blk"><h2>첫째, 내 주장을 먼저 한 줄로 세운다</h2><p class="small">인공지능에게 묻기 전에 내 주장을 먼저 정한다. 내 생각이 먼저 있어야 받은 반론을 고르고 버릴 기준이 생긴다.</p>' + fld('내 주장', 'speak.idea', '') + '</div>' +
      '<div class="blk wonb won">' + won(h(r.wonhyo[1])) + '<h2>둘째, 반론 세 가지를 받는다</h2><p class="small">예시: “‘우리 학교 도서관은 점심시간에도 열어야 한다’는 주장에 나올 수 있는 반론 세 가지를 알려 줘.” 받은 반론도 사실인지 따져 본다. 만 13세 미만이면 보호자와 함께 묻는다.</p>' + [0, 1, 2].map(function (i) { return fld(NUM[i] + ' 반론', 'speak.ai.' + i, '', 1); }).join('') +
      '<h2>셋째, 가장 센 반론 하나를 고른다</h2>' + fld('가장 센 반론', 'speak.pick', '', 1) + fld('고른 까닭 (듣는 사람이 실제로 걱정하는 것인가? 사실에 기댄 반론인가?)', 'speak.drop', '') + '</div>' +
      '<div class="blk"><h2>넷째, ' + f.ko + ' 네 칸에 반론에 답하는 한 칸을 더한다</h2>' + cellsIn + '<div class="won">' + fld('<span style="color:var(--won)">반론에 답</span>', 'speak.cells.4', '') + '</div></div>';
  } else {
    one = '<div class="blk"><h2>첫째, 아이디어를 골라요</h2><p class="small">먼저 내 아이디어를 한 줄 적어요. 그다음 인공지능에게 아이디어 세 가지를 물어 내 것과 견주고, 넷 가운데 하나를 골라요. 묻기 전에 ‘무엇을 하려고 묻는지’를 먼저 정해요. 인공지능 서비스는 대부분 만 13세가 넘어야 혼자 쓸 수 있으니 어른과 함께 물어보세요.</p>' + fld('내 아이디어', 'speak.idea', '') + [0, 1, 2].map(function (i) { return fld(NUM[i] + ' 인공지능의 아이디어', 'speak.ai.' + i, '', 1); }).join('') + fld('고른 것', 'speak.pick', '', 1) + fld('버린 것과 그 까닭', 'speak.drop', '') + '</div>' +
      monk('인공지능은 아이디어를 여러 개 주지만, 무엇을 고를지는 알려 주지 않는다네. 고르는 기준이 곧 자네 생각일세.') +
      '<div class="blk"><h2>둘째, ' + f.ko + ' 네 칸으로 써요</h2>' + cellsIn + '</div>';
  }
  var chk = '<label style="display:flex;gap:10px;align-items:center;font-size:15px;font-weight:500;min-height:44px"><input type="checkbox" data-k="speak.chk"' + (gp(st, 'speak.chk') ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--navy)"><span><b>' + f.scale + ' 저울</b> · ' + f.check[r.level] + '</span></label>';
  var sec = ms ? 60 : 30;
  var say = '<div class="blk tint"><h2>' + T('셋째, 소리 내어 말하고 들어 봐요', '다섯째, 1분 말하고 30초로 답한다') + '</h2>' + chk + '<p style="font-size:15px">' + T('가족이나 친구 한 명에게 네 칸을 차례로 말해요. 처음에는 천천히, 두 번째에는 30초 안에.', '친구나 선생님, 가족 한 명 앞에서 1분 동안 말한다. 들은 사람은 원효대사가 되어 “그건 아니지 않아?”로 시작하는 질문을 하나 던지고, 말한 사람은 30초 안에 답한다.') + '</p>' +
    '<div class="row"><span class="timer" id="timer" role="timer" aria-live="off">' + fmt(sec) + '</span><button class="btn sm" data-act="timer" data-sec="' + sec + '">' + sec + '초 재기</button>' + (ms ? '<button class="btn ghost sm" data-act="timer" data-sec="30">답하기 30초</button>' : '') + '<button class="btn ghost sm" data-act="timer" data-sec="0">멈춤</button></div>' +
    '<p class="small"><b>들은 사람에게 물어' + T('보세요', '보자') + '.</b> ' + (ms ? '“내 주장이 무엇인지 바로 알았어?” “사례를 듣고 믿음이 갔어?” “내 답이 네 반론에 닿았어?”' : '“내 말에서 무엇이 가장 잘 들렸어?” “더 알고 싶은 것은 뭐야?” “그래서 너는 무엇을 하고 싶어졌어?”') + '</p>' +
    (ms ? fld('받은 질문', 'speak.q', '') + fld('내 30초 답', 'speak.a', '') : fld('크리에이터처럼 · 많은 사람에게 내놓는다면 첫 문장은?', 'speak.first', '')) + '</div>';
  return '<div><h1>' + T('내 아이디어 말하기', '내 주장 세우고 반론 받기') + '</h1><p class="lead">' + T('이번에는 내 차례예요. 글은 인공지능이 대신 써 줄 수 있어도, 마주 앉아 하는 말은 내가 해야 해요.', '이번에는 내 차례다. 반론은 인공지능이 대신 만들어 줄 수 있어도, 고르고 답하는 일은 내가 한다.') + '</p></div>' + one + say;
}
function stepKeep(r, st, f, C, ms, T) {
  var before = ((gp(st, 'pre.pick') + ' ' + (gp(st, 'pre.why') ? '왜냐하면 ' + gp(st, 'pre.why') : '')).trim()), after = [0, 1, 2, 3, 4, 5].map(function (i) { return gp(st, 'redo.' + i); }).filter(Boolean).join(' ');
  var mine = [0, 1, 2, 3, 4].map(function (i) { return gp(st, 'speak.cells.' + i); }).filter(Boolean).join(' ');
  var card = ms ? '<div class="blk wonb won"><h2>나의 반박 카드 · ' + h(r.short) + '처럼 답하기</h2>' + fld('내 주장', 'card.a', gp(st, 'speak.idea')) + fld('짐작한 가장 센 반론', 'card.b', gp(st, 'speak.pick')) + fld('내가 준비한 답', 'card.c', gp(st, 'speak.cells.4')) + fld('실제로 받은 질문', 'card.d', gp(st, 'speak.q')) + fld('내 답과 상대의 반응', 'card.e', '') + fld('다음에 고칠 점', 'card.f', '') + '</div>'
    : '<div class="blk"><h2 class="fc">나의 경험카드 · ' + h(r.short) + '처럼 말하기</h2>' + fld('고른 것과 버린 것', 'card.a', gp(st, 'speak.pick')) + fld('해 본 일', 'card.c', '') + fld('들은 사람의 반응', 'card.d', '') + fld('해 보니 달라진 점', 'card.e', '') + '</div>';
  return '<div><h1>' + T('경험카드 남기기', '반박 카드 남기기') + '</h1><p class="lead">' + T('말해 본 것을 그냥 흘려보내면 금방 잊어요. 카드에 남겨 두면 다음에 비슷한 일을 만났을 때 꺼내 쓸 수 있어요.', '반박 카드에는 내가 짐작한 반론과 실제로 받은 질문을 나란히 적는다. 둘이 달랐다면, 그 차이가 다음 말하기에서 고칠 곳이다.') + '</p></div>' +
    '<div class="blk"><h2>내 말이 달라진 곳</h2><div class="ba"><div><b>처음 한 말</b>' + (h(before) || '<span class="mute">읽기 단계에서 적지 않았어요</span>') + '</div><div class="af"><b>다시 한 말</b>' + (h(after) || '<span class="mute">견주기 단계에서 적지 않았어요</span>') + '</div></div>' + (mine ? '<div class="ba"><div class="af" style="grid-column:1/-1"><b>내 ' + T('아이디어', '주장') + ' (' + f.ko + ')</b>' + h(mine) + '</div></div>' : '') + '</div>' + card +
    '<div class="row noprint"><button class="btn ghost sm" data-act="print">이 카드 인쇄하기</button></div>';
}
function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
var tick;
function timer(sec) { clearInterval(tick); var el = document.getElementById('timer'); if (!el) return; var left = sec; el.textContent = fmt(left); if (!sec) return; tick = setInterval(function () { left--; var e = document.getElementById('timer'); if (!e) { clearInterval(tick); return; } e.textContent = left > 0 ? fmt(left) : '끝!'; if (left <= 0) clearInterval(tick); }, 1000); }

/* ---------- 저울 연습 ---------- */
function scalePage() {
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">저울 연습</h1><p class="lead" style="font-size:17px">저울은 점수판이 아닙니다. 말 속에 엉겨 붙은 것을 갈라내는 도구입니다. 한쪽 접시만 찬 말은 기운 말입니다. 빈 접시를 채워 다시 말하면 됩니다.</p>' +
    '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(330px,1fr))">' + [0, 1, 2].map(function (i) { return '<div id="demo' + i + '">' + demo(i) + '</div>'; }).join('') + '</div>' +
    '<div class="blk wonb won" style="margin-top:28px"><h2>중급의 반대쪽 접시</h2><p style="font-size:15.5px"><b>지호</b>　“우리 반은 단체 줄넘기에 나가야 해. 지난주 사흘 연습에 8개에서 23개까지 늘었어.”<br><b>민서</b>　“그건 아니지 않아? 작년에 줄넘기 꼴찌였잖아.”</p>' + won('민서의 반론은 사실일세. 사실인 반론을 아니라고 우기면 말이 무너지네. 그 사실은 받아들이고, 그 사실이 왜 올해의 결론을 막지 못하는지를 다른 사실로 보이시게.') +
    '<p style="font-size:15.5px"><b>반론에 답</b>　“작년에 꼴찌였던 건 맞아. 그런데 작년에는 대회 전에 한 번도 맞춰 보지 않았고, 올해는 사흘 연습으로 벌써 23개까지 왔어.”</p><div><a class="btn sm" href="#/library/all/ms">중급 방에서 해 보기</a></div></div>' +
    '<div class="scroll" style="margin-top:28px"><table><tr><th>저울</th><th>삼지작법</th><th>갈라내는 것</th><th>한쪽만 채운 말은</th></tr><tr><td><b>사실과 생각</b></td><td>프렙</td><td>확인된 일 / 내 판단</td><td>믿음을 얻지 못한다</td></tr><tr><td><b>이해와 행동</b></td><td>아하</td><td>알아듣는 것 / 하게 되는 것</td><td>고개만 끄덕이게 하고 끝난다</td></tr><tr><td><b>손실과 이익</b></td><td>크립</td><td>그대로 두면 잃는 것 / 바꾸면 얻는 것</td><td>겁만 주거나, 자랑으로 들린다</td></tr></table></div></section>';
}

/* ---------- 내 기록 ---------- */
var GROW = [['주장', '하고 싶은 말을 첫 문장에 말한다'], ['근거', '까닭을 주장과 나누어 댄다'], ['증거', '누가 확인해도 같은 사실을 든다'], ['반론 예상', '가장 센 반론을 미리 찾는다 (중급)'], ['응답', '“왜?”, “그래서?”에 다시 답한다'], ['전달', '정한 시간 안에 또렷하게 말한다']];
function record() {
  var ids = Object.keys(S.rooms).filter(function (id) { return D.rooms[id]; }).sort(function (a, b) { return (S.rooms[b].at || 0) - (S.rooms[a].at || 0); });
  var last = lastRoom();
  var cards = ids.map(function (id) { var r = D.rooms[id], st = S.rooms[id], f = FORMS[r.form];
    var before = ((gp(st, 'pre.pick') + ' ' + (gp(st, 'pre.why') ? '왜냐하면 ' + gp(st, 'pre.why') : '')).trim()), after = [0, 1, 2, 3, 4, 5].map(function (i) { return gp(st, 'redo.' + i); }).filter(Boolean).join(' ');
    if (!before && !after) return '';
    return '<div class="card ' + r.form + '"><div class="meta"><span class="fc">' + (r.level === 'ms' ? '반박 카드' : '경험카드') + ' · ' + LV[r.level].ko + ' · ' + f.ko + '</span><a href="#/room/' + id + '/keep">' + h(r.short) + '의 방</a></div><div class="ba"><div><b>처음 한 말</b>' + (h(before) || '—') + '</div><div class="af"><b>다시 한 말</b>' + (h(after) || '—') + '</div></div>' +
      (gp(st, 'card.e') ? '<div class="small"><b>' + (r.level === 'ms' ? '내 답과 상대의 반응' : '해 보니 달라진 점') + '</b>　' + h(gp(st, 'card.e')) + '</div>' : '') + '</div>'; }).join('');
  var table = ids.length ? '<div class="scroll"><table><tr><th>방</th><th>단계</th>' + STEPS.map(function (s) { return '<th>' + s[1] + '</th>'; }).join('') + '</tr>' + ids.map(function (id) { var r = D.rooms[id], d = S.rooms[id].done || {}; return '<tr><td><a href="#/room/' + id + '/' + nextStep(id) + '"><b>' + h(r.name) + '</b></a></td><td>' + LV[r.level].ko + '</td>' + STEPS.map(function (s, i) { return '<td>' + (d[s[0]] ? (i === 5 ? '<b style="color:var(--elem)">도장</b>' : '마침') : '<span class="mute">—</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' : '<p class="lead">아직 다녀온 방이 없습니다. <a href="#/library" style="font-weight:700;text-decoration:underline">창업자 서재</a>에서 방 하나를 골라 보세요.</p>';
  var grow = '<div class="scroll"><table><tr><th></th><th>시작 전</th><th>마친 뒤</th><th>한 달 뒤</th></tr>' + GROW.map(function (g, i) { return '<tr><td><b>' + g[0] + '</b><br><span class="small mute">' + g[1] + '</span></td>' + [0, 1, 2].map(function (t) { var v = (S.growth[i] || {})[t]; return '<td><div class="g3" role="group" aria-label="' + g[0] + '">' + [1, 2, 3].map(function (n) { return '<button data-act="grow" data-i="' + i + '" data-t="' + t + '" data-v="' + n + '" aria-pressed="' + (v === n) + '">' + n + '</button>'; }).join('') + '</div></td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">내 기록</h1><p class="lead" style="font-size:17px">처음 한 말과 다시 한 말을 나란히 놓습니다. 단계를 바꿔도 기록은 그대로 남습니다.</p>' +
    (last ? '<a class="card" href="#/room/' + last.id + '/' + nextStep(last.id) + '" style="margin-top:22px;background:var(--navy);color:#fff;border:0;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:24px 26px"><div><div class="small" style="color:#F2D9A0;font-weight:700">이어 하기 · ' + LV[last.level].ko + '</div><div style="font-size:22px;font-weight:900">' + h(last.name) + '의 방</div><div class="small" style="color:#E4EAF3">여섯 걸음 가운데 ' + Object.keys(rs(last.id).done).length + '걸음을 마쳤습니다</div></div><span class="btn" style="background:#fff;color:var(--navy);border-color:#fff">이어서 하기 →</span></a>' : '') +
    (cards ? '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">내 말이 달라진 곳</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">' + cards + '</div>' : '') +
    '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">다녀온 방</h2><div style="margin-top:16px">' + table + '</div>' +
    '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">말하기 성장표</h2><p class="lead" style="font-size:15px">1 아직 어렵다 · 2 가끔 한다 · 3 스스로 한다. 점수가 아니라 달라진 곳을 보는 표입니다.</p><div style="margin-top:16px">' + grow + '</div>' +
    '<div class="row noprint" style="margin-top:28px"><button class="btn ghost sm" data-act="print">인쇄하기</button><button class="btn ghost sm" data-act="export">기록 내려받기</button><label class="btn ghost sm" style="cursor:pointer">기록 불러오기<input type="file" accept="application/json" data-import style="position:absolute;width:1px;height:1px;opacity:0"></label><button class="btn ghost sm" data-act="reset" style="--c:var(--red)">기록 모두 지우기</button></div><p class="small mute" id="rec-msg" role="status" style="margin-top:10px"></p></section>';
}

/* ---------- 부모·선생님 ---------- */
function guide() {
  var rd = D.reading.sections.map(function (s) { return '<details><summary>' + h(s.title) + '</summary><div class="reading">' + s.html + '</div></details>'; }).join('');
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">부모·선생님께</h1><p class="lead" style="font-size:17px">이 사이트는 유창한 말솜씨가 아니라 말의 짜임을 연습합니다. 어른의 몫은 답을 고쳐 주는 것이 아니라 “왜?”, “그래서?”를 물어 주는 것입니다.</p>' +
    '<div class="two"><div class="box w"><h3>함께 읽는 법</h3><ul><li>창업자 한 명을 하루 한두 단계씩, 일주일에 걸쳐 읽습니다.</li><li>“틀렸어” 대신 “둘째 칸이 비었네”, “그 반론에는 어느 칸으로 답할래?” 하고 짚어 줍니다.</li><li>말하기 단계는 꼭 한 사람 이상 앞에서 합니다.</li><li>인공지능에게 묻는 단계는 만 13세 미만이면 곁에서 함께 합니다.</li></ul></div>' +
    '<div class="box"><h3>이 사이트가 지키는 것</h3><ul><li>창업자의 말을 지어내지 않습니다. 기사·회사 기록·인터뷰에 있는 것만 쓰고 출처를 답니다.</li><li>견주기의 밑줄은 삼장법사가 교육용으로 고친 곳이며, 창업자가 한 말이 아닙니다.</li><li>인물과 사업의 성패를 평가하지 않습니다. 아이디어를 말로 옮긴 장면만 다룹니다.</li><li>기록은 서버로 보내지 않고 이 기기에만 남깁니다.</li></ul></div></div>' +
    '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">세 단계는 무엇이 다른가</h2><div class="scroll" style="margin-top:16px"><table><tr><th></th><th>초급 · 고르기</th><th>중급 · 반박에 답하기</th><th>고급 · 직접 설득하기 (준비 중)</th></tr>' +
    [['대략의 독자', '초등학생', '중·고등학생', '대학생·취업 준비생'], ['처음 내 말', '두 가지 중 고르고 “왜냐하면”', '선택지를 스스로 만들고 고름', '면접 질문에 먼저 30초로 답함'], ['다시 한 말', '네 칸', '네 칸 + 반론에 답하는 한 칸', '세 틀을 이은 3분'], ['저울', '그 부의 저울 하나', '저울 + 반대쪽 접시', '다섯 저울'], ['듣는 사람', '가족·친구 한 명', '선생님·반 전체·모둠', '면접관·채용 담당자'], ['남는 것', '경험카드', '반박 카드', '지원 동기와 모의 면접'], ['길잡이', '삼장법사', '삼장법사 + 원효대사', '준비 중']].map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') + '</table></div>' +
    '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">두 길잡이</h2><div class="two"><div class="box w">' + monk('나는 답을 주지 않고, 다만 묻고 저울에 달아 볼 뿐이지.') + '<p style="margin-top:12px;font-size:15px">삼장법사의 모델은 당나라의 현장 스님(602~664)입니다. 인도에서 말을 짓는 규칙을 다룬 인명학 책을 가져와 옮겼습니다. 주장(종)·근거(인)·사례(유)를 갖추어 말하는 삼지작법이 그 안에 있습니다.</p></div>' +
    '<div class="box" style="background:var(--wont)">' + won('나는 자네의 주장을 거울에 비춰, 반대쪽에서는 어떻게 보이는지 보여 줄 뿐일세. 답은 자네가 하시게.') + '<p style="margin-top:12px;font-size:15px">신라의 원효대사(617~686)는 671년 『판비량론』에서 현장의 이름난 논증을 같은 규칙으로 따졌습니다. 같은 규칙으로 반대쪽 주장도 그만큼 그럴듯하게 세울 수 있다면, 처음 주장은 아직 다 증명된 것이 아니라는 것입니다. 중급에서 반론을 올릴 때에만 나옵니다.</p></div></div>' +
    '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">책의 서문 읽기 (초급)</h2><div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">' + rd + '<details><summary>이 책은 쓰기에서 끝나지 않고 말로 끝납니다</summary><div class="reading">' + D.reading.together + '</div></details></div></section>';
}
function bookPage() { return '<section class="wrap" style="padding-top:36px;max-width:760px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">책에서 왔어요</h1><p class="lead" style="font-size:17px">지금 펴 놓은 책의 단계와 쪽 번호를 넣으면 그 방의 그 단계로 바로 갑니다.</p><div class="box" style="margin-top:22px">' + bookForm() + '</div><p class="small mute" style="margin-top:14px">초급 책은 19~84쪽, 중급 책(1부)은 13~32쪽이 창업자의 방입니다.</p></section>'; }
function notFound() { return '<section class="wrap" style="padding-top:60px"><h1 style="font-size:30px;font-weight:900;color:var(--navy)">찾는 화면이 없습니다</h1><p class="lead">주소가 바뀌었을 수 있습니다.</p><p style="margin-top:18px"><a class="btn" href="#/">처음으로</a></p></section>'; }

/* ---------- 길 찾기 ---------- */
function render(keepScroll) {
  clearInterval(tick);
  var p = location.hash.replace(/^#\/?/, '').split('/'), page = p[0] || '', html, nav = page; CUR = null;
  if (page === '' ) html = home();
  else if (page === 'library') { if (p[1]) LF.form = FORMS[p[1]] ? p[1] : 'all'; if (p[2]) LF.lv = p[2]; if (p[1] || p[2]) { history.replaceState(null, '', '#/library'); } html = library(); }
  else if (page === 'room') { var id = p[1], r = D.rooms[id]; html = room(id, p[2] || (r ? nextStep(id) : 'read')); nav = 'library'; }
  else if (page === 'scale') html = scalePage();
  else if (page === 'record') html = record();
  else if (page === 'guide') html = guide();
  else if (page === 'book') html = bookPage();
  else if (document.getElementById(page)) { document.getElementById(page).scrollIntoView(); return; }
  else { if (!app.firstChild) { app.innerHTML = home(); var t = document.getElementById(page); if (t) t.scrollIntoView(); return; } html = notFound(); }
  var y = window.scrollY; app.innerHTML = html;
  document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === nav); if (a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (keepScroll) window.scrollTo(0, y); else { window.scrollTo(0, 0); }
  var name = page === 'room' && D.rooms[p[1]] ? D.rooms[p[1]].name + '의 방 · ' : '';
  document.title = name + 'BALANCE 3 · 삼지작법으로 창업자처럼 말하기';
}
var m = location.search.match(/[?&]f=([a-z0-9_-]+)/); if (m && D.rooms[m[1]]) { history.replaceState(null, '', location.pathname + '#/room/' + m[1]); }
window.addEventListener('hashchange', function () { render(false); });

app.addEventListener('input', function (e) {
  var t = e.target, k = t.getAttribute && t.getAttribute('data-k');
  if (k && CUR) { sp(rs(CUR), k, t.type === 'checkbox' ? t.checked : t.value); save(); return; }
  if (t.hasAttribute && t.hasAttribute('data-lq')) { LF.q = t.value; var pos = t.selectionStart; render(true); var n = document.getElementById('lq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
});
app.addEventListener('change', function (e) {
  var t = e.target;
  if (t.hasAttribute && t.hasAttribute('data-import') && t.files[0]) { var fr = new FileReader(); fr.onload = function () { try { var o = JSON.parse(fr.result); if (!o || typeof o.rooms !== 'object') throw 0; S = o; S.growth = S.growth || {}; save(); render(true); msg('rec-msg', '기록을 불러왔습니다.'); } catch (x) { msg('rec-msg', '불러올 수 없는 파일입니다. 이 사이트에서 내려받은 기록 파일인지 확인해 주세요.'); } }; fr.readAsText(t.files[0]); }
});
function msg(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
app.addEventListener('submit', function (e) {
  if (e.target.getAttribute('data-form') !== 'book') return; e.preventDefault();
  var lv = e.target.lv.value, pg = parseInt(e.target.pg.value, 10), to = lookup(lv, pg);
  if (to) location.hash = to; else msg('bk-msg', LV[lv].ko + ' 책 ' + pg + '쪽은 창업자의 방이 아닙니다. 창업자 이야기가 시작되는 쪽부터 넣어 주세요. 서문과 틀 설명은 ‘부모·선생님’과 ‘저울 연습’에 있습니다.');
});
app.addEventListener('click', function (e) {
  var a = e.target.closest('[data-done]'); if (a && CUR) { rs(CUR).done[a.getAttribute('data-done')] = 1; save(); }
  var b = e.target.closest('[data-act]'); if (!b) return; var act = b.getAttribute('data-act'), i = b.getAttribute('data-i'), v = b.getAttribute('data-v');
  if (act === 'demo') { demoOn[i] = v === '1'; var box = document.getElementById('demo' + i); if (box) { box.innerHTML = demo(+i); var nb = box.querySelector('button:not([disabled])'); if (nb) nb.focus(); } }
  else if (act === 'lf') { LF[b.getAttribute('data-key')] = v; render(true); }
  else if (act === 'sift' && CUR) { var st = rs(CUR); st.sift = st.sift || {}; st.sift[i] = v; save(); render(true); }
  else if (act === 'reveal' && CUR) { rs(CUR).reveal = !rs(CUR).reveal; save(); render(true); }
  else if (act === 'timer') timer(+b.getAttribute('data-sec'));
  else if (act === 'grow') { var g = S.growth[i] = S.growth[i] || {}; g[b.getAttribute('data-t')] = +v; save(); render(true); }
  else if (act === 'print') window.print();
  else if (act === 'export') { var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'balance3-기록.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); }
  else if (act === 'reset') { if (b.getAttribute('data-sure')) { S = { rooms: {}, growth: {} }; save(); render(true); msg('rec-msg', '기록을 모두 지웠습니다.'); } else { b.setAttribute('data-sure', '1'); b.textContent = '정말 지우려면 한 번 더 누르기'; } }
});
render(false);
})();
