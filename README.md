# 온라인 한글 입력기 (Online Hangul Input)

**온라인 한글 입력기(OHI)**는 운영체제에 별도의 한글 입력기를 설치하지 않고 웹에서 한글·영문 자판을 사용하거나 화상 자판으로 문자를 입력할 수 있는 입력기입니다.

이 저장소의 입력기는 **이호석 님의 온라인 한글 입력(Online Hangul Input)**을 바탕으로 **팥알 님의 수정판**을 거쳐 여러 자판 및 입력 편의 기능을 더한 판입니다. 기존 한글 조합 기능을 최대한 유지하면서, 두벌식의 겹받침 갈마들이·순아래·부분 모아치기(초·중성 모아치기) 기능은 별도 확장 파일로 관리합니다. 또한 직결식 글꼴을 이용한 가상 기계식 타자기를 별도 기능으로 제공합니다. 한국어·영어 화면 전환, 선택 자판 표시 및 자동 펼치기, 입력 설정을 담은 공유 주소를 지원합니다.

- **신세기 수정판:** https://ssgi.kr/ohi
- **팥알 수정판:** https://ohi.pat.im
- **이호석 원판:** http://ohi.pat.im/org
- **팥알 님의 OHI 설명:** https://pat.im/910
- **신세기 수정판 저장소:** https://github.com/sinseiki/ohi

> 이 문서는 **2026년 12월 18일의 소스 구성**을 기준으로 작성한 **개발·유지보수 안내서**입니다.
자판의 사용법을 모두 열거하기보다는 코드의 구성, 연결 관계, 변경 위치에 중점을 둡니다.

## 1. 실행과 개발 환경

이 판은 별도의 프레임워크나 번들러 없이 동작하는 **정적 HTML + 일반 JavaScript** 프로젝트입니다. 웹페이지를 사용하는 데 Node.js나 TypeScript가 필요하지 않습니다. 다만 두벌식 확장, 가상 타자기 또는 국제화 소스를 수정하고 다시 생성할 때에는 TypeScript 컴파일러가 필요합니다.

```text
.
├── README.md              # 이 개발·유지보수 안내서
├── index.html             # 사용자 화면, 메뉴, 화면 모양, 스크립트 불러오기
├── keyboard_layouts.js    # 주요 한글·영문 자판 배열 및 관련 조합 규칙
├── additional_layouts.js  # 기타·옛 배열·실험적 배열과 관련 규칙
├── ohi.js                 # OHI 본체: 글쇠 이벤트, 문자 조합, 화면 자판, 옵션
├── ohi-extension.ts       # OHI 확장 기능: 두벌식 부가기능·부분 모아치기의 TypeScript 원본
├── ohi-extension.js       # 컴파일 결과
├── ohi-i18n.ts            # 국제화 및 한국어·영어 번역 사전
├── ohi-i18n.js            # 컴파일 결과
├── tsconfig.json          # TypeScript 컴파일 설정
└── virtual-typewriter/    # OHI 가상 기계식 타자기
    ├── README.md             # 설명과 지원 자판 소개
    ├── virtual-typewriter.ts # 직결식 글꼴(woff2) 불러오기, 직결식 배열, 글쇠 입력, 글상자 상태 관리
    ├── virtual-typewriter.js # 컴파일 결과
    ├── directgothic-ksx5002.woff2
    ├── directgothic-391.woff2
    ├── directgothic-sin3p2.woff2
    └── directgothic-semoe.woff2
```

### 실행

위의 폴더 구조를 유지한 채 `index.html`을 여시면 됩니다. 가상 기계식 타자기의 글꼴 불러오기까지 시험하려면 로컬 HTTP 서버를 사용하는 것을 권장합니다. 저장소의 맨 위 폴더에서 다음 명령을 실행할 수 있습니다.

```bash
python -m http.server 8000
```

그다음 `http://localhost:8000/`에 접속합니다. 기본 설정은 **한국 표준 두벌식**, 영문 **QWERTY**, 기준 자판 **QWERTY**, 한글 입력 상태입니다. 화면 언어는 URL의 `lang`, 저장된 언어 설정, 브라우저 언어 순으로 결정합니다. 화면 언어와 한·영 입력 상태는 서로 독립적입니다.

### TypeScript 파일 컴파일

두벌식 확장은 `ohi-extension.ts`, 가상 기계식 타자기는 `virtual-typewriter/virtual-typewriter.ts`, 국제화는 `ohi-i18n.ts`에서 수정합니다. 저장소의 맨 위 폴더에서 기존 `tsconfig.json`을 사용하여 세 파일을 함께 컴파일합니다.

```bash
tsc -p tsconfig.json
```

현재 설정은 `target: ES2020`, `module: None`, `lib: [ESNEXT, DOM, DOM.Iterable]`, `strict: false`, `skipLibCheck: true`입니다. `DOM.Iterable`은 `FontFaceSet` 및 DOM 목록의 순회에 필요합니다. 별도로 엄격한 자료형 검사를 할 때에는 다음 명령을 사용합니다.

```bash
tsc -p tsconfig.json --noEmit --strict
```

컴파일하면 원본과 같은 폴더에 실행용 JavaScript 파일이 생성됩니다. 생성 파일을 수작업으로 수정하지 않습니다.

`namespace OHIExtension`, `namespace VirtualTypewriter` 및 전역 객체 `ohi_i18n`을 브라우저의 일반 스크립트에서 사용하므로 **ES 모듈로 임의 변경하지 않습니다.** 본체 `ohi.js`는 JavaScript와 JSDoc을 유지하며, 위 TypeScript 검사가 본체 전체의 `checkJs` 검사 통과를 의미하지는 않습니다.

## 2. 파일별 역할

| 파일 | 담당 기능 | 수정하는 경우 |
| --- | --- | --- |
| `index.html` | 자판 메뉴, 설명, 글상자, 옵션·배열표 자리, CSS, 밝고 어두운 화면 | 화면 배치, 메뉴 명칭, 도움말, 공유 화면 변경 |
| `keyboard_layouts.js` | 주된 자판 배열, 자판 메타데이터, 기본 조합표·줄임말표 | 기본 제공 자판이나 그 조합 규칙 변경 |
| `additional_layouts.js` | 보조·이전·연구용 자판 및 조합표 | 추가 제공 자판 변경 |
| `ohi.js` | 초기화, 이벤트 연결, 한글 조합, 화상 자판, 옵션, 상태·선택 표시, 공유 주소, 공통 HTML 특수 문자 변환 | 기존 입력 엔진 및 확장 연결 지점 변경 |
| `ohi-extension.ts` | 두겹이·두줄이 순아래, 겹받침 갈마들이, 두벌식 부분 모아치기(초·중성 모아치기) | 해당 확장 기능과 호환 규칙 변경 |
| `ohi-extension.js` | `ohi-extension.ts`를 컴파일한 실행 파일 | **직접 수정하지 않음** |
| `ohi-i18n.ts` | 언어별 고정 식별자 번역표, 언어 선택·전환, 번역 표시 및 자판 이름 조회 | 번역·다국어 UI 변경 |
| `ohi-i18n.js` | 국제화 TypeScript 원본을 컴파일한 실행 파일 | **직접 수정하지 않음** |
| `tsconfig.json` | TypeScript 공통 컴파일 설정 | 컴파일 대상·자료형 검사 설정 변경 |
| `virtual-typewriter/virtual-typewriter.ts` | 가상 타자기의 배열 등록, 글꼴 불러오기, 입력·전환·편집 제한 | 가상 타자기 기능 변경 |
| `virtual-typewriter/virtual-typewriter.js` | 가상 타자기 TypeScript 원본을 컴파일한 실행 파일 | **직접 수정하지 않음** |
| `virtual-typewriter/directgothic-*.woff2` | 자판별 직결식 글꼴 | 활자 모양·인자 위치·전진량 변경 |
| `virtual-typewriter/README.md` | 가상 기계식 타자기 원리, 지원 자판과 사용법 | 가상 타자기 안내 변경 |

### 스크립트를 불러오는 순서

`index.html`은 아래 순서로 스크립트를 불러옵니다.

```html
<script src="ohi-i18n.js"></script>
<script src="keyboard_layouts.js"></script>
<script src="additional_layouts.js"></script>
<script src="virtual-typewriter/virtual-typewriter.js"></script>
<script src="ohi.js"></script>
<script src="ohi-extension.js"></script>
```

국제화 스크립트는 먼저 화면 언어를 정하고 `DOMContentLoaded`에서 번역 식별자가 붙은 요소의 문구를 적용합니다. `ohi-i18n.ts`의 `translate('attr'|'html', ...)`은 본체 `ohi.js`의 `escape_html()`을 사용합니다. 국제화 파일을 먼저 불러와도 이 함수는 스크립트를 모두 읽은 뒤 호출하므로 현재의 불러오기 순서를 유지할 수 있습니다. 가상 타자기는 기존 `K3_91_layout`을 참조하여 배열을 등록하므로 배열 파일 뒤, 본체 앞에 둡니다. `OHIExtension`은 본체 뒤에 불러옵니다. 본체는 `DOMContentLoaded` 또는 문서가 이미 준비된 시점에 `ohiInitialize()`를 호출합니다. 이 함수가 `ohiStart()`, `url_query()`, 배열표 표시를 처리하고 성공한 뒤 `init_layout_menu()`를 호출합니다. HTML의 `onload`는 테마 단추 상태를 맞추는 `syncThemeToggle()`에 사용합니다.

