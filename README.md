# With Family (폴더 Phonics-Path)

공개: https://jinilee-hue.github.io/With-Family/ → `concepts.html`(시안) · `flows.html`(시안별 흐름). 이전 3D 정원 안은 `garden.html`.
`data/constella/`(백오피스 Lesson Plan 스냅숏)는 로그인 데이터라 저장소에 올리지 않는다(.gitignore) — `js/plan.js`가 그 생성물.

듀오링고식 **가정학습 앱**(3D 점토 정원 길). FPR K Unit 1 · Lesson 1(Mm) = **Constella Lesson Plan의 수업 순서**(2026-12-08 사용자 요청
"본학습과 챈트와 파닉스 게임까지 같이 들어간 가정용학습 앱")를 18칸으로: 노래 · Meaning First(단어 A/B/C) · POLY CHANT · 본학습(Learn and Say ·
Say It · Sort It Out · Trace and Write · Say and Write) · 각 Activity의 G-Learning 게임 · Picture Game · 복습 · G-Learning 선반.
칸 안은 Constella 콘텐츠 자체(iframe, 공개 주소)와 이 앱의 단순 확인 퀴즈가 차례로 나온다. Lesson 2~5(a s t p)는 잠긴 구역.
빌드 없음(ES 모듈 + `vendor/three`, Phonics Run과 같은 r180). `python3 -m http.server 5311 --bind 127.0.0.1` → http://127.0.0.1:5311/ (`file://` 은 안 됨)

- **시안 v4 (2026-12-08 오후) — `flows.html`** (Phonics Friends 흐름 페이지 방식: 시안마다 한 줄 = 스플래시 → 로그인 → 학습자 → 홈 → 레슨 길 →
  칸 시작 → 활동 → 정답 → 챈트 → 완료 → 프로필 → 추가 화면, 누르면 크게, "이 화면 열기"로 그 화면). 캡처 `tools/flows.py [a b c d e f]` → `assets/flows/`.
  사용자: "내가 래퍼런스 준건 왜 다 반영을 안해?" + "학습과 학습 연결하는 화면도 내가 3d로 픽스 한게 아니잖아" → 레퍼런스(`~/.cache/agent-scratch/
  phonics-path/refs/user/` ①–⑤)를 시안별로 그대로, 3D 정원은 시안에서 뺌(`index.html`에 이전 안으로만).
  - **A Today** = ① Hello Arjun + ② Hi Emma (흰+청록) · **B Kidzoo** = ③ (크림+주황, 전환 모션) · **C Studio** = ④ Trace/Builder/Match/Streak + ⑤ 가로형 (흰+라벤더, 2D 길)
  - 파일: `X.html` + `js/shell-X.js`(window.SHELL, window.FLOW_SKIN) + `css/shell-X.css` + `css/skin-X.css`(공통 학습 화면을 그 시안 모양으로). 계약서:
    `~/.cache/agent-scratch/phonics-path/V4_CONTRACT.md`. 딥링크 `?at=splash|login|who|add|load|home|path|me|…`, `?stop=<칸 id>`, `?demo=4&lesson=3`.
  - 반려·보관: 오전 셸 시안 `_archive/v3-shells/`, v1 `_archive/v1/`, `concepts.html` 은 흐름 페이지로 안내.
