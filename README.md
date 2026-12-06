# BALANCE 3 · 삼지작법으로 창업자처럼 말하기 (3F3B)

> 답이 흔해진 시대, 남는 것은 ‘자기 말’입니다.

책 『삼지작법으로 창업자처럼 말하기』(초급·중급)와 짝인 웹사이트입니다. 세 가지 틀(3F: 프렙·아하·크립)과 세 개의 저울(3B)을 창업자의 실제 장면으로 연습합니다.

- 서버·가입·로그인이 없는 정적 사이트입니다(HTML·CSS·JS).
- 기록은 각자 브라우저의 localStorage(`b3-v1`)에만 남습니다. ‘내 기록’에서 파일로 내려받고 불러올 수 있습니다.
- 창업자의 말은 기사·회사 기록·인터뷰에 있는 것만 쓰고 방마다 출처를 답니다. 견주기의 밑줄은 삼장법사가 교육용으로 고친 곳입니다.

## 화면

| 주소 | 화면 |
| --- | --- |
| `/` | 홈. 책 첫 쪽의 메시지, 30초 저울 체험, 세 가지 말, 세 단계, 열린 방 |
| `/#/library` | 창업자 서재. 열린 방 12개 + 조사 중인 창업자 명단(99명 기준) |
| `/#/room/<id>/<step>` | 창업자의 방. step: read · find · compare · weigh · speak · keep |
| `/#/scale` | 저울 연습 (세 저울 + 중급의 반대쪽 접시) |
| `/#/record` | 내 기록 (이어 하기, 처음 한 말과 다시 한 말, 다녀온 방, 말하기 성장표) |
| `/#/guide` | 부모·선생님 (함께 읽는 법, 단계 비교, 두 길잡이, 책의 서문) |
| `/#/book` | 책 쪽 번호로 그 방의 그 단계로 가기 |
| `/?f=<id>` | 책의 QR용. 그 창업자의 방으로 바로 |

방 id: hassabis · choi · chung · slat · leebc · ando (초급 책), shin · jobs (중급 책 1부), dyson · khan · perkins · koo (서재에만 있는 방)

## 원고 고치기

1. `content/founders/<id>.json`(초급), `content/ms/<id>.json`(중급), `content/roster99.json`(명단), `content/reading.json`(서문)을 고칩니다.
2. `python3 tools/build.py` → `public/data.js`가 다시 만들어집니다.
3. 화면은 `public/index.html` · `public/style.css` · `public/app.js`를 고칩니다.

중급 원고(`content/ms/*.json`)는 책을 만드는 `make_book_ms2.py`가 내놓는 `*_ms_book.json`과 같은 꼴입니다. 책을 고치면 그 파일을 이 폴더로 옮기고 build를 돌립니다.

## 배포 (Vercel)

Add New → Project → 이 저장소 Import. Framework Preset `Other`, Output Directory `public`(`vercel.json`에 들어 있음). 그다음부터는 main에 올리면 배포됩니다.

## 아직 없는 것

- 중급 2부(아하)·3부(크립), 고급 단계
- 말하기 녹음(지금은 타이머만 있음)
- 방마다 다른 QR 그림