`index.html`에는 별도의 HTML 틀, 자판 메뉴, 고정 너비 중심의 CSS가 들어 있습니다. 화면 너비·체크박스 이름을 변경할 때는 **옵션 생성 함수뿐 아니라 CSS의 가로 공간 제약**도 확인해야 합니다.

## 3. OHI 본체 구조

### 3.1 글쇠 입력 흐름

`ohiInitialize()`가 입력기를 처음 마련하고 `ohiStart()`가 입력 대상과 보람줄을 준비하며 글쇠 이벤트를 등록합니다. 입력 이벤트는 초기화가 성공한 상태에서만 처리합니다. 단축키, 가상 기계식 타자기, 두벌식 부분 모아치기 및 세벌식 모아치기는 `keydown`에서 처리하고, 일반 이어치기의 문자 입력은 기존 `keypress` 경로를 유지합니다.

```text
물리 글쇠 입력
    │
    ├─ ohiKeydown()
    │      ├─ 자판 전환 단축키
    │      ├─ 가상 타자기 → VirtualTypewriter.keydown() → putText()
    │      ├─ OHIExtension.tryKeydown() → 두벌식 부분 모아치기
    │      ├─ 세벌식 모아치기 → pressed_key_accumulation()
    │      └─ 그 밖의 글쇠 → 기존 특수 글쇠 처리
    ├─ ohiKeypress() : 일반 이어치기 문자의 변환 및 입력
    │      ├─ 가상 타자기 또는 onkeypress_skip 상태 → 건너뜀
    │      ├─ 영문 → ohiRoman()
    │      └─ 한글 → ohiHangeul2() 또는 ohiHangeul3()
    └─ ohiKeyup()
           ├─ 가상 타자기 → 건너뜀
           ├─ 세벌식 모아치기 → release_moachigi_key(), finish_moachigi_chord()
           └─ 두벌식 부분 모아치기 → OHIExtension.tryPartialKeyup()
```

입력 함수는 자판 배열에서 문자값을 읽고 한글 조합 상태를 갱신합니다. 실제 글상자 값·선택 영역 반영에는 `ohiInsert()`, `ohiInput()`, `ohiSelection()` 등이 사용됩니다.

**주의:** `onkeypress_skip`과 기본 동작 막기를 통해 중복 입력을 방지합니다. 세벌식 모아치기의 일반 문자는 `keydown`의 `e.key`에 문자 정보가 있어야 합니다. 문자 정보 없이 `keypress`만 전달되는 옛 입력 환경을 위한 별도 우회 경로는 추가하지 않았습니다. 운영체제나 브라우저가 먼저 차지한 단축키는 웹 페이지에서 받지 못할 수 있습니다.

### 3.2 주요 함수

| 함수 | 역할 |
| --- | --- |
| `ohiInitialize()` | 최초 초기화 및 실패 시 브라우저 기본 입력 복원 |
| `ohiStart()` | 현재 자판에 맞춘 입력기 준비, 상태 표시, 최초 이벤트 연결 |
| `ohiChange()`, `ohiChange_KE()`, `ohiChange_KBD_type()` | 자판·한영 상태·기준 자판 변경 |
| `find_layout_info()`, `find_current_layout_info()`, `find_current_layout()` | 자판 정보 및 실제 적용 배열 조회 |
| `ohiKeydown()`, `ohiKeypress()`, `ohiKeyup()` | 글쇠 이벤트 분기 |
| `ohiHangeul2()`, `ohiHangeul3()` | 두벌식·세벌식 입력 처리 |
| `ohiHangeul3_moa()` | 세벌식 모아치기 묶음 조합 |
| `ohiDoubleJamo()` | OHI 내부 낱자 코드의 겹낱자 조합 판별 |
| `NFD_hangeul_input()` | 첫가끝 방식의 낱자 조합 |
| `complete_hangeul_syllable()` | 현재 한글 조합 마무리 |
| `ohiHangeul_backspace()`, `ohiBackspace()` | 조합 상태에 따른 지우기 |
| `show_options()` | 사용 중인 자판과 기능에 따른 옵션 표시 |
| `show_keyboard_layout()`, `tableKey_press()`, `tableKey_clicked()` | 화상 자판 생성·눌림 표시·화상 글쇠 입력 |
| `ohiKeyswap()`, `reset_table_shift()` | 기준 자판에 맞춘 글쇠값 변환, 일회성 화상 윗글쇠 상태 초기화 |
| `show_keyboard_layout_info()` | 선택 자판 및 입력 방식 설명 표시 |
| `url_query()` | URL 질의 문자열의 자판 및 입력 설정 적용 |
| `ohi_physical_key()` | 물리 글쇠 이름 조회 및 누락 시 추정 |
| `register_moachigi_key()`, `release_moachigi_key()`, `clear_moachigi_keys()` | 두 모아치기 방식의 공통 눌림 상태 관리 |
| `moachigi_unknown_keyup()` | 불확실한 놓임 이벤트에서 묶음 확정 여부 판단 |
| `flush_moachigi_input()`, `complete_input_before_layout_change()` | 입력 대상·자판 전환 전에 대기 중인 묶음 및 조합 처리 |
| `ohi_layout_menu_action()` | 메뉴의 `onclick`에서 자판 구분 및 식별자 추출 |
| `show_selected_layout_menu()`, `open_selected_layout_menu()` | 고른 자판 표시 및 해당 메뉴 펼치기 |
| `shareOptions`, `addShareOptions()`, `readShareOptions()` | 공유 주소의 불리언 설정 생성·해석에 공통 대응표 사용 |
| `update_layout_share_url()`, `copy_layout_share_url()` | 현재 자판과 설정을 담은 공유 주소 생성·복사 |
| `escape_html()` | HTML 문자열에 넣을 때 `&`, 따옴표, 꺾쇠 등을 문자 참조로 바꿈 |
| `ohi_ui_translate()`, `ohi_ui_title()` | 하나의 번역 진입점으로 문구·HTML 속성·번역용 요소를 생성하고 풀이 글 속성을 함께 작성 |

### 3.3 한글 조합 상태

OHI는 완성형 요즘한글을 위한 `ohiQ`와 첫가끝 조합을 위한 `NFD_stack`을 함께 사용합니다.

- `ohiQ`: 길이 9의 배열. `[첫소리 3칸, 가운뎃소리 3칸, 끝소리 3칸]`을 담습니다. 각 칸의 값은 OHI 내부 부호계에 속하며 일반 유니코드 자모값과 혼동하면 안 됩니다.
- `ohiRQ`, `prev_ohiQ`, `prev_ohiRQ`: 조합에 필요한 부가 상태와 이전 조합 정보입니다.
- `NFD_stack`: 첫가끝 낱자, 조합된 낱자, 가상 낱자 등에 관한 상태입니다.
- `pressed_keys`, `pressing_keys`, `moachigi_held_keys`: 모아 둔 글쇠값, 아직 놓지 않은 글쇠 수, 물리 글쇠 이름의 `Set`입니다. 두 모아치기 방식이 공유합니다.
- `moachigi_target`, `composition_target`: 각각 묶음을 시작한 글상자와 한글을 조합 중인 글상자입니다.
- `partialPending`, `repeatingPartialKey`: 두벌식 확장에서 부분 모아치기 대기 여부 및 반복 입력 글쇠를 따로 기억합니다.
- `prev_cursor_position`: 줄임말 등으로 들어간 글자를 지울 때 필요한 선택 영역의 이전 위치입니다.

겹받침·순아래를 추가할 때는 **화면에 표시하는 결합 문자값**과 **다음 글쇠를 처리하기 위한 내부 낱자 상태**가 다를 수 있습니다. 임의로 `ohiQ`를 완성형 코드 하나로 치환하면 지우기·도깨비불·받침 이동이 달라질 수 있습니다.

### 3.4 입력 방식 구분

- **이어치기:** 들어온 낱자를 차례대로 `ohiHangeul2()` 또는 `ohiHangeul3()`에서 조합합니다.
- **세벌식 모아치기:** `3m-` 계열 자판이 글쇠 묶음을 수집한 뒤 `ohiHangeul3_moa()`에서 조합하고, 해당 자판의 줄임말 규칙도 사용할 수 있습니다.
- **두벌식 부분 모아치기:** 지원 자판에서 겹쳐 누른 글쇠의 순서만 일부 정정하여 **기존 `ohiHangeul2()`에 한 글쇠씩 다시 전달**합니다. 세벌식 모아치기 엔진을 대체하지 않습니다.
- **첫가끝·옛한글:** 자판 정보와 현재 옵션에 따라 `NFD_hangeul_input()` 등 별도 조합 경로를 사용합니다.
- **가상 기계식 타자기:** 한글 조합 함수를 거치지 않고 쿼티 기준 문자를 기록하며, 직결식 글꼴로 한글 활자를 나타냅니다.

### 3.5 물리 글쇠 식별과 조합 경계

`ohi_physical_key()`를 세벌식 모아치기, 두벌식 부분 모아치기, 가상 타자기 및 자판 전환 단축키에서 공통으로 사용합니다. `KeyboardEvent.code`를 우선하고, 없거나 `Unidentified`이면 `keyCode`, `location`, `key`와 기준 자판의 배열을 이용해 글쇠 위치를 추정합니다. 오른쪽 숫자판은 일반 숫자 글쇠와 구별합니다.

