# BALANCE 3 · 삼지작법으로 창업자처럼 말하기 (3F3B)

> 답은 AI가 씁니다. “그래서요?”에는 누가 답합니까?

책 『삼지작법으로 창업자처럼 말하기』(초급·중급)와 짝인 웹사이트입니다. 세 가지 틀(3F: 프렙·아하·크립)과 세 개의 저울(3B)을 창업자의 실제 장면으로 연습합니다.

- 서버·가입·로그인이 없는 정적 사이트입니다(HTML·CSS·JS).
- 기록은 각자 브라우저의 localStorage(`b3-v1`)에만 남습니다.
- 창업자의 말은 기사·회사 기록·인터뷰에 있는 것만 쓰고 방마다 출처를 답니다. 견주기의 밑줄은 삼장법사가 교육용으로 고친 곳입니다.

## 화면

| 주소 | 화면 |
| --- | --- |
| `/` | 홈. 한 줄 메시지, ‘창업자처럼 말하기’ 두 개의 문(초급·중급), 다섯 메뉴 안내 |
| `/#/elem` · `/#/ms` | 단계별 첫 화면. 단계의 메시지, 다섯 걸음, 틀별 창업자의 방 |
| `/#/library` | 창업자 서재. 열린 방(초급 27 · 중급 2) + 조사 중인 창업자(바탕색으로 구분) |
| `/#/room/<id>/<step>` | 창업자의 방. 다섯 걸음: read(읽기) · find(찾고 견주기) · weigh(달기) · speak(말하기) · keep(남기기) |
| `/#/scale` | 저울달기. 중급은 `/#/scale/ms`(반론에 답 고르기 저울마다 2, 채워 넣기 1). 초급은 채워 보기(3) · 골라 올리기(저울마다 3) · 채워 넣기(저울마다 2) · 중급의 반대쪽 접시 |
| `/#/factory` | 논리공장 · 워드댄싱. 블록 조립. 초급은 틀마다 4문제, 중급(`/#/factory/ms`)은 다섯 칸(네 칸 + 반론에 답) 2문제 |
| `/factory/` | 논리공장 · 생각코딩. `prepjoo/logic-factory`를 옮겨 와 사이트 머리와 색에 맞춘 화면(완성 표시는 `sjlogic-v3`) |
| `/#/record` | 내 기록 (이어 하기, 내 카드, 도장판, 다녀온 방, 초급·중급 말하기 성장표, 카드 쓰기) |
| `/#/guide` | 부모·선생님 (함께 읽는 법, 책과 사이트 함께 쓰는 법, 초급·중급 비교, 책을 펴기 전에) |
| `/#/book` | 책 쪽 번호로 그 방의 그 단계로 가기 |
| `/?f=<id>` | 책의 QR용. 그 창업자의 방으로 바로 |

방 id: hassabis · choi · chung · slat · leebc · ando (초급 책), shin · jobs (중급 책 1부), dyson · khan · perkins · koo (서재에만 있는 방)

## 원고 고치기

**새 창업자 방 더하기**: `tools/specs/*.py`에 한 명을 짧게 적고 `python3 tools/make_rooms.py`를 돌리면 `content/founders/<id>.json`이 만들어집니다. 그다음 `python3 tools/check_cells.py content/founders/*.json`(오류 0개여야 함)과 `python3 tools/build.py`를 돌립니다.

**화면에서 글 고치기**: 주소 끝에 `?편집`을 붙이면(예: `https://3f3b.vercel.app/?편집`) 화면의 글자를 눌러 바로 고칠 수 있습니다. 오른쪽 아래 ‘고친 내용 복사’로 목록을 복사해 Claude에게 붙여 주면 원본에 반영합니다. 고친 내용은 그 브라우저에만 남고 사이트에는 저장되지 않습니다. 코드는 `public/edit.js`.

연습 문제(저울달기·말 조립)는 `public/practice.js` 한 곳에 있습니다. 문제를 늘릴 때 `app.js`는 건드리지 않습니다. 앱 조립 문제는 `public/factory/data.js`에 있습니다.

1. `content/founders/<id>.json`(초급), `content/ms/<id>.json`(중급), `content/roster99.json`(명단), `content/reading.json`(초급 서문), `content/reading_ms.json`(중급 서문)을 고칩니다. 중급 서문은 `python3 tools/reading_ms.py <책 만드는 폴더>`로 책 원고에서 다시 뽑습니다.
2. `python3 tools/build.py` → `public/data.js`가 다시 만들어집니다.
3. 화면은 `public/index.html` · `public/style.css` · `public/app.js`를 고칩니다.

중급 원고(`content/ms/*.json`)는 책을 만드는 `make_book_ms2.py`가 내놓는 `*_ms_book.json`과 같은 꼴입니다. 책을 고치면 그 파일을 이 폴더로 옮기고 build를 돌립니다.

## 배포 (Vercel)

Add New → Project → 이 저장소 Import. Framework Preset `Other`, Output Directory `public`(`vercel.json`에 들어 있음). 그다음부터는 main에 올리면 배포됩니다.

## 아직 없는 것

- 중급 2부(아하)·3부(크립). 고급(대학생·취업 준비생)은 만들지 않기로 했습니다.
- 책은 여섯 단계(찾기와 견주기가 따로), 사이트는 다섯 걸음입니다. 책 쪽 번호는 사이트의 걸음에 맞춰 이어집니다.
- 방마다 다른 QR 그림