- **시안 D · E · F (2026-12-08 저녁) — Phonics Friends A · B · D 디자인을 입힘** (사용자: "파닉스패밀리꺼 a,b,d안 써서 적용" → concepts.html에 추가).
  A/B/C는 그대로 두고 같은 엔진·계약(라운드 1–5 규칙 + 라운드 6)으로 만듦. 로고 = `js/wf-brand.js`(`<wf-brand>`, 친구들이 타일에서 튀어나오는 심볼 + With Family).
  - **D Cards** = PF A Character Cards (흰 캔버스, 키 큰 그라데이션 카드 넘기기 홈, 카드 → 상세, 학부모 = 가운데 창 + 위 탭), 추가 화면 `?at=songs`
  - **E Arcade** = PF B Neon Arcade (네온 바닥, 3단 홈 TODAY'S STOP + PLAY, STAGE SELECT, 완료 STAGE CLEAR, 학부모 = 왼쪽 메뉴 창), 추가 화면 `?at=games`
  - **F Room** = PF D Character Room (노랑 바닥 + 민트, 큰 캐릭터 카드 + 오늘의 칸 1·2·3, 가방, 학부모 = 민트 머리띠 창), 추가 화면 `?at=bag`
  - 카카오·Apple 로그인 버튼은 모양만(둘러보기와 같음). 글꼴은 Google Fonts(Outfit·Fredoka) + Pretendard CDN. 캡처 `tools/flows.py d e f`.
- 레퍼런스: `~/.cache/agent-scratch/phonics-path/refs/` (경쟁 앱 22 + 핀터레스트 24, `notes.md`). v2 기준 = pin_clay-island-path ·
  pin_pastel-hill-path-landscape · pin_clay-boardgame-path (3D 점토 정원, 위에서 본 ¾ 시점, 파스텔 무광)

- **12/9 공통 학습 화면 개편** (시안 `mock/task.html`, 사용자 선택 A + "왼쪽에 튜터가 있는건 b로"):
  - 공통 과제 영역 `.guide.task#task` = 타타 · 학습 과정 칩(`#tkKind` Song/Chant/Learn/Story/Check/Game) · 칸 이름 · 몇 번째 · 제목 · 지시문(아래 도움말 합침) · 다시 듣기.
    A·B·E = 위 정보 한 블록 두 줄(`.ltbg`, learn.css "ONE compact top block"), C·D·F = `body.tk-card` 왼쪽 과제 카드. 폰 세로는 둘 다 위 카드.
  - 챈트·노래 영상과 게임은 풀화면(`#lesson[data-mode="frame"]`, fitStages가 무대를 창 크기로) + 얇은 위 띠(닫기 · 칩 · 이름 · 버전 · 학부모 · Next).
  - 정답/오답 표시는 활동 가운데 잠깐(약 1.6초) 떴다 사라짐, 칭찬 말·목소리는 칸마다 첫 정답 한 번, Blend It은 맞히면 보기 줄 접힘.
  - 전구(힌트)는 정답에 노란 테두리(`#lesson #area .hint`), 맞히면 전구·다시 버튼 숨김. 별 없는 칸은 별 자리 없음.
- **워크시트** `worksheets.html?from=X&lesson=N` (`js/worksheets.js`, `js/ws-data.js`, `css/worksheets.css`): 선생님이 보낸 아이별 워크시트(가짜 배정)를
  앱에서 손가락으로 풀고 채점 · 저장(`pp.ws.<learnerId>`), 인쇄는 보조(A4 가로). 여섯 시안 홈에 메뉴 + 새 장 수.

- **레슨 2(Aa · short a) 열림** (12/9, 사용자: "lesson3면 lesson1~2는 다 열어줘야지" — 수업 레슨까지는 모두 열림, 4·5는 잠금):
  Constella 레슨 2 수업 순서(`data/constella/FP.K.U1L2.*`, 로그인 필요)의 교재 팩(sb-*)은 공개 화면이 없어(404) 본학습은 레슨팩 내용으로 앱에서 다시 만듦
  (`js/course.js` l2-*, `tools/build_plan.py` STOPS2 16칸, 칸 id `a-*`). 노래 · Constella 따라 쓰기(A a) · G-Learning 게임(Heart Words, Story Hut, Listen Post 3D,
  Word Blocks, Dancing Robot, Art Exhibition)은 프레임. /a/는 낱말 가운데서도 들리므로(cat, bag) course.js `has` 목록으로 판정(main.js `isT`·`hasLine`).
  낱말 그림 `tools/build_words.py`, 음성은 `tools/build_voice_l2.py`로 추가(전체 빌드 `build_voice.py`에도 같은 목록). 학부모 목표 `goals.js` 2, 워크시트 `ws-data.js` 레슨 2.

- **학부모 리포트** (12/9, 시안 `mock/report.html` → "넣어줘"): Fluency Reading(L3 `fluency`, L2 `a-fluency`)에 Listen · **Record** · **Show** 단계
  (main.js `record`/`show`) → "엄마 아빠 불러요" → **부모님 확인**(`js/report.js` openCheck: 줄마다 아이 소리/원어민 + 그린 표정 3단계, 전체 평가, 아이에게 한마디)
  → 다음 홈에서 아이에게 **한마디 도착**(maybeArrival) · 학부모 페이지 **리포트**(renderReport: 이번 주 · 목표별 0~100 게이지 · 말하기 · 낱말 · 워크시트 ·
  도와주는 법 · 복사 / PDF A4 가로 / 선생님께 보내기). 저장: 녹음 IndexedDB(`js/takes.js`, 이 기기만, 7일) · `pp.check.<learnerId>` · `pp.time.<learnerId>`(공부 분).
  목표 → 칸 지도는 `goals.js` GOAL_STOPS 하나로 통일. 여섯 시안: A·B·C 학부모 페이지 맨 위, D·E·F 첫 탭(`?at=parents&tab=report`).

## Lesson Plan → 칸 (`js/plan.js`, `tools/build_plan.py`)
- 원본: `data/constella/FP.K.U1L1.flow.json` (백오피스 `/api/v1/content/lessons/FP.K.U1L1/flow`, 로그인 필요 — 받는 법 `tools/fetch_plan.md`).
  콘텐츠는 제목으로 찾아 넣고, 없으면 빌드가 멈춘다. 썸네일은 `assets/thumbs/`로 받아 둔다.
- 칸 = parts 순서대로: `frame`(Constella/G-Learning 콘텐츠, NEXT·DONE은 2.5초 뒤 튀어나옴, 노래 칸은 다른 버전 칩) · `quiz`(course.js의 확인 문제,
  틀리면 별 -1) · `shelf`(게임 고르기 → 한 판 하면 체크 → DONE). 콘텐츠·게임은 별을 깎지 않는다. 끝을 감지할 수 없으니 NEXT/DONE을 누르면 끝.
- 열리는 주소: devconstella-content(업로드 html·영상) · devconstella `/play/<템플릿>/FP.K.U1L1`(Picture Game 팩) · `/learn/trace-and-write/FP.K.U1L1`
  · file.koreapolyschool.com(G-Learning) · jinilee-hue.github.io(우리 게임). 모두 로그인 없이 열리고 iframe 허용(2026-12-08 확인). **개발서버 주소** — 배포 전 확인 필요.
- 뺀 것: 알파벳 섹션(p9–13)의 SB 팩(공개 화면 없음), Letter Sound Chant(레슨 1의 m 버전이 없음), 교사용(teacher_guide) 콘텐츠.

## 화면 (2026-12-08 다시 만듦 — 사용자 승인 목업 `mock/learn.html` → "이대로 앱 적용해봐")
- **학습 화면** (`css/learn.css`, main.js `STEPS`): 흰 바탕, 1280×800 무대를 창에 맞춰 확대(`fitStages`, 넓으면 가로·높으면 세로로 늘림).
  위 = 닫기 · 칸 이름 + "3 of 12" + 얇은 바 · 별 3개 / 왼쪽 = 타타 카드 + Listen again / 오른쪽 = 제목 · 회색 안내 · 활동 · 도움말 ·
  둥근 버튼(다시·지우기) + 초록 주 버튼 + 힌트(전구). **고르기 → Check → 배너(Awesome!/Not quite!) → Next**. 튜터는 말풍선 없이 목소리만(공통 규칙).
- **본학습은 레슨팩 내용으로 직접 만든 활동**(사용자: "내용만 가져오고 … 디자인 스타일로 다시"; 챈트·노래·게임만 Constella 콘텐츠):
  meet · sounds(m s a) · blend(am, Sam) · words(목표 단어) · match(단어-그림 선 잇기) · read(POLY in context 6쪽, I Can See 4쪽 — 단어가
  차례로 켜지고 누르면 소리) · lines(Fluency 문장) · build(Sam, am, see — 글자 칸 채우고 Check my word) · trace(+ "s is for sun" 카드) ·
  first(첫 글자 _un) · baskets(s/m 바구니 분류). 확인 퀴즈(listen · letter · sort · findall · say)는 틀리면 별 -1, 본학습은 안 깎음.
  레슨 3 칸 = `tools/build_plan.py` STOPS3 (`learn`/`quiz`/`frame`/`shelf`), 활동 내용 = `js/course.js` `l3-*`.
- **학습 사이**: 칸 시작 = 할 일 목록("Let's start"), 파트 사이 = 끝낸 것 체크·다음 것 표시(2.8초 뒤 저절로), 완료 = 별 + 이번 주 + **Up next**
  카드(잠금 열림) + Home / Next step.
- **시작 흐름** (`js/startflow.js`): 스플래시 → 로그인(POLY 학부모 ID·비밀번호 / 반 코드 6자리 / 그냥 둘러보기) → 학습자 추가(이름 +
  Tata·Bobo·Nunu) → Who's learning today? → 로딩 → 홈. 처음 방문 또는 `?login` 에서만(테스트용 `?demo` `?reset` 은 건너뜀).
  **시안**: 서버 확인 없음, 비밀번호는 저장도 전송도 안 함, 학부모 ID·아이 이름은 이 브라우저 localStorage(`pp.auth`, `pp.learners`, `pp.who`)만.

## 화면 (이전)
- **홈**: 점토 정원 위 타일 길. 칸 = 두꺼운 점토 원판(끝낸 칸 별 3개, 현재 칸 분홍 + 링 + START, 잠긴 칸 자물쇠), 복습 칸 = 보물상자.
  레슨 1 표지판·버섯 오두막(m), 레슨 2~5는 덤불 아치 뒤 회보라 땅 + 구름. 타타(Phonics Run 3D 모델)가 현재 칸 옆에서 손을 흔들고,
  레슨을 끝내면 다음 칸으로 걸어간다. 드래그·휠로 좌우 이동.
- **레슨·결과**: 듀오링고처럼 단순한 흰 화면(사용자 2026-12-07 "학습 화면은 듀오링고처럼 정말 씸플해야해"). 위 진행 바, 왼쪽 타타 + 말풍선(다시 듣기),
  가운데 키캡 보기 카드, 아래에서 올라오는 정답 바(민트 Great! / 피치 Try again!). 오른쪽 위 별 3개(틀리면 하나 날아감).
- **모션은 필요한 곳에만**("캐릭터의 모션이나 문제를 맞췄을때 다음레벨로 넘어갈때"): 타타 반응(정답 = 점프 포즈로 깡충, 오답 = 흔들, 말할 때 들썩,
  글자 단계 = 책 든 포즈), 정답 카드 팝 + 체크 배지 + 색종이, 진행 바 반짝, 결과 별 3개 순차 등장, 지도에서 끝낸 칸 별 팝 → 타타가 다음 칸까지
  깡충깡충 → 새 칸이 튀어 오름 → START.
- **캐릭터**: 3D 모델 대신 타타 공식 2D 이미지(서 있기·점프·책 — 홍보 페이지 컷아웃). 지도에서는 세워 둔 판처럼(guide2d.js).

## 파일
| 파일 | 역할 |
|---|---|
| `js/main.js` | 흐름(홈 ↔ 레슨 ↔ 결과), 문제 8종(DOM), 저장, 말하기 판정, 모션, 테스트 훅 `PP.tapAt` |
| `js/gfx.js` | 렌더러·재질(clay)·캔버스 텍스처·점토 글자(획 → 튜브)·피킹·애니메이션·색종이 |
| `js/props.js` | 점토 소품: 나무 4종·덤불·꽃·버섯·바위·아치·표지판·별·자물쇠·상자·구름·칸(stop) |
| `js/home3d.js` · `js/guide2d.js` | 홈 정원(칸 별 팝·새 칸 팝 포함) / 지도 위 2D 타타 |
| `js/plan.js` · `tools/build_plan.py` · `data/constella/` | Lesson Plan 스냅숏 → 18칸(생성물) |
| `js/course.js` | 확인 퀴즈의 문제(meet · say · sort · trace · speak) · 복습 생성 · 글자 획(M m N n W w u) |
| `css/ui.css` | 홈 HUD(젤리 판·라인 아이콘) + 레슨·결과(흰 바탕, 키캡 카드, 모션 키프레임) |
| `js/audio.js` · `voice.js` · `words.js` · `mic.js` · `stt*` · `phonics-api.js` · `phonics-progress.js` | v1과 같음(음성 77개, 레슨팩 그림 27장) |

## 확인
- 주소: `?reset` · `?demo=3` · `?node=say&auto` · `?fake=ok,wrong,silence` · `?debug` · `?nohint`
- 화면: `uv run --with playwright python tools/shots3d.py [--size 1024x768] [--only home|listen|…|result]` → `~/.cache/agent-scratch/phonics-path/v2`
- 모션 순간: `uv run --with playwright python tools/moments.py` (정답·오답·칸 이동 장면)
- 흐름: `uv run --with playwright python tools/flow.py` (지도에서 칸 누르기 → 콘텐츠 NEXT · 게임 선반 · 퀴즈 → 결과 → 다음 칸 이동까지 18칸 전부)
- 칸 화면: `uv run --with playwright python tools/stops.py [--size 1024x768]` (노래·챈트·단어·퀴즈·게임 선반)
- 셸 시안: `tools/shellshots.py a|c` (탭별 16:9·4:3) · `tools/shellflow.py a|c` (스텝 → 학습 → 나가기, 노래 → 복귀) · `tools/shellmotion.py c` (전환 모션 프레임)
- 레슨 3 흐름: `tools/flow.py 0 3 [--only id,id] [--shots]` (새 화면: 모든 활동 자동 풀이, 일부는 일부러 틀림)
- 첫 화면 확인: `tools/learnshots.py <stop…>` · 시작 흐름: `tools/startshots.py [--size 1024x768]`
- 3D 레슨 무대(반려된 v2 중간안): `_archive/v2-3d-stage/`
- 렌더 확인 페이지: `dev/home.html?done=3`

## 남은 것
시안 A–F 중 선택, 별을 쓸 곳(타타 꾸미기 — Phonics Run 옷장 재사용 가능), 배경음악, 문제 유형별 손 시범, 폰 가로, 콘텐츠 주소를 운영 서버로, 배포·런처 등록.