모아치기는 같은 물리 글쇠의 놓임을 확인하여 묶음을 마무리합니다. 다만 Shift를 먼저 놓는 등으로 추정한 글쇠 이름이 달라지고 신뢰할 만한 식별값이 없을 때에는 `moachigi_unknown_keyup()`에 따라 대기 묶음을 먼저 확정할 수 있습니다. 이는 눌림 상태가 남는 문제를 방지하기 위한 방어 처리이며, 모든 불완전한 이벤트에서 실제 물리 글쇠를 정확히 복원할 수 있다는 뜻은 아닙니다.

글상자를 벗어나거나 마우스로 글을 넣을 자리를 바꾸거나 창이 초점을 잃을 때에는 대기 중인 입력을 마무리합니다. 자판·기준 자판 전환 전에도 `complete_input_before_layout_change()`로 모아치기, 한글 조합, 줄임말 및 확장 상태를 정리합니다.

### 3.6 초기화 및 실패 복구

| `ohi_initialization_state` | 뜻 |
| --- | --- |
| `0` | 마련하기 전 |
| `2` | 마련하는 중 |
| `1` | 마련됨 |
| `-1` | 마련하지 못함 |

`ohiInitialize()`는 한 번만 실행되도록 상태값을 확인합니다. 준비 전에는 OHI 글쇠 처리를 하지 않으며, 초기화 중 예외가 발생하면 글상자의 `inputmode` 제한과 마우스 처리 연결을 제거하고 보람줄·화상 배열표를 감춥니다. 이후 화면 탭을 바꾸어 `show_keyboard_layout()`을 호출해도 실패 상태에서는 배열표를 다시 나타내지 않습니다. 브라우저 기본 입력으로 돌아가도록 하는 처리이지 OHI 자체를 자동으로 재시작하는 기능은 아닙니다.

## 4. 자판 배열과 조합표 관리

### 4.1 배열 정보

`keyboard_layouts.js`와 `additional_layouts.js`는 일반 자판 정보를 객체로 등록합니다. 가상 타자기용 자판은 `VirtualTypewriter.layouts`에 따로 등록하며, `find_layout_info()`에서 함께 조회합니다. 주요 속성은 다음과 같습니다.

| 속성 | 의미 |
| --- | --- |
| `KE` | `Ko` 또는 `En` |
| `type_name` | 코드에서 쓰는 자판 식별자 |
| `full_name` | 화면에 나타낼 자판 이름 |
| `layout` | 기본 글쇠 배열 |
| `sublayout` | 보조 배열 및 화상 자판용 부가 표시 |
| `capslock_layout` | Caps Lock 상태에서의 배열(있는 경우) |
| `extended_hangeul_layout` | 한글 확장 배열 |
| `extended_sign_layout` | 기호 확장 배열 |
| `hangeul_combination_table` | 이어치기 낱자 조합 규칙 |
| `hangeul_convenience_combination_table` | 편의 조합 규칙 |
| `ieochigi_hangeul_abbreviation_table` | 이어치기 줄임말 규칙 |
| `moachigi_hangeul_combination_table` | 세벌식 모아치기 낱자 조합 규칙 |
| `moachigi_multikey_abbreviation_table` | 글쇠 묶음 기준 줄임말 규칙 |
| `moachigi_hangeul_abbreviation_table` | 낱자 묶음 기준 줄임말 규칙 |
| `old_hangeul_layout_type_name` | 해당 자판과 연결된 옛한글 배열 이름 |
| `link` | 자판을 설명하는 외부 링크 |
| `virtual_typewriter_font` | 가상 타자기용 직결식 글꼴 식별자 |

배열은 **ASCII 코드 33(`!`)부터 126(`~`)까지의 글쇠 위치**를 기준으로 하므로 일반적으로 `layout[key - 33]`으로 조회합니다. 문자값은 유니코드 부호값이며, 일부 자판은 한 글쇠 위치에 배열 형태의 복수 값을 둘 수 있습니다. 값이 항상 하나의 숫자라고 가정하면 안 됩니다.

### 4.2 자판 식별자 관례

소스에 다음 관례가 사용됩니다.

- `2-`: 두벌식 자판
- `3-`: 공세벌식 등 세벌식 자판
- `Sin3-`: 신세벌식 계열
- `3m-`: 모아치기 세벌식 계열
- `3t-`, `4t-`: 기존 OHI의 타자기용 배열(한글 조합 경로 사용)
- `3v-`: 가상 기계식 타자기 배열(직결식 글꼴 사용)
- 끝의 `-y`: 옛한글 배열
- 끝의 `_gm`: 일부 갈마들이 배열

이는 OHI에서 사용하는 **코드 식별자 관례**입니다. `3v-`는 가상 타자기 기능을 구분하는 내부 식별자이며, 화면의 두벌식·세벌식 분류를 결정하는 이름은 아닙니다. 화면에 보이는 이름을 짧게 바꾸더라도 기존 식별자는 유지하는 편이 안전합니다.

### 4.3 현재 주요 자판

| 화면 구분 | `type_name` | 참고 |
| --- | --- | --- |
| 표준 | `2-KSX5002` | KS X 5002 두벌식 |
| 국규 | `2-KPS9256` | KPS 9256 두벌식 |
| 두줄이 | `2-Dujule` | 두벌식 줄맞춤 e |
| 3-90 | `3-90` | 공병우 세벌식 계열 |
| 3-91 | `3-91` | 공병우 최종 자판 |
| 신세벌식 P2 | `Sin3-P2` | 신세벌식 계열 |
| 참신세벌식 | `Sin3-Cham` | 참신세벌식 |
| 세모이 | `3m-Semoe` | 세벌식 모아치기 e |
| 가온한글26KM | `2-Gaon26KM` | 보조 자판 목록에 등록 |

이 표는 주요 사례만 보여 줍니다. 전체 지원 자판은 두 배열 파일의 `keyboard_layouts.push(...)`, `additional_layouts.push(...)`에서 확인하십시오. 가상 타자기용 배열 네 가지는 6절에서 따로 설명합니다. `index.html`의 메뉴와 `ohiChange_between_same_type()`의 순환 목록은 **별도로 관리**하므로, 배열을 등록했다고 자동으로 주 메뉴에 표시되지는 않습니다. 메뉴에 등록된 배열은 자판을 바꾸면 선택 표시가 갱신되고, 해당 한글 자판이 접힌 갈래에 있으면 자동으로 펼쳐집니다. 메뉴에 없는 배열은 순환으로 선택할 수 있어도 메뉴에는 나타나지 않습니다.

### 4.4 새 자판을 추가하는 순서

1. 해당 배열 파일에 자판 배열과 필요한 조합표를 정의합니다.
2. `keyboard_layouts` 또는 `additional_layouts`에 `KE`, `type_name`, `full_name`, `layout` 등을 등록합니다.
3. 실제 입력을 확인한 후 필요한 경우 `index.html`에 선택 메뉴를 추가합니다.
4. 주요 자판 순환 기능에도 넣으려면 `ohiChange_between_same_type()`의 목록을 수정합니다.
5. 메뉴 이름과 자판 설명의 영어 번역이 필요하면 `ohi-i18n.ts`의 언어별 `messages`와 자판 식별자 대응표 `layoutKeys`를 수정합니다. 정적 메뉴 문구에는 알맞은 `data-ohi-*` 식별자를 붙입니다.
6. 순아래·부분 모아치기 같은 확장을 지원해야 한다면 `ohi-extension.ts`의 **지원 자판 판별과 조합 가능 조건**을 함께 확인합니다.
7. 화상 자판, 지우기, 겹받침 분해, 영문 전환, 메뉴 표시 및 공유 주소를 포함하여 회귀 검증합니다.

가상 기계식 타자기용 배열은 일반 배열 파일을 수정하지 않고 `virtual-typewriter.ts`의 `layouts`와 해당 직결식 글꼴에서 관리합니다. 자세한 변경 위치는 6절을 참고하십시오.

## 5. 두벌식 부가기능 (`OHIExtension`)

`ohi-extension.ts`는 원본 본체 함수를 덮어쓰지 않고, `ohi.js`가 정해진 지점에서 호출하는 **전역 `OHIExtension` 이름 공간**으로 작성되어 있습니다.

### 5.1 두겹이·두줄이 순아래

확장 대상은 다음 두 자판입니다.

- `2-KSX5002`: **두겹이 순아래**
- `2-Dujule`: **부가기능 순아래**

`initializeLayouts()`가 각 자판의 바탕 배열과 겹받침을 추가한 배열을 준비하고, `syncLayout()`은 기능 상태에 따라 자판 정보 객체의 `layout` 참조를 바꿉니다. 그 결과 입력 엔진과 화상 자판이 같은 활성 배열을 조회합니다.

다음은 두 자판의 확장에서 **시프트 윗글쇠 I/J/K/L**에 추가되는 받침입니다.

| 윗글쇠 | 두겹이 순아래 | 부가기능 순아래 |
| --- | --- | --- |
| `I` | ㅆ | ㅄ |
| `J` | ㄶ | ㄶ |
| `K` | ㅄ | ㄺ |
| `L` | ㄺ | ㄲ |

- `tryAlternateShift()`: 두겹이에서는 `;`, 두줄이에서는 `/` 글쇠를 이용하여 **바로 앞 낱자**를 바꿉니다. 일반 Shift를 잠그거나 다음 글쇠에 적용하는 기능이 아닙니다.
- `tryDoubleFinal()`: 홀소리와 받침을 같은 글쇠 자리에 놓은 부분에서 문맥에 맞게 받침을 선택합니다. 현재 홀소리와 결합할 수 있는 겹홀소리가 있으면 기존 조합을 우선합니다.
- `findFinalParts()`: 겹받침을 이루는 두 닿소리를 찾아 OHI가 다음 홀소리·되걸음쇠를 처리할 수 있도록 내부 상태를 보존합니다.
- `renderAlternateShiftKey()`: 해당 확장을 사용할 때 화상 자판에 대체 시프트 표시를 덧씁니다.

부가기능의 체크 상태는 자판마다 `extendedEnabled`에 **따로 보관**합니다. `isEnabled()`는 체크 상태뿐 아니라 **현재 자판과 입력 방식**도 확인합니다.

**거듭 순아래(`option.sunalae`)와 두겹이·두줄이 순아래는 서로 배타적**입니다. 하나를 켜면 다른 하나의 체크 상태를 끄며, 끈 기능이 자동으로 복원되지는 않습니다.

### 5.2 부분 모아치기(초·중성 모아치기)

부분 모아치기는 다음 네 가지 **두벌식 자판**에서 사용할 수 있습니다.

| 지원 자판 | `type_name` |
| --- | --- |
| 표준 | `2-KSX5002` |
| 국규 | `2-KPS9256` |
| 두줄이 | `2-Dujule` |
| 가온한글26KM | `2-Gaon26KM` |

부분 모아치기는 **시간 제한을 정해 글쇠 묶음을 만드는 방식이 아닙니다.** 실제 눌린 물리 글쇠 상태는 본체의 `moachigi_held_keys`, `pressed_keys`, `pressing_keys`, `moachigi_target`으로 관리합니다. 확장 파일은 `partialPending`으로 두벌식 묶음인지 구별합니다. **등록된 글쇠를 모두 놓았을 때** 수집한 묶음을 확정하며, 명확히 식별된 관계없는 `keyup`은 무시합니다. 식별이 불확실할 때는 공통 방어 처리에 따라 먼저 확정할 수 있습니다.

```text
글쇠를 누름
  └─ tryKeydown()
       ├─ 대상 글쇠인가? → handlePartialKeydown()에서 묶음에 수집
       └─ 대상 밖의 글쇠인가? → 앞 묶음을 먼저 확정하고 기존 처리에 맡김

마지막으로 등록된 글쇠를 놓음
  └─ tryPartialKeyup()
        ├─ 명확히 식별된 다른 글쇠 → 무시
        ├─ 놓임을 식별하기 어려운 경우 → 필요하면 묶음 확정
       └─ 모두 해제됨 → flushPartialChord()
                            └─ reorderPartialKeys()
                                 └─ 순서를 정정한 글쇠를 ohiHangeul2()에 차례대로 전달
```

`reorderPartialKeys()`는 길이가 **2~3개인 묶음**에 한하여 제한된 정정을 수행합니다.

- **닿소리 1개 + 홀소리 1~2개:** 첫소리 → 홀소리 순서로 정리합니다.
- **홀소리 2개:** 겹홀소리가 될 수 있는 쪽으로 순서를 정정합니다.
- **닿소리 2개:** 역순으로만 겹받침이 가능하면 순서를 뒤집습니다.
- **그 밖의 묶음:** 원래 순서를 유지합니다. 길이가 4개 이상인 묶음도 임의로 재배열하지 않습니다.

자동 반복 입력은 겹누름 묶음에 중복 누적하지 않고, 대기 중인 묶음을 확정한 뒤 기존 `ohiHangeul2()`로 처리합니다. 눌림과 해제는 공통 `ohi_physical_key()`로 같은 물리 글쇠를 식별합니다. `code`가 없더라도 다른 이벤트 정보로 위치를 추정하며, 끝내 물리 글쇠를 알아낼 수 없는 누름은 대기 중인 묶음을 확정하고 본래 입력 경로에 맡깁니다.

묶음을 만들 때는 공통 `moachigi_target`에 **입력을 시작한 요소**를 기억합니다. 다른 입력창으로 포커스를 옮기거나, 브라우저가 포커스를 잃거나, 마우스로 입력 위치를 바꾸거나, 부분 모아치기 옵션·자판·기준 자판을 전환하면 먼저 기존 묶음을 그 요소에 확정하고 내부 눌림 상태를 정리합니다. 눌림 자료는 세벌식 모아치기와 공유하지만, `partialPending`을 이용하여 다른 방식에서 모아 둔 글쇠를 잘못 비우지 않도록 합니다.

#### `ㅑ+ㅣ`, `ㅕ+ㅣ` 조합

일반 겹홀소리 규칙 외에 OHI 본체가 별도로 처리하는 다음 조합도 부분 모아치기 순서 판별에 반영되어 있습니다.

| 낱자 | 결과 | 적용 조건 |
| --- | --- | --- |
| `ㅑ + ㅣ` | `ㅒ` | 거듭 순아래 또는 국규·가온한글26KM 등 기존 본체 허용 조건 |
| `ㅕ + ㅣ` | `ㅖ` | 위와 같음 |
| `ㅇ + ㅣ + ㅑ` | `얘` | 위 조합이 허용되는 자판·상태에서 순서 정정 |
| `ㅇ + ㅣ + ㅕ` | `예` | 위 조합이 허용되는 자판·상태에서 순서 정정 |

이 예외는 `canCombineVowels()`에 구현되어 있습니다. **부분 모아치기를 켰다는 이유만으로 기존 자판에 없던 겹홀소리 조합을 새로 추가하지 않습니다.** 예를 들어 일반 표준 두벌식에서 거듭 순아래를 끄면 해당 조합은 기존 방식대로 처리됩니다.

#### 지원하지 않는 조합 방식

`isPartialEnabled()`는 아래 조건에서 거짓을 반환합니다.

- 현재 한글 두벌식 지원 자판이 아닌 경우
- **옛한글 입력**, **첫가끝 강제 조합**, **풀어쓰기** 중인 경우
- OHI 입력 기능을 꺼 둔 경우

세모이(`3m-` 계열)의 기존 모아치기는 `is_moachigi_input()`과 `ohiHangeul3_moa()`가 담당하며, 여기의 두벌식 부분 모아치기와 **별개**입니다.

### 5.3 옵션 렌더링과 표시 조건

`ohi.js`의 `show_options()`는 기본 옵션을 만들고, `OHIExtension.renderOptions(opts)`로 확장 옵션을 연결합니다. 확장 쪽은 필요한 요소를 최초 한 번 만들고 체크 상태·표시 여부를 다시 설정합니다. 두겹이·두줄이 확장 옵션에서는 자판별 번역 식별자, 한국어 대체 문구, 설명 주소를 한 객체로 묶어 중복 분기를 줄였습니다. 풀이 글은 `ohi_i18n.setTitle(label, id)`로 번역 식별자 지정과 실제 `title` 설정을 함께 처리합니다.

현재 화면에 사용하는 명칭은 다음과 같습니다.

| 화면 옵션 | 코드상의 상태·함수 | 의미 |
| --- | --- | --- |
| **거듭 순아래** | `option.sunalae` | 홀소리를 거듭 눌러 된소리를 입력하는 기존 방식 |
| **두겹이 순아래** | `OHIExtension.setEnabled()` | 표준 두벌식의 두겹이 기능 |
| **부가기능 순아래** | `OHIExtension.setEnabled()` | 두줄이의 겹받침·대체 시프트 기능 |
| **초중성 모아치기** | `OHIExtension.setPartialEnabled()` | 두벌식 겹누름 순서 정정 |
| **옛한글** | `option.enable_old_hangeul_input` | 지원 자판의 옛한글 입력 |

부분 모아치기 또는 두겹이·두줄이 순아래가 활성화되면 `show_options()`가 **옛한글 체크박스를 감추고**, 해제하면 원래의 표시 조건에 따라 복원합니다. **숨김과 체크 상태 변경은 다릅니다.** 현재의 코드에서는 표시하지 않는 옵션의 값까지 일괄 초기화하는 방식이 아니므로, 새로운 충돌 처리 기능을 만들 때에는 표시 조건과 실제 활성 조건을 나누어 살펴야 합니다.

추가 옵션 때문에 화면에서 체크박스가 밀린다면 다음 두 영역을 함께 확인합니다.

1. `ohi.js`의 `show_options()` 및 `ohi-extension.ts`의 `renderOptions()` / `renderPartialOptions()`에서 나타내는 문구
2. `index.html`의 `#middle_options`, `.option`, `.option label`, `.checkbox`에 관한 CSS

화면 명칭은 간결하게 쓰되, 기능의 뜻은 `title`과 도움말 링크에 남기는 방식을 따릅니다. 본체 `show_options()`는 기존의 HTML 문자열 조립 방식을 유지합니다. 이때 `ohi_ui_title(id, original)`이 `data-ohi-title`과 번역된 `title` 속성을 함께 만들어 식별자를 두 번 적는 실수를 막습니다. 예를 들면 다음과 같습니다.

```javascript
'<label ' + ohi_ui_title('oldHangulTip','옛한글 넣기') + '>'
```

일반 문구는 `ohi_ui_translate('html', id, original)`로 번역 식별자가 붙은 `<span>`을 만들며, HTML 속성값에는 `ohi_ui_translate('attr', id, original)`을 사용합니다. 원문만 필요한 경우에는 `ohi_ui_translate('text', id, original)`을 사용합니다. 번역된 HTML 문자열의 특수 문자는 본체의 `escape_html()`에서 처리합니다. 이러한 화면 보조 함수는 **표시 문자열**만 다루며 한글 조합 규칙을 변경하지 않습니다.

### 5.4 화상 자판의 눌림 표시

`ohi.js`의 `tableKey_press()`는 해당 글쇠를 `pressed` 클래스로 표시합니다. 기존 세벌식 모아치기뿐 아니라 **두벌식 부분 모아치기에서도** `pressed_keys`에 모은 여러 글쇠가 표시되도록 확장되어 있습니다.

눌림 표시를 수정할 때는 아래를 함께 확인합니다.

- 입력 이벤트와 화면 표시에서 같은 글쇠 부호를 비교하는가?
- 겹누름 중 수집한 여러 글쇠가 함께 표시되는가?
- 마지막 글쇠를 놓은 뒤 다음 타건에서 표시가 초기화되는가?
- Shift 및 대체 시프트 표시가 엉뚱하게 겹치지 않는가?

화상 자판은 입력 결과를 설명하는 **표시 계층**이므로 조합 상태의 논리를 화면 표시에서 별도로 재구현하지 않는 것이 좋습니다.

## 6. 가상 기계식 타자기 (`VirtualTypewriter`)

가상 기계식 타자기는 일반 한글 입력기와 달리 전자적인 음절 조합 없이 글쇠별 고정 인자 위치와 전진량을 이용하는 직결식 입력 방식을 웹에서 체험하는 기능입니다. 실제 글상자에는 쿼티 기준 문자·숫자·기호를 기록하고, 자판별 직결식 글꼴을 통해 한글을 모아쓴 모양으로 나타냅니다.

이론과 자판별 상세 설명, 사용 방법은 [가상 기계식 한글 타자기 안내](virtual-typewriter/README.md)를 참고하십시오. 실제 활자봉이나 운반대의 움직임을 물리적으로 재현하는 것은 아닙니다.

### 6.1 지원 자판과 글꼴

| 자판 | `type_name` | 글꼴 식별자 | 배열 구성 |
| --- | --- | --- | --- |
| 한국 표준 직결식 변형 | `3v-KSX5002` | `ksx5002` | 표준 두벌식에 윗글쇠 받침 입력 적용 |
| 세벌식 3-91 (공병우 최종 자판) | `3v-91` | `391` | 기존 `K3_91_layout` 참조 |
| 신세벌식 P2 직결식 변형 | `3v-Sin3-P2` | `sin3p2` | 갈마들이 없이 입력할 수 있도록 아랫글·윗글 재배치 |
| 세모이 직결식 | `3v-Semoe` | `semoe` | 세모이의 자모를 각 글쇠에 직결 |

세 가지 변형 배열과 네 자판의 등록 정보는 모두 `VirtualTypewriter` 이름 공간에서 관리합니다. `keyboard_layouts.js`와 `additional_layouts.js`에 가상 타자기 전용 배열을 중복 등록하지 않습니다.

화상 배열표의 `layout`은 글쇠에 놓인 활자를 나타내는 데 쓰이며, 실제 입력에는 쿼티 기준 부호값을 사용합니다. 글꼴의 글자 모양이나 너비와 배열표의 표시가 일치하는지 함께 확인해야 합니다.

### 6.2 자판 전환과 글꼴 불러오기

`ohiChange()`는 일반 자판 전환에 앞서 `VirtualTypewriter.interceptChange()`를 호출합니다. 가상 타자기 전환은 다음 순서를 따릅니다.

```text
ohiChange()
  └─ interceptChange()
       ├─ 직결식 글꼴 불러오기 (loadFont())
       ├─ 최신 전환 요청인지 확인
       ├─ 작성한 글이 있으면 지우기 확인 (confirmClear())
       └─ ohiChange()에 실제 전환을 맡김
            ├─ 자판 정보 변경
            ├─ finishChange() → 글상자 상태·글꼴·글 지우기
            └─ ohiStart(), open_selected_layout_menu(), show_keyboard_layout()
```

`fonts`는 글꼴 불러오기 결과를 기억하며, 실패하면 해당 항목을 지워 다시 불러올 수 있게 합니다. `request`는 앞서 시작한 비동기 전환이 뒤늦게 적용되지 않도록 하고, `committing`은 본체에 전환을 맡길 때 `interceptChange()`가 재귀적으로 전환을 가로채지 않게 합니다.

글꼴을 불러오지 못하거나 지우기 확인에서 취소하면 전환하지 않습니다. 같은 가상 타자기 자판을 다시 선택할 때에도 작성한 글을 지우지 않습니다. 가상 타자기에서 한/영 전환으로 벗어나면 영문 QWERTY로 바뀌며, 이후 한글 전환은 한국 표준 두벌식으로 돌아갑니다.

### 6.3 글쇠 입력과 윗글 고정

`ohiKeydown()`은 자판 전환 단축키를 먼저 처리하고, 가상 타자기가 활성화되어 있으면 `VirtualTypewriter.keydown()`에 입력을 맡깁니다. `keyValue()`는 공통 `ohi_physical_key()`와 기준 자판, Shift 상태를 고려하여 쿼티 기준 글쇠값을 구합니다. 숫자 키패드 등 기계식 타자기에 해당하지 않는 글쇠는 입력하지 않습니다.

`putText()`는 OHI의 한글 조합 함수를 거치지 않고 글상자 끝에 문자를 더하거나 마지막 문자를 지웁니다. 화상 배열표의 입력은 기존 `tableKey_clicked()`에서 글쇠값을 구한 뒤 같은 `putText()`를 사용합니다.

- 물리 Caps Lock은 대문자만 고정하는 대신 기계식 타자기의 윗글 고정(Shift Lock)으로 씁니다.
- 화상 윗글 고정은 기존 `shiftlock_click`을 사용합니다. 물리 Caps Lock과 화상 윗글 고정 중 하나라도 켜져 있으면 윗글 고정 상태로 처리합니다.
- 물리 입력에서는 기존 `ohiKeyswap()`과 `shift_table`을 재사용합니다. 윗글 고정 중 Shift를 누르면 아랫글을 입력하며, 숫자와 기호도 이에 따라 바뀝니다.
- 화상 배열표의 일회성 윗글쇠는 `reset_table_shift()`로 초기화하며, 윗글 고정은 계속 유지합니다.

### 6.4 글상자와 다른 기능의 제한

`finishChange()`는 가상 타자기에 들어갈 때 기존 글상자의 `readOnly`, `wrap`, 글꼴 및 마우스 처리 상태를 기억하고, 벗어날 때 이를 복원합니다. `virtual-typewriter-active` 클래스를 통해 화면의 편집 및 옵션 표시 방식도 바꿉니다.

| 기능 | 처리 방식 |
| --- | --- |
| 글 입력·지우기 | 문자열 끝에서만 입력하고 뒷걸음쇠로 마지막 글쇠값 지우기 |
| 가리키개·두루마리 막대 | `keepEnd()`, `keepLeft()`, `mouseDown()`으로 끝 위치와 가로 스크롤 제한 |
| 모두 지우기 | `clearInput()`과 `confirmClear()` 재사용 |
| 글 베끼기 | 기존 `copyToClipboard()`에서 `tryCopy()` 호출, 화면 캡처 안내. 공유 주소 복사는 허용 |
| 검색 | `setSearchBlocked()`로 `#searchEngines`의 검색 양식을 비활성화 |
| 옵션·문자 변환 | 일반 한글 조합 옵션과 변환 화면을 숨기고 필요한 공통 화면은 유지 |
| 줄바꿈 | 자동 줄바꿈 없이 오른쪽 경계를 넘어가는 글은 잘려 보이게 함 |

직결식 글꼴로 나타난 한글은 실제 한글 유니코드 문자열이 아니므로 일반 한글 문서 작성이나 검색에 사용할 수 없습니다. 글 베끼기 제한은 사용 방법을 안내하기 위한 것이며, 개발자 도구 등을 통한 문자열 접근을 막는 보안 기능은 아닙니다.

## 7. 화면, 공유 주소, 국제화, 시작 설정

### 화면 구성

`index.html`에는 주요·추가·옛 자판 목록과 입력 글상자, 도움말·검색 화면, 옵션 표시 자리 등이 있습니다. `gotoTab()`으로 화면을 전환하며, `show_keyboard_layout()`이 자판을 다시 그립니다.

- 화면 언어: `ohi_i18n.toggle()`; 한국어·영어 전환
- 자판 메뉴: 고른 기준·영문·한글 자판의 `data-selected` 표시 및 접힌 갈래 자동 펼치기
- 현재 자판 공유: `#layout_share`, `#layout_share_url`
- 밝은 화면 / 어두운 화면: `toggleTheme()`; `localStorage`의 `ohi_theme`와 운영체제 색상 설정을 사용합니다.
- 문자 입력: `#inputText` 글상자 및 OHI가 연결한 입력 필드
- 자판 표시: `#keyboardLayout`와 `#keyboardLayoutInfo`
- 옵션 영역: `#top_options`, `#middle_options`, `#bottom_options`
- 문자열 변환: HTML 문자 참조(NCR), 글쇠 기준 직접 입력 문자열 변환 및 역변환
- 기타: 검색 입력, 글 베끼기, 상태 표시줄, 즐겨찾기용 스크립트 안내
- 가상 타자기: 별도 자판 메뉴, 직결식 글꼴, 모두 지우기, 일반 검색·변환 제한

`ohiStart()`는 OHI를 사용할 때 글상자와 검색 입력에 `inputmode="none"`을 적용하고, OHI를 끄면 `inputmode="text"`로 바꿉니다. 기존 `ime-mode` 설정도 유지합니다. `inputmode`는 주로 화면 글쇠판 표시를 제어하는 힌트이며, 운영체제 한글 입력기를 강제로 끄는 기능은 아닙니다.

### 대표적인 전환 동작

메뉴에서 자판을 선택할 때는 `ohiChange('Ko', '2-Dujule')` 같은 형태를 사용합니다. `ohiChange()`는 실제 자판을 변경하기 전에 모아치기 대기 묶음과 한글 조합을 확정하고 줄임말 상태를 정리합니다. 가상 타자기 전환은 이보다 앞서 글꼴 불러오기와 글 지우기 확인을 거칩니다.

`Alt+1`, `Alt+2`, `Alt+3`은 각각 영문, 두벌식, 세벌식 계열 순환에 사용합니다. `Ctrl+Enter`는 기준 자판, `Ctrl+Space` 또는 `Shift+Space`는 한·영 상태를 바꿉니다. `show_selected_layout_menu()`가 선택 표시를 갱신하고 `open_selected_layout_menu()`가 최초 초기화 및 실제 한글 자판 전환 시 필요한 갈래를 펼칩니다. 사용자가 접어 둔 메뉴는 일반 옵션·기준 자판 변경이나 화면 언어 전환만으로 강제로 펼치지 않습니다.

`ohi_layout_menu_action()`은 메뉴의 `kbd[onclick]`에 적힌 `ohiChange('Ko', '2-Dujule')`, `ohiChange('En', 'QWERTY')`, `ohiChange_KBD_type('QWERTY')` 호출에서 **자판 종류와 식별자**를 추출합니다. 두 메뉴 함수는 그 결과를 `Ko_type`, `En_type`, `ohi_KBD_type`과 직접 비교합니다. 별도의 `data-ohi-value` 속성을 자판마다 중복 기재하거나 `onclick` 명령 문자열 전체를 다시 조립하지 않습니다. 현재 정규표현식은 `javascript:` 접두어, 공백 및 기준 자판 명령 뒤의 `inputText_focus()`를 포함한 **정해진 호출 형식**을 인식합니다. 임의의 앞뒤 명령까지 해석하는 일반 JavaScript 파서는 아니므로, 메뉴의 인라인 이벤트 형식을 바꿀 때에는 이 함수를 함께 확인해야 합니다.

### 공유 주소와 URL 시작 설정

**현재 자판 공유** 단추로 주소를 나타내고 복사할 수 있습니다. `update_layout_share_url()`은 `https://ssgi.kr/ohi/`를 기준으로 주소를 만들고, `url_query()`가 접속할 때 자판과 입력 설정을 읽습니다. 아래는 주요 매개변수입니다.

| 매개변수 | 뜻 | 예 |
| --- | --- | --- |
| `kbd` | 기준 자판 | `QWERTY`, `QWERTZ`, `AZERTY` |
| `en`, `ko` | 영문·한글 자판 식별자 | `en=QWERTY&ko=2-Dujule` |
| `lang` | 화면 언어 | `ko`, `en` |
| `ext`, `partial` | 두벌식 부가기능 순아래, 초중성 모아치기 | `ext=1&partial=1` |
| `sun`, `abbr`, `cc` | 거듭 순아래, 줄임말, 편의 조합 | `sun=1`, `abbr=1`, `cc=0` |
| `nt`, `df_ext`, `sign_ext` | 모아치기를 이어치기로, 겹받침 확장, 기호 확장 | `nt=1`, `df_ext=1`, `sign_ext=0` |
| `y`, `hcj`, `diph`, `shift_initial` | 옛한글, 호환 자모, 오른쪽 홀소리, 윗글 첫소리 | `y=1`, `hcj=0`, `diph=0`, `shift_initial=1` |
| `sq`, `nfd` | 가지런한 배열표, 첫가끝 강제 조합 | `sq=1`, `nfd=1` |
| `pw`, `pw_single`, `pw_half`, `pw_no_ieung`, `pw_space`, `pw_direct`, `pw_final_to_initial` | 풀어쓰기와 세부 설정 | `pw=1`, `pw_direct=1` |

예: [두줄이 자판을 영어 화면에서 사용](https://ssgi.kr/ohi/?kbd=QWERTY&en=QWERTY&ko=2-Dujule&lang=en&ext=1&partial=1)

주소에는 기준·영문·한글 자판과 화면 언어를 넣고, 입력 옵션은 기본값과 다른 항목을 넣습니다. **19개의 불리언 입력 설정**은 `shareOptions` 대응표를 공동으로 사용합니다. 각 항목에는 `[공유 주소의 이름, option 속성 이름, 초기값, 호환용 이름...]`을 기록합니다. `addShareOptions(url)`은 초기값과 다른 설정만 `0` 또는 `1`로 기록하고, `readShareOptions(field, enabled)`는 원본 OHI에서 허용하던 별칭까지 해석합니다. 주소를 읽을 때에는 기존 `url_query()`의 항목별 처리 순서를 유지하고, 필요한 설정은 종전의 변경 함수를 호출합니다.

원본 URL 이름을 우선하며 여러 이름이 있으면 짧은 이름을 공유 주소에 사용합니다. `sl`과 `sq`는 길이가 같으므로 기존 공유 주소에서 사용하던 **`sq`**를 유지합니다. 다음 이름들은 공유 주소를 만들 때에는 쓰지 않지만 주소를 읽을 때에는 그대로 허용합니다.

| 공유 주소의 이름 | 함께 인식하는 원본 URL 이름 |
| --- | --- |
| `nt` | `normal_typing` |
| `df_ext` | `double_final_ext` |
| `diph` | `diphthong` |
| `pw` | `phonemic_writing` |
| `abbr` | `abbreviation` |
| `cc` | `convenience_combination` |
| `sun` | `sunalae` |
| `sq` | `sl`, `square layout` |

`kbd`, `ko`, `en`, `lang`, `ext`, `partial` 등은 19개 불리언 대응표의 처리 대상이 아닙니다. `OHIExtension.getShareOptions()`는 영문 입력 중에도 고른 한글 자판의 부가기능 상태를 제공하며, `url_query()`는 기존 순서대로 본체 설정을 처리한 뒤 확장 옵션을 적용합니다. `init_layout_menu()`는 주소로 적용한 설정을 체크박스에도 나타냅니다.

현재 공유 기능은 입력한 글, 테마, 모든 변환 옵션 또는 별도의 한·영 입력 상태를 완전히 저장하는 기능이 아닙니다. `en` 뒤에 `ko`를 지정한 일반 공유 주소는 한글 자판을 마지막에 선택합니다. 종전 URL 해석에서 `0`, `f`, `false` 등을 거짓으로 처리하던 규칙과 기존 설정 변경 함수의 동작은 유지합니다.

### 국제화 (`ohi_i18n`)

`ohi-i18n.ts`는 국제화(i18n, Internationalization)를 **고정 식별자 기반의 한국어·영어 번역 객체**로 관리합니다. `messages.ko`와 `messages.en`에 같은 식별자의 문구를 각각 두며, 자판 이름은 `layoutKeys`가 자판의 `type_name`을 번역 식별자에 연결합니다. 화면 언어는 다음 우선순위로 정합니다.

1. URL의 유효한 `lang=ko` 또는 `lang=en`
2. `localStorage`의 `ohi_lang`
3. 브라우저 선호 언어(한국어이면 한국어, 그 밖에는 영어)

| 국제화 함수 | 역할 |
| --- | --- |
| `translate(format, id)` | `text`는 일반 번역문, `attr`은 HTML 속성용 문자열, `html`은 `data-ohi-message`가 붙은 `<span>` 문자열 반환 |
| `setTitle(element, id)` | `data-ohi-title`과 현재 언어의 `title`을 함께 설정 |
| `layoutName(typeName, original)` | 자판 식별자에 대응하는 번역문 조회. 미등록 자판이면 기존 이름 사용 |
| `refreshMessages()` *(모듈 내부)* | 번역 식별자가 달린 요소의 문구·속성만 현재 언어로 갱신 |
| `toggle()` | 언어 변경, 저장 및 주소의 `lang` 갱신 시도 |
| `language()` | 현재 화면 언어 반환 |

정적 HTML은 `data-ohi-message`, `data-ohi-title`, `data-ohi-aria-label`, `data-ohi-value`로 번역할 내용과 속성을 지정합니다. 예를 들어 다음처럼 작성합니다.

```html
<span data-ohi-message="oldHangul">옛한글</span>
```

동적 화면은 생성할 때 번역 식별자로 문구를 바로 가져옵니다. 기존의 `message()`, `attribute()`, `markup()` 호출은 하나의 `ohi_i18n.translate(format, id)`로 통합했습니다. 본체에서는 `ohi_ui_translate(format, id, original)`을 사용하고, 풀이 글을 HTML 문자열로 만드는 경우에는 `ohi_ui_title(id, original)`을 사용합니다. 확장 파일에서는 `ohi_i18n.translate()`와 DOM 요소용 `ohi_i18n.setTitle()`을 사용합니다. 국제화 파일이 없을 때 사용하는 한국어 대체 문구도 필요한 호출부에 남겨 두었습니다.

```typescript
ohi_i18n.translate('text', 'oldHangul')      // 일반 문구
ohi_i18n.translate('attr', 'oldHangulTip')   // HTML 속성에 넣을 문구
ohi_i18n.translate('html', 'oldHangul')      // 번역 식별자가 붙은 span 문자열
```

HTML에 삽입할 번역 문자열의 특수 문자는 `ohi-i18n.ts`에서 본체의 `escape_html(value)`를 호출해 처리합니다. 따라서 **국제화 모듈은 본체의 공통 함수에 의존**하며, 두 파일을 따로 떼어 독립적으로 실행하는 구성은 전제하지 않습니다. `setTitle()`은 DOM 요소의 `dataset.ohiTitle`과 `title`을 직접 설정하므로 `translate()`와 분리되어 있습니다.

**예전 국제화 구조의 `WeakMap`·`TreeWalker`·`translateTree()`·`translatePart()`·한국어 원문 복원 기능은 사용하지 않습니다.** 언어 전환 때 `refreshMessages()`는 번역 식별자가 지정된 요소만 선택해 문구를 갱신하므로 문서 전체의 텍스트 노드를 순회하지 않습니다. 자판 배열표와 입력 옵션도 화면을 그릴 때 번역하므로, 배열표 갱신마다 DOM 전체를 재번역하지 않습니다. 최초 영어 전환에서 발생했던 화면 지연을 줄이기 위해 이러한 구조를 채택했습니다.

`refresh()`는 문서 언어·제목, 언어 전환 단추, 테마 단추를 갱신하고 입력기 초기화가 끝났을 때 자판 설명과 공유 주소를 다시 나타냅니다. 언어 전환 자체는 글상자를 비우거나 현재 한글 조합을 초기화하지 않습니다. 도움말과 자판 메뉴도 고정 식별자로 번역하며, 가상 기계식 타자기의 글 지우기 확인·글꼴 오류·검색 및 복사 안내 역시 언어별 번역표를 사용합니다. 입력한 글과 실제 자판 배열 자료는 번역하지 않습니다.

번역문을 추가할 때에는 `messages.ko`와 `messages.en`에 같은 식별자를 추가하고, 정적 문구에는 `data-ohi-*`, 동적 문구에는 `translate()` 또는 `ohi_ui_translate()`를 연결합니다. 화면에 나타나는 한국어 원문 문자열을 번역표의 **검색 키**로 사용하지 않습니다. `setTitle()`의 식별자 매개변수는 `MessageKey`로 검사하지만, HTML에 직접 쓴 식별자 오타는 TypeScript가 자동으로 검사하지 못하므로 언어 전환 시험도 필요합니다.

### 외부 페이지에서 OHI 사용하기

페이지의 도움말에는 외부 페이지에서 OHI를 불러오는 즐겨찾기 코드가 남아 있습니다. 다만 일부 예시가 **예전 원격 스크립트 주소를 사용**하고, 현재의 두 입력 확장 파일·국제화 파일과 직결식 글꼴을 함께 불러오지는 않습니다. 그러므로 이 저장소의 `index.html`에서 사용하는 전체 기능과 외부 페이지용 예제가 **동일하다고 가정하지 마십시오.** 외부 삽입 기능을 변경할 때에는 별도로 검증해야 합니다.

## 8. 작업 방식

1. **원래 OHI의 처리 경로를 존중합니다.** 새 기능 때문에 기존 두벌식·세벌식·옛한글·줄임말 기능을 광범위하게 바꾸지 않습니다.
2. **두벌식 부가기능은 `ohi-extension.ts`, 가상 기계식 타자기는 `virtual-typewriter.ts`, 국제화는 `ohi-i18n.ts`에 구현합니다.** 기존 입력 엔진에는 최소한의 변경만 적용합니다. 새로 추가한 화면·국제화 연결부는 필요에 따라 정리하며, 공통 HTML 특수 문자 변환인 `escape_html()`은 본체에 둡니다.
3. **소스 주석은 순한국어를 우선**합니다. 팥알 님과의 협업을 고려하여 기존 OHI에서 쓰는 *닿소리, 홀소리, 첫소리, 가운뎃소리, 끝소리, 글쇠, 갈마들이, 모아치기* 등의 표현을 존중합니다. 코드의 기존 식별자나 표준 명칭을 억지로 바꿀 필요는 없습니다.
4. **자판 식별자와 화면 이름을 구분**합니다. 사용자에게 보이는 이름을 바꿀 때 내부 `type_name`까지 바꾸지 않습니다.
5. **TypeScript는 필요한 곳에만 타입을 적습니다.** 원본의 전역 연동 부분 등은 명시하되, 함수 반환값처럼 추론이 충분한 곳에는 불필요한 타입을 덧붙이지 않습니다.
6. **범위 조건은 하한 → 변수 → 상한 순서**로 표현합니다. 예: `65 <= key && key <= 90`.
7. **생성된 JavaScript를 직접 고치지 않습니다.** TypeScript 수정 → 컴파일 → 문법 검사 → 입력 회귀 검증 순서로 작업합니다.
8. **화상 자판과 실제 입력을 함께 확인**합니다. 배열 변경은 `find_current_layout()`의 입력 결과와 화면 양쪽에 영향을 줍니다.

## 9. 검증 방법

### 9.1 정적 검사

Node.js가 설치되어 있다면 여섯 실행용 JavaScript 파일을 다음과 같이 검사할 수 있습니다.

```bash
node --check keyboard_layouts.js
node --check additional_layouts.js
node --check ohi.js
node --check ohi-extension.js
node --check ohi-i18n.js
node --check virtual-typewriter/virtual-typewriter.js
```

TypeScript 확장을 변경한 경우에는 앞의 컴파일 명령으로 세 실행 파일을 다시 생성합니다. **2026년 12월 18일의 `v2612181453` 종합 재검증**은 별도로 제공된 `OHI-v2612181453-시험코드와-결과.zip`의 Node.js·Playwright 시험기로 수행했습니다. 시험기 폴더(`ohi-validation-v2612181453/tests`)에서 원본판과 수정판 소스의 압축을 각각 풀어 다음과 같이 실행할 수 있습니다.

```bash
npm ci
npx playwright install firefox webkit
npm test -- /absolute/path/to/original /absolute/path/to/pr results-rerun
```

Linux에서 기본 Chromium 대신 Playwright Chromium을 사용하려면 해당 브라우저를 설치하고 `OHI_SYSTEM_CHROMIUM=1`을 설정합니다. 브라우저 실행 환경에 따라 추가 라이브러리가 필요할 수 있으며, WPE WebKit 실행 환경은 시험기 `README.md`의 `OHI_WEBKIT_BIN`, `OHI_WPE_RUNTIME`, `OHI_WPE_LIB` 설정을 참고합니다. 시험기는 임시 로컬 HTTP 서버에서 압축본의 실제 실행용 JS를 제공하고, 실제 글쇠 이벤트와 여러 자판·옵션의 출력 및 내부 상태를 비교합니다. 기존 Python Playwright 시험 네 개(`partial_regression.py`, `keydown_regression.py`, `extended_regression.py`, `legacy_regression.py`)는 이전 버전의 별도 시험 자산이며 이번 종합 검증에 사용한 주 시험기가 아닙니다.

### 9.2 기능별 회귀 점검표

| 영역 | 확인할 사항 |
| --- | --- |
| 표준 두벌식 | 평범한 낱자 입력, 겹받침·된소리, 다음 홀소리에서 받침 이동 |
| 국규·두줄이 | 해당 배열 글쇠의 출력과 기호 위치 |
| 두겹이·부가기능 순아래 | 켜기/끄기, 윗글쇠 겹받침, 대체 시프트, 지우기 |
| 거듭 순아래 | 홀소리 반복에 따른 된소리 조합, 부가기능 순아래와 상호 배제 |
| 부분 모아치기 | 한 글쇠씩 입력, 두·세 글쇠 겹누름, 누르는 순서 바꾸기 |
| 겹받침 부분 모아치기 | `ㅂ+ㅅ` 등 받침 조합과 뒤따르는 홀소리에서의 분해 |
| 겹홀소리 부분 모아치기 | `ㅗ+ㅣ`, `ㅜ+ㅓ` 등 순서 정정과 기존 조합 유지 |
| 예외 겹홀소리 | 국규·가온한글26KM·거듭 순아래에서 `ㅑ+ㅣ → ㅒ`, `ㅕ+ㅣ → ㅖ` |
| 옵션 | 부분 모아치기를 켜면 옛한글 숨김, 끄면 복원, 자판별 옵션 표시 |
| 화상 자판 | 겹친 글쇠 표시, 입력 방식 전환 뒤 배열 갱신 |
| 세벌식 | 3-90, 3-91, 신세벌식, 참신세벌식의 일반 입력 |
| 세모이 | 기존 모아치기, 이어치기 옵션, 줄임말·기호 확장 |
| 기타 | Backspace, Space, Enter, Shift, Ctrl 등 특수 글쇠 |
| 가상 타자기 배열·글꼴 | 네 자판의 화상 배열표와 실제 직결식 표시, 글꼴 불러오기 실패 |
| 가상 타자기 전환 | 진입·종료·자판 변경·취소, 빠른 전환 요청, 일반 글상자 상태 복원 |
| 가상 타자기 글쇠 | 물리·화상 글쇠, Caps Lock·Shift Lock·Shift, 기준 자판, 숫자 키패드 제한 |
| 가상 타자기 글상자 | 글 끝 입력, 뒷걸음쇠, 줄바꿈·가로 스크롤, 모두 지우기, 복사·검색 제한 |
| 화면·변환 | 밝고 어두운 화면, 문자 변환, 글 베끼기, 옵션 넘침 |
| 물리 글쇠 식별 | code 누락, Shift 선해제, QWERTZ·AZERTY, 숫자판, 반복 및 관계없는 놓임 |
| 조합 경계 | 글상자·초점 변경, 마우스, 자판 전환 전 대기 묶음 및 줄임말 상태 정리 |
| 초기화 | 시작 직후 입력, 중복 초기화 방지, 실패 후 기본 입력 및 배열표 숨김 유지 |
| 자판 메뉴 | Alt+1/2/3 선택 표시, 접힌 갈래 자동 펼치기, 다시 접기·펼치기 |
| 공유 주소 | 기준·영문·한글 배열, 입력 옵션 및 체크박스 복원, 주소 복사 |
| 국제화 | 첫 영어 전환과 한국어 복귀, 정적·동적 번역 키, 풀이 글·도움말·경고창, 입력 내용·메뉴 상태 보존, 공유 언어, 화면 전환 지연 |

**특히 브라우저의 실제 글쇠 눌림·해제 이벤트로 검증**해야 합니다. `ohiHangeul2()` 같은 조합 함수만 호출하여 통과한 검사는 키보드 이벤트 경로의 검증을 대신할 수 없습니다.

### 9.3 현재 구조에서 주의할 부분

- 선택적 `keydown` 입력: 가상 타자기, 부분 모아치기와 `Ctrl+Enter`, `Ctrl/Shift+Space`, `Alt+1/2/3`은 먼저 `keydown`에서 처리합니다. 일반 문자 입력은 기존 `keypress`를 유지합니다. 운영체제·브라우저가 예약한 단축키는 OHI가 가로챌 수 없습니다. 입력 경로를 변경하려면 일반 입력·부분 모아치기·세모이·가상 타자기·화상 자판을 함께 회귀 검증해야 합니다.
- 직결식 글꼴: 전진량과 인자 위치는 글꼴에 있으므로 글꼴과 배열을 따로 고쳤을 때 실제 입력 결과가 달라지지 않았는지 확인합니다.
- 가상 타자기 상태: 비동기 글꼴 불러오기와 전환 요청, 글 지우기 확인 및 기존 글상자 상태 복원의 순서를 보존합니다.
- 공유된 글쇠 상태: `pressed_keys`, `pressing_keys`, `moachigi_held_keys`와 `moachigi_target`은 세모이와 부분 모아치기가 재사용합니다. 두벌식 부분 모아치기 여부는 확장 파일의 `partialPending`으로 구별하므로, 기능 전환 때 확정·초기화 순서를 보존해야 합니다.
- 고정 너비 화면: 옵션을 추가하거나 이름을 늘리면 가로 폭을 넘을 수 있습니다.
- 생성 파일 동기화: 세 TypeScript 원본(`ohi-extension.ts`, `ohi-i18n.ts`, `virtual-typewriter.ts`)과 각 실행용 JavaScript 파일이 서로 다른 수정 상태로 배포되지 않도록 합니다.
- 옛한글과 부분 모아치기의 상호작용: 옛한글 **표시 여부**와 **실제 사용 가능 여부**를 같은 것으로 취급하지 않습니다.
- 원격 삽입 스크립트: 도움말 속 예전 주소를 그대로 사용하는 경로와 현재 저장소의 전체 기능은 다를 수 있습니다.
- 번역 대상 및 성능: 정적 요소에는 고정 번역 식별자를 붙이고, 동적 요소는 생성 시 번역합니다. `translate('text'|'attr'|'html', id)`로 통일하고 HTML 문자 변환은 본체의 `escape_html()`에 맡깁니다. 언어 전환의 첫 실행과 배열표 연속 갱신을 별도로 측정합니다.
- URL 호환성: 불리언 설정을 `shareOptions`에 추가할 때에는 원본 매개변수 별칭과 기본값, 전용 설정 변경 함수의 필요 여부를 함께 확인합니다.


## 10. 주요 기능을 수정할 때 찾아볼 위치

| 고치려는 기능 | 우선 살펴볼 위치 |
| --- | --- |
| 기본 자판·글쇠 배치 | `keyboard_layouts.js` / `additional_layouts.js` |
| 자판 선택 메뉴 | `index.html`, `ohiChange_between_same_type()`, `ohi_layout_menu_action()`, `show_selected_layout_menu()`, `open_selected_layout_menu()` |
| 공유 주소 | `shareOptions`, `addShareOptions()`, `readShareOptions()`, `update_layout_share_url()`, `url_query()`, `init_layout_menu()`, `OHIExtension.getShareOptions()` |
| 화면 언어 및 번역 | `ohi-i18n.ts`의 `messages`·`layoutKeys`·`translate()`, `ohi.js`의 `escape_html()`·`ohi_ui_translate()`·`ohi_ui_title()`, `index.html`의 `data-ohi-*` |
| 최초 초기화·실패 복구 | `ohiInitialize()`, `ohiStart()`, `show_keyboard_layout()` |
| 공통 물리 글쇠 식별 | `ohi_physical_key()`, `moachigi_unknown_keyup()` |
| 화면 옵션 이름·보이기·숨기기 | `show_options()`, `ohi_ui_title()`, `OHIExtension.renderOptions()`·`renderPartialOptions()` |
| 부분 모아치기 사용 가능 자판 | `partialTypes`, `isPartialEnabled()` |
| 부분 모아치기 순서 정정 | `partialKind()`, `canCombineVowels()`, `canCombineFinals()`, `reorderPartialKeys()` |
| 겹누름 확정·반복 입력 | `tryKeydown()`, `register_moachigi_key()`, `release_moachigi_key()`, `moachigi_held_keys`, `handlePartialKeydown()`, `tryPartialKeyup()`, `flushPartialChord()` |
| 두겹이·두줄이 윗글쇠 확장 | `initializeLayouts()`, `syncLayout()`, `tryDoubleFinal()` |
| 대체 시프트 | `tryAlternateShift()`, `renderAlternateShiftKey()` |
| 일반 두벌식 조합 | `ohiHangeul2()` |
| 일반 세벌식·모아치기 | `ohiHangeul3()`, `ohiHangeul3_moa()` |
| 첫가끝·옛한글 | `NFD_hangeul_input()`, `is_old_hangeul_input()` |
| 눌림 표시 | `tableKey_press()` |
| 자판·상태 설명 | `show_keyboard_layout_info()` |
| 테마·화면 너비 | `index.html`의 스크립트와 CSS |
| 가상 타자기 배열과 글꼴 | `VirtualTypewriter.layouts`, `directgothic-*.woff2` |
| 가상 타자기 전환 | `interceptChange()`, `loadFont()`, `finishChange()`, `ohiChange()` |
| 가상 타자기 물리 입력·윗글 고정 | `VirtualTypewriter.keydown()`, `keyValue()`, `ohiKeyswap()`, `shift_table` |
| 가상 타자기 화상 입력 | `tableKey_clicked()`, `putText()`, `reset_table_shift()` |
| 가상 타자기 편집·검색 제한 | `clearInput()`, `keepEnd()`, `keepLeft()`, `mouseDown()`, `tryCopy()`, `setSearchBlocked()`, `index.html` |

## 11. 저작자·원본·라이선스

이 프로젝트는 여러 개발자의 작업을 바탕으로 합니다.

- **이호석 님:** 온라인 한글 입력(원판) — http://ohi.pat.im/org
- **팥알 님:** OHI 수정판 및 여러 자판·기능 — https://ohi.pat.im / https://pat.im/910
- **신세기:** 이 저장소의 수정판 및 추가 기능 — https://ssgi.kr/ohi

기존 README에 따라 **`ohi.js`는 GNU General Public License(GPL)**를 따릅니다. `ohi.js` 머리말에는 **GPL 버전 2 또는 그 이후 버전** 조건이 명시되어 있습니다.

- GPL 안내: https://www.gnu.org/licenses/gpl.html
- 기존 출처와 저작권 표시는 배포 시 유지하십시오.
- 이 문서는 **각 파일의 개별 저작권·재배포 조건을 새로 판정하거나 변경하지 않습니다.** 배포·병합 전에는 소스 머리말, 상위 저장소 및 관련 라이선스 문서를 함께 확인하십시오.

---

**유지보수 핵심 원칙:** 자판 배열, OHI 본체의 한글 조합, TypeScript 확장을 분리하여 이해하고 변경합니다. 기존 입력 엔진을 보존하면서 두벌식 부가기능과 가상 타자기는 각 확장 파일에서 처리하고 공통 기능을 재사용합니다. 국제화 번역표는 별도 TypeScript 파일에서 관리하되 본체의 공통 `escape_html()`을 재사용하고, **실제 입력·되걸음쇠·옵션 표시·화상 자판·공유 주소·언어 전환**을 함께 검증합니다.
