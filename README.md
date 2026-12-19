# 미션 1-2: React 기반 SPA 웹 서비스 (할 일 관리 + Supabase)

> 코디세이 AI/SW 도구학습 미션 1-2 과제 저장소.
> 작업 지시서는 [workflow.md](workflow.md) 참고.

- **배포 URL:** https://todocodyssey.vercel.app
- **GitHub:** https://github.com/okman82/AI_SW_Basic_E1-2
- **입문자용 설명 페이지:** https://todocodyssey.vercel.app/doc/ (작업 기록 19번 참고)

## 프로젝트 개요

| 항목 | 내용 |
| :--- | :--- |
| 서비스 주제 | 할 일(Todo) 관리 — 단일 핵심 데이터 CRUD |
| 프레임워크 | React 18+ (Vite) |
| 라우팅 | React Router (`react-router-dom`) |
| 백엔드(BaaS) | Supabase (RLS 비활성화 — 이 미션은 권한/RLS 설계가 필수 아님) |
| 언어 | JavaScript |
| 스타일링 | 순수 CSS (CSS 변수 기반 테마, 컴포넌트별 CSS 파일) |
| 배포 | Vercel |
| 보너스 (§6) | 전역 상태(Context API — `AuthContext`, `ThemeContext`) / 성능 최적화(`useMemo`/`useCallback`/`React.memo`) / 인증(Supabase Auth + 보호 라우트) |

## 설치 및 실행

```powershell
npm install
```

프로젝트 루트에 `.env` 파일을 만들고, 본인의 Supabase 프로젝트 값으로 채웁니다 (`.env.example` 참고):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Supabase SQL Editor에서 테이블을 생성하고 (RLS는 끈 상태):

```sql
create table todos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default '대기',
  status_changed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table todos
  add constraint todos_status_check check (status in ('대기', '진행중', '보류', '완료'));

alter table todos disable row level security;
```

> `status`는 처음엔 `completed boolean`이었다가, 상태를 4단계(대기/진행중/보류/완료)로 세분화하면서
> `status text` + `status_changed_at timestamptz`로 교체했다 (작업 기록 15번 참고).

로컬 개발 서버 실행:

```powershell
npm run dev
```

프로덕션 빌드:

```powershell
npm run build
```

---

## 작업 기록 (Work Log)

> 이 섹션은 진행 과정에서 있었던 모든 결정, 이슈, 해결 방법을 시간 순으로 누적 기록합니다. 매 작업 단계가 끝날 때마다 이어서 추가됩니다.

### 2026-12-13 — 1. 요구사항 분석 (PDF ↔ workflow.md 대조)

- 첨부된 미션 PDF(`미션1-2 - AI_SW 도구학습 (AI_SW Basic).pdf`)와 기존 `workflow.md`를 한 줄씩 대조 검토.
- **결론:** 라우팅/컴포넌트/상태관리/CRUD/폼 UX/이벤트-렌더링/배포/보너스/체크리스트 등 핵심 기능 요구사항은 전부 1:1로 정확히 반영되어 있었고, 치명적 누락은 없었음.
- **발견된 사소한 보완점 3가지:**
  1. "React 프로젝트로 시작한다"는 PDF의 명시적 초기 설정 항목이 workflow.md엔 암시만 되어 있고 별도 작업 항목으로 없었음.
  2. PDF 미션소개의 "평가는 백엔드 구현이 아니라 React 구조/데이터 흐름 완성도 중심" 이라는 강조가 workflow.md ROLE 섹션에 약하게만 반영됨.
  3. 서비스 주제·BaaS 선택이 실제로는 "작업 착수 전 먼저 확정해야 할 결정사항"인데, 단순 기술스택 표의 옵션 나열로만 존재함.
- **조치:** 위 3가지를 `workflow.md`에 반영 — ROLE 섹션에 "평가 관점" 문단과 "0단계. 착수 전 확정 사항" 추가, 아키텍처 섹션에 "3.0. 프로젝트 초기화" 절차 추가.

### 2026-12-13 — 2. 서비스 주제 / BaaS 결정

- 스캐폴딩에 앞서 기존에 만들어둔 다른 세션/프로젝트 중 재사용할 만한 것이 있는지 점검.
- `C:\Users\ogasa\Desktop\클로드\감사일기정원` (MindGarden/마음화원) 프로젝트가 **React 19 + Vite + TypeScript + react-router-dom + Firebase(Firestore)** 스택을 사용 중인 것을 확인 — 스택 자체는 미션 요구사항과 겹침.
- 다만 해당 프로젝트는 Capacitor 안드로이드 빌드, PWA, Three.js 3D 뷰, 백그라운드 함수까지 포함된 **실제 프로덕션 앱**으로, 미션 RULE(§5)의 "단일 핵심 데이터 CRUD로 범위 제한", "UI 완성도보다 구조 학습 우선"과 정면으로 배치됨 → **그대로 재사용하지 않기로 결정.**
- **최종 결정:** 서비스 주제 = **할 일(Todo) 관리**, 백엔드 = **Supabase**.

### 2026-12-13 — 3. 프로젝트 스캐폴딩

- `npm create vite@latest . --template react` 실행.
- **이슈:** 폴더 안에 이미 `workflow.md`가 있는 상태(비어있지 않은 디렉터리)라, 비대화형(non-TTY) 환경에서 `create-vite`가 삭제 여부를 묻는 프롬프트에 응답받지 못하고 `Operation cancelled`로 자동 취소됨.
- **원인 파악:** `create-vite`는 대상 폴더가 비어있지 않으면 기본적으로 삭제 확인을 받으려 하고, 비대화형에서는 `--overwrite` 플래그 없이는 진행하지 않음. 그런데 `--overwrite`는 **기존 파일을 전부 삭제**하므로 그대로 쓰면 `workflow.md`가 날아갈 위험이 있었음.
- **해결:** `workflow.md`를 상위 폴더로 임시 백업 → `npx create-vite@latest . --template react --no-interactive --overwrite --no-eslint`로 스캐폴딩 → 완료 후 `workflow.md`를 다시 복원.
- `npm install`로 기본 의존성 설치, 이어서 `react-router-dom`, `@supabase/supabase-js` 추가 설치 완료.
- **이슈:** Vite 기본 템플릿의 `.gitignore`에는 `.env`가 포함되어 있지 않음(`*.local`만 제외) — 미션 RULE(§5-1, API Key 등 민감정보의 GitHub 푸시 절대 금지)을 지키려면 반드시 직접 추가해야 함을 확인.
- **해결:** `.gitignore`에 `.env`, `.env.*` (단, `.env.example`은 예외 허용) 규칙을 직접 추가.

### 2026-12-13 — 4. 진행 방식 전환 (자동 생성 → 단계별 직접 구현)

- 스캐폴딩 직후 Claude가 `src/lib/supabaseClient.js`, `.env.example`, `src/components/Button.jsx`, `src/components/Input.jsx`를 자동으로 작성하기 시작함.
- 사용자 피드백: "너가 해주는거 말고 처음부터 스텝바이스텝으로" — 코드를 Claude가 대신 작성하는 방식이 아니라, **학습자 본인이 직접 작성**하는 방식을 원함.
- **조치:** 위에서 자동 생성된 파일들(`Button.jsx`, `Input.jsx`, `supabaseClient.js`, `.env.example`)을 전부 삭제. Vite 스캐폴딩과 패키지 설치(순수 툴링 작업)는 학습 콘텐츠가 아니므로 그대로 유지.
- **이후 진행 원칙:** Claude는 매 단계마다 **개념 설명만 담당**(왜 필요한지, 무엇을 해야 하는지), **코드는 사용자가 직접 작성**하고 Claude는 리뷰어 역할만 수행.
- 전체 구현 로드맵을 0~9단계로 수립:
  0. Supabase 프로젝트 생성 + `todos` 테이블 + `.env` 설정
  1. 폴더 구조 설계 (`pages` / `components` / `hooks` / `lib`)
  2. 라우터 설정 (최소 6라우트 + NotFound)
  3. 공통 레이아웃 (Header/Nav)
  4. 공통 UI 컴포넌트 (Loading/EmptyState/ErrorState/Button/Input 등)
  5. Supabase 연동 + `useTodos` 커스텀 훅 (목록 조회)
  6. 상세 조회 (`useTodoDetail`)
  7. 등록/수정 폼 + 유효성 검증
  8. 삭제 기능
  9. 배포(Vercel/Netlify) + README 최종 정리

### 2026-12-14 — 5. 0~2단계 진행

- **0단계 완료:** Supabase 프로젝트 생성, `todos` 테이블(`id`/`title`/`description`/`completed`/`created_at`) SQL 실행, `.env`에 Project(API) URL·anon key 설정 완료. (참고: Supabase 대시보드가 최근 개편되어 "Project URL" 라벨이 "API URL"로, Settings 메뉴가 "Data API"/"API Keys"로 분리되어 있었음 — 같은 값임을 확인.)
- **1단계 완료:** `src/pages`, `src/components`, `src/hooks`, `src/lib` 폴더 구조 생성.
- **2단계 완료:** React Router 설정.
  - 페이지 7개 생성: `Home`, `Login`, `TodoList`, `TodoDetail`, `TodoForm`, `Profile`, `NotFound` (전부 현재는 자리표시자 상태, 실데이터 연결은 5~8단계에서 진행)
  - `App.jsx`에 라우트 테이블 구성: `/`, `/login`, `/todos`, `/todos/new`, `/todos/:id`, `/profile`, `*`(NotFound) — **6개 라우트 + NotFound**로 §4.1 요구사항(최소 5개, 목록/상세 포함) 충족
  - `main.jsx`에 `BrowserRouter` 적용
  - `npm run build`로 컴파일 에러 없음 확인, `npm run dev`로 브라우저에서 5개 주소(`/`, `/todos`, `/todos/123`, `/todos/new`, 존재하지 않는 주소) 직접 접속해 라우팅 동작 확인 완료
- **진행 방식 재조정:** 직전에 "코드는 사용자가 직접 작성" 원칙을 세웠으나, 2단계부터 사용자가 "코드도 작성해줘, 제공해준뒤에 설명해줘"로 요청 — 이후부터는 **Claude가 코드를 먼저 작성하고, 그 다음 개념을 설명하는 방식**으로 전환.
- **사용자 요청으로 코드 주석 추가:** 지금까지 작성된 모든 파일(`main.jsx`, `App.jsx`, `pages/*.jsx`)에 "왜 이렇게 했는지"를 설명하는 주석을 추가. **이후 모든 단계에서도 요청 없이 기본적으로 주석을 달아 작성**하기로 함.

### 2026-12-14 — 6. 3단계 진행 (공통 레이아웃)

- `src/components/Layout.jsx` 생성: Header + `NavLink` 네비게이션(홈/할 일/프로필/로그인) + `<Outlet />`.
- `App.jsx`를 **중첩 라우트** 구조로 변경 — `Layout`을 부모 라우트로 두고, 기존 6개 라우트(+NotFound)를 전부 자식 라우트로 이동. 이제 모든 페이지가 공통 Header/Nav를 공유함 (workflow.md §3 "공통 레이아웃" 요구사항 충족).
- `src/components/Layout.css` 작성 — `NavLink`의 `active` 클래스를 이용해 현재 위치를 표시 (URL 상태 변경 → 렌더링 변화의 한 사례, §4.6).
- Vite 기본 템플릿에서 더 이상 쓰지 않는 파일 정리: `src/App.css`, `src/assets/*`(hero.png, react.svg, vite.svg), `public/icons.svg` 삭제.
- `npm run build` 통과, `npm run dev`로 네비게이션 클릭 시 active 표시 및 페이지 전환 동작 확인 완료.

### 2026-12-14 — 7. 4단계 진행 (공통 UI 컴포넌트)

- `src/components/`에 재사용 컴포넌트 6개 작성: `Loading`, `EmptyState`, `ErrorState`, `Button`, `Input`, `Card` (+ 전용 CSS — `EmptyState`/`ErrorState`는 `StateMessage.css` 하나를 공유).
- 전부 prop에 따라 표시/동작이 달라지도록 설계 (§4.2 "prop 없는 정적 컴포넌트는 카운트 제외" 규칙 대응).
- 아직 어디서도 사용되지 않아 화면상 변화는 없음 (5단계부터 실제로 쓰임).

### 2026-12-14 — 8. 5단계 진행 (Supabase 연동 + `useTodos`, 목록 조회)

- `src/lib/supabaseClient.js`: `import.meta.env.VITE_*`로 Supabase 클라이언트 생성.
- `src/hooks/useTodos.js`: 목록 조회 커스텀 훅 (loading/error/data 상태 + `refetch`).
- `src/components/TodoCard.jsx` 추가 (7번째 재사용 컴포넌트, `Card` 위에 todo 데이터 합성).
- `TodoList.jsx`를 실제 데이터에 연결 — 로딩/에러/빈 상태/카드 그리드 3단 분기 렌더링.
- **Claude가 브라우저로 직접 접속해 end-to-end 검증**: 콘솔에서 Supabase 쿼리 직접 실행해 연결 확인(`{ok:true, rows:0}`), `/todos` 접속 시 EmptyState 정상 표시 확인.

### 2026-12-14 — 9. 6단계 진행 (상세 조회 `useTodoDetail`) + RLS 이슈 발견/해결

- `src/hooks/useTodoDetail.js`: `id`를 인자로 받는 상세 조회 훅. `useCallback(fn, [id])`로 id 변경 시 재조회되도록 구성.
- `TodoDetail.jsx`를 실제 데이터에 연결.
- **이슈 발견:** 검증을 위해 브라우저 콘솔에서 직접 `INSERT`를 테스트하자 `new row violates row-level security policy for table "todos"` 에러 발생. 0단계에서 "SELECT가 되면 RLS가 꺼진 것"이라 안내했으나, 실제로는 **SELECT만 허용되고 INSERT/UPDATE/DELETE는 기본 정책에 막혀 있는 상태**였음 (Supabase가 테이블 생성 시 자동으로 걸어준 것으로 추정). 이대로면 7·8단계(등록/수정/삭제)가 전부 막히는 상황.
- **해결:** workflow.md §1 "평가 관점"(RLS 등 백엔드 고급 기능에 시간 쏟지 않음)에 맞춰, SQL Editor에서 `alter table todos disable row level security;` 실행해 RLS 비활성화. 사용자가 직접 실행 후 Claude가 콘솔에서 INSERT 재테스트로 해결 확인.
- **추가 다듬기:** `.single()`로 상세 조회 시 결과 0건이면 Supabase가 `PGRST116` 코드와 함께 "Cannot coerce the result to a single JSON object"라는 개발자용 메시지를 주는데, 이를 `useTodoDetail`에서 분기 처리해 "해당 할 일을 찾을 수 없습니다."로 사용자 친화적으로 변경.
- **Claude가 브라우저로 직접 검증**: 목록 카드 클릭 → 실제 상세 데이터 표시 확인, 존재하지 않는 id 접속 → 다듬어진 에러 메시지 표시 확인.

### 2026-12-14 — 10. 7단계 진행 (등록/수정 폼 + 유효성 검증)

- `TodoForm.jsx` 하나로 등록(`/todos/new`)과 수정(`/todos/:id/edit`)을 겸용 처리 — `useParams()`의 `id` 유무로 모드 판별.
- `useTodoDetail(id)`를 수정 모드의 "기존 값 불러오기"에 재사용. 이를 위해 훅 내부에 `if (!id) { setLoading(false); return }` 가드 추가 (등록 모드에서 `id`가 없을 때 안전하게 동작하도록).
- 제목/내용 둘 다 필수값 검증(`.trim()` 공백 방지), 필드별 에러 메시지, 제출 중 버튼 비활성화("저장 중...") 구현.
- `App.jsx`에 `todos/:id/edit` 라우트 추가, `TodoDetail.jsx`에 "수정" 버튼 추가.
- **Claude가 브라우저로 전체 흐름 검증**: 빈 값 제출 차단 → 값 입력 후 등록 성공·상세 이동 → 수정 버튼 클릭 시 기존 값 prefill 확인 → 수정 후 저장 시 상세 페이지에 반영 확인. 전부 정상 동작.

### 2026-12-14 — 11. 8단계 진행 (삭제 기능)

- `TodoDetail.jsx`에 삭제 버튼 추가. `window.confirm()`으로 1차 확인 후 `supabase.from('todos').delete().eq('id', id)` 호출, 성공 시 `navigate('/todos')`로 이동.
- 별도로 "목록에서 항목 제거" 로직을 짜지 않아도, `TodoList`가 재마운트되며 `useTodos()`가 다시 fetch해서 최신 목록이 자동 반영됨.
- **Claude가 브라우저로 검증**: 삭제 쿼리 자체(콘솔 직접 호출)와 "삭제 후 목록에서 사라짐"은 확인 완료. 다만 이 브라우저 패널이 네이티브 `window.confirm()` 다이얼로그를 자동으로 "취소" 처리하는 제약이 있어, 실제 버튼 클릭 → 확인창 → 삭제 흐름은 사용자가 본인 브라우저에서 직접 확인함.

### 2026-12-14 — 12. 9단계 진행 (배포)

- Git 저장소를 커밋하고 GitHub(`okman82/AI_SW_Basic_E1-2`)에 push, Vercel로 배포.
- **이슈 1 — 배포 사이트 전체 백지 화면:** `Uncaught Error: supabaseUrl is required.` Vite는 환경변수를 빌드 시점에 번들에 박아 넣는데, Vercel에 환경변수를 등록하기 전/후 타이밍이 맞지 않아 "환경변수 없이 빌드된" 결과물이 배포되어 있었음. **해결:** Vercel 대시보드에서 `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` 등록 확인 후 **Redeploy**(재빌드) 실행.
- **이슈 2 — 직접 URL 접근 시 404:** `/todos`처럼 클라이언트 라우트를 새로고침하거나 직접 입력하면 Vercel의 정적 서버가 "그런 파일 없음"으로 404를 반환함(SPA 라우팅을 서버가 모름). **해결:** `vercel.json`에 `rewrites: [{ source: "/(.*)", destination: "/index.html" }]` 추가 → 모든 경로를 index.html로 보내 React Router가 처리하게 함.
- **Claude가 배포된 프로덕션 URL(`https://todocodyssey.vercel.app`)에서 전체 기능 재검증**: 홈/목록/상세/등록/수정/삭제/NotFound 전부 정상 동작 확인 (workflow.md RULE §2 "배포 환경 기능 누락 금지" 충족).

### 2026-12-14 — 13. StatusBadge 추출 (재사용 컴포넌트 8개 요건 충족)

- `TodoCard`와 `TodoDetail`이 각자 따로 "완료/진행중" 배지 마크업을 들고 있던 것을 발견 → `StatusBadge` 컴포넌트로 추출해 양쪽에서 재사용.
- 중복 제거가 목적이었지만, 동시에 재사용 컴포넌트 수가 7개→8개가 되어 §4.2 "최소 8개 이상" 요건도 충족.

### 2026-12-14 — 14. §7.2 설명 준비 Q&A 작성

- 제출/발표 전 자가 점검용으로, §7.2의 5가지 질문(컴포넌트 분리 기준/props·state/useEffect/비동기 UI/라우팅-상태-렌더링 흐름)에 대해 실제 코드를 근거로 한 답변을 README에 정리.

### 2026-12-14 — 15. 할 일 상태를 4단계로 확장 (대기/진행중/보류/완료) + 최종 상태 변경일

- 처음엔 "동료평가"라는 두 번째 엔티티까지 요청받았으나, workflow.md RULE §5-4의 "단일 핵심 데이터 CRUD" 제약과 충돌할 수 있어 먼저 확인 → 사용자가 동료평가는 빼기로 결정, "할일" 쪽 확장만 진행.
- DB: `completed boolean` → `status text`(체크 제약으로 4값만 허용) + `status_changed_at timestamptz`로 교체 (사용자가 Supabase SQL Editor에서 직접 마이그레이션 실행).
- `src/lib/constants.js` 신설 — `TODO_STATUSES`/`STATUS_COLORS`를 한 곳에서 관리해 `StatusBadge`/`TodoForm`/`TodoDetail`이 같은 값을 공유.
- 9번째 재사용 컴포넌트 `Select` 추가 (Input과 동일한 Controlled 패턴, `.field` 스타일 공유).
- `TodoDetail`에 상태를 바로 바꿀 수 있는 드롭다운 추가 — 바뀌는 즉시 `status_changed_at`을 현재 시각으로 같이 갱신하고 `refetch()`로 서버 값을 다시 읽어온다.
- `TodoForm`은 등록 시 기본값 `'대기'`로 상태를 같이 저장하고, 수정 시에는 **상태가 실제로 바뀐 경우에만** `status_changed_at`을 갱신 (안 바뀌었으면 그 필드를 payload에서 아예 빼서 기존 값을 보존).
- 로컬 브라우저로 등록(상태 직접 선택)→수정(상태 유지 시 변경일 불변 확인)→상태 드롭다운 변경(배지/변경일 즉시 갱신) 전부 검증 후 커밋·push.

### 2026-12-14 — 16. 보너스 과제 3가지 전부 진행 (§6)

- **§6-1 전역 상태:** `src/context/AuthContext.jsx` (Context API)에 로그인 사용자를 전역으로 보관. `Layout`(네비게이션에 이메일/로그인 링크 전환), `Profile`, `ProtectedRoute`가 각자 `useAuth()`로 같은 상태를 구독 — props로 일일이 내려주지 않아도 트리 어디서든 접근 가능함을 보여줌.
- **§6-3 인증:** `Login.jsx`에서 Supabase Auth `signInWithPassword`/`signUp`로 로그인·회원가입을 한 폼에서 처리 (모드 전환). `ProtectedRoute.jsx`가 `/profile`을 감싸서, 비로그인 상태로 접근하면 `/login`으로 리다이렉트.
- **§6-2 성능 최적화:** `TodoCard`를 `React.memo`로 감쌈. 다만 `onClick`을 매번 새로 만드는 인라인 함수로 넘기면 `memo`가 무력화되므로, `TodoList`에서 `useCallback`으로 고정한 `onOpen(id)`를 내려주도록 구조를 바꿈. 추가로 상태별 개수 요약(`대기 N · 진행중 N · ...`)을 `useMemo`로 계산해 `todos`가 바뀔 때만 다시 세도록 함.
- **테스트 중 발견:** Supabase 프로젝트에 "Confirm email"이 켜져 있어 회원가입 직후 로그인이 "Email not confirmed"로 막힘. 사용자가 Supabase 대시보드에서 이 설정을 꺼서(Authentication → Providers → Email), 테스트 계정으로 가입→자동 로그인→`/profile` 접근→로그아웃까지 전체 흐름을 로컬에서 검증 완료.
  > 참고: "Confirm email"은 테스트를 위해 꺼둔 상태입니다. 실제 서비스라면 켜두는 게 정상이지만, 이 미션은 인증 고급 기능이 평가 대상이 아니라서(RULE §5-4) 꺼둔 채로 제출해도 무방합니다. 필요하면 다시 켜도 로그인 기능 자체는 동일하게 동작합니다.
- Vercel 프로덕션에도 푸시 후 재배포 반영, 재검증함.

### 2026-12-14 — 17. 화면 디자인 리뉴얼

- 기존 화면은 사실 Vite React 템플릿의 기본값(다크 배경 + 보라색 포인트, 56px짜리 템플릿용 제목, 데모 페이지의 `#root` 폭 고정/가운데 정렬 잔재)이 그대로 남아있던 것 — "고른 디자인"이 아니라 "안 고친 기본값"이었다.
- 따뜻한 종이색 배경 + 잉크블루 포인트, `IBM Plex Sans KR` 글꼴, 실제 유틸리티 앱에 맞는 제목 크기로 교체.
- 상태(대기/진행중/보류/완료) 색상을 장식이 아니라 "하나의 시스템"으로 일관 적용: 카드 좌측 색띠, 배지, 목록 상단 범례(색 점)가 전부 같은 색상 변수(`--s-wait` 등 index.css 한 곳)를 공유.
- 목록 상단 요약을 가운뎃점으로 이어붙인 문자열(`대기 2 · 진행중 1 ...`)에서, 색 점 범례(`<ul>`)로 교체 — 색상 정보를 텍스트가 아니라 시각적으로 전달.
- 카드 모서리를 둥근 그림자 카드에서 미세한 모서리+헤어라인 테두리의 "인덱스 카드" 느낌으로, 폼/상세 페이지에 읽기 좋은 폭 제한(max-width) 추가.
- 품질 기본기 보강: `Button`/`Input`/`Card`에 포커스 링(`:focus-visible`) 추가, `Card`의 `role="button"`이 키보드(Enter/Space)로도 눌리도록 수정 (이전엔 마우스 클릭만 동작하던 접근성 공백).
- 로컬 라이트/다크/모바일 뷰포트로 전 페이지(홈/목록/상세/폼/로그인) 확인 후 커밋·push, Vercel 프로덕션에서도 재검증 완료.

### 2026-12-14 — 18. 디자인 피드백 반영 (테마 토글, 카드 확대, 테이블 구조화, 여백 보완)

17번 리뉴얼 직후 "라이트/다크 선택이 없다, 목록 카드가 작다, 상세보기를 표(테이블) 구조로 해달라, 모바일도 되는지 확인해달라, 전체적으로 빈 화면 느낌을 줄여달라"는 구체적인 피드백을 받아 반영:

- **라이트/다크 수동 토글**: 기존엔 OS의 `prefers-color-scheme`만 따라갔고 사용자가 고를 방법이 없었다. `ThemeContext`(전역 상태 — `AuthContext`에 이어 두 번째 Context API 활용 사례)를 새로 만들어 `localStorage`에 선택을 저장하고, `index.css`의 다크 테마 규칙을 `@media (prefers-color-scheme: dark)`에서 `[data-theme='dark']` 선택자로 바꿔 JS가 `<html>`의 `data-theme` 속성을 토글하는 방식으로 전환. 헤더에 "라이트 모드 / 다크 모드" 버튼 추가.
- **할 일 카드 확대**: 그리드 최소 폭을 220px → 280px로, 카드 패딩/제목 폰트(16px→19px)를 키우고, 카드 하단에 "최종 변경일"을 표시해 내용도 함께 보강.
- **상세보기 표(테이블) 구조화**: 흩어진 문단(`<p>`들)을 걷어내고, 내용/상태 변경/작성일자/최종 상태 변경일을 `<table>`의 라벨-값 행으로 재구성, 테두리가 있는 패널(surface 배경) 안에 배치.
- **빈 화면 느낌 보완**: `.app-main`에 `max-width: 1080px` + 가운데 정렬을 줘서 넓은 화면에서 콘텐츠가 왼쪽에 쏠리지 않게 하고, 등록/수정 폼과 로그인 페이지도 상세보기와 같은 테두리 패널로 감쌌다. 홈 화면은 안내 문구만 있던 자리표시자에서, `useTodos()`를 재사용해 상태별(대기/진행중/보류/완료) 실제 건수를 보여주는 통계 타일 + "할 일 목록 보러가기" 버튼으로 교체.
- **모바일 재검증 중 발견한 문제**: 375px 뷰포트에서 헤더 내비게이션이 줄바꿈 없이 넘치고, 상세 페이지의 `<table>`이 라벨 칼럼 고정폭(140px) 때문에 가로 스크롤이 생기는 걸 발견 → `@media (max-width: 640px)`로 헤더/본문 패딩을 줄이고, 해당 폭 아래에서는 `<table>`의 각 행을 `display: block`으로 바꿔 라벨 위/값 아래로 쌓이게 처리. 재확인 후 가로 스크롤 없이 정상 표시.
- 로컬에서 라이트↔다크 전환, 데스크톱/모바일(375px) 전 페이지 확인 후 커밋·push, Vercel 프로덕션 재검증 완료.

### 2026-12-15 — 19. 입문자용 설명 페이지 추가 (`public/doc`)

- 웹 개발을 처음 보는 사람도 이 프로젝트를 이해할 수 있도록, 발표 자료와 이 README의 작업 기록을 비유 중심(레고 블록 = 컴포넌트, 집 주소 = 라우팅, 메모장 = state, 택배 = 서버 통신 등)으로 다시 엮은 정적 설명 페이지를 `public/doc/index.html`에 추가.
- 실제 화면 스크린샷 7장(홈 라이트/다크, 목록, 상세, 로그인, 모바일 목록/상세)을 `public/doc/images/`에 함께 넣음.
- Vite는 `public/` 폴더를 빌드 결과에 그대로 복사하므로, 별도 라우트 없이 배포 사이트의 `/doc/` 경로로 바로 열림 (https://todocodyssey.vercel.app/doc/). React 앱과는 독립된 페이지라 앱 코드에는 영향 없음.

### 2026-12-19 — 20. README 정리

- 누적 기록이 길어지며 생긴 어긋남을 정리: 설치 섹션의 잘못된 기록 번호 참조(13번→15번), 6·7번에 중복 기록된 템플릿 파일 삭제 내용 제거, 16번 직후에 있던 "현재 상태" 요약을 맨 끝으로 옮기고 17~19번 내용 반영, §7.2 답변 중 16번(성능 최적화) 이후 바뀐 클릭 흐름(`onOpen` + `useCallback`) 반영.

### 현재 상태 (최신) — 필수 요구사항 + 보너스 과제 전부 완료

- **0~9단계 + 상태 모델 확장 + 보너스 §6 3가지 + 디자인 리뉴얼 + 입문자용 설명 페이지 완료.**
- 재사용 컴포넌트 9개: `Button`, `Input`, `Select`, `Card`, `Loading`, `EmptyState`, `ErrorState`, `TodoCard`, `StatusBadge` (모두 prop에 따라 표시/동작이 달라짐 — §4.2 "최소 8개" 요건 충족). 구조용 컴포넌트 `Layout`(공통 헤더/내비게이션 + `<Outlet />`), `ProtectedRoute`(로그인 가드)는 이 개수에 넣지 않음.
- 커스텀 훅 2개: `useTodos()`, `useTodoDetail(id)`. 전역 상태(Context) 2개: `AuthContext`(로그인 사용자), `ThemeContext`(라이트/다크, `localStorage` 저장).
- 라우트 7개(`/`, `/login`, `/todos`, `/todos/new`, `/todos/:id`, `/todos/:id/edit`, `/profile`) + NotFound. `/profile`은 보호 라우트.
- 할 일 필드: 제목, 내용, 상태(대기/진행중/보류/완료), 작성일자, 최종 상태 변경일.
- 성능 최적화: `TodoCard`(`React.memo`) + `TodoList`의 `useCallback`(`onOpen`)/`useMemo`(상태별 개수).
- 이 README의 "작업 기록" 섹션은 이후 단계가 끝날 때마다 위에 이어서 기록하고, 이 "현재 상태" 요약은 항상 작업 기록의 맨 끝에 둡니다.

---

## 설명 준비 (workflow.md §7.2 자가 점검)

### 1. 컴포넌트가 왜 필요하고, 어떤 기준으로 나눴는가

같은 UI 패턴의 반복을 막고, 작게 나눠 이해/수정하기 쉽게 하기 위해서다. 분리 기준은 3가지:
- **라우트 경계**: `pages/`(라우트당 1개) vs `components/`(재사용 UI: `Button`/`Input`/`Select`/`Card`/`Loading`/`EmptyState`/`ErrorState`/`StatusBadge`/`TodoCard`). 화면 뼈대·접근 제어를 맡는 `Layout`/`ProtectedRoute`는 재사용 UI가 아닌 구조용 컴포넌트로 따로 본다
- **반복 패턴 발견 시 추출**: `TodoCard`와 `TodoDetail`이 똑같이 상태 배지(대기/진행중/보류/완료)를 써서 `StatusBadge`로 뽑아냄
- **로직이 같으면 합친다**: 등록/수정 폼 로직이 동일해서 `TodoForm` 하나가 `id` 유무로 모드만 구분

### 2. `props`와 `state`의 차이, 상태를 어디에 뒀는가

- **state**: 컴포넌트가 직접 들고 있는, 바뀔 수 있는 값 (`TodoForm`의 `title`, `useTodos`의 `todos`/`loading`/`error`)
- **props**: 부모가 자식에게 읽기 전용으로 내려주는 값. 자식은 부모가 준 콜백을 호출해 변경을 "요청"만 함

배치 기준: 값을 책임지는 쪽(상위 컴포넌트)에 둔다. `Input`은 자기 state 없이 `value`/`onChange`만 props로 받는 Controlled Input (하향식), `ErrorState`의 `onRetry`·`TodoCard`의 `onOpen`은 자식→부모 이벤트 전달 (상향식).

### 3. `useEffect` 실행 시점·의존성 배열·데이터 요청의 관계

`useEffect(fn, deps)`는 화면에 한 번 그려진 뒤(커밋 이후) 실행되고, `deps`가 "언제 다시 실행할지"를 결정한다.
- `useTodos`: `fetchTodos`를 `useCallback(.., [])`로 고정 → 처음 마운트 시 1번만 실행
- `useTodoDetail`: `useCallback(.., [id])` → `id`가 바뀌면(예: `/todos/1`→`/todos/2`) 다시 실행

렌더링 중에 직접 fetch하면 렌더될 때마다 요청이 나가므로, 비동기 같은 부수효과는 반드시 `useEffect` 안에서 처리한다.

### 4. 비동기 흐름(로딩/성공/실패/빈 상태)의 React UI 표현 방식

모든 데이터 훅이 `{ data, loading, error, refetch }`를 통일된 형태로 반환하고, 페이지는 항상 같은 순서로 분기한다:
```jsx
if (loading) return <Loading ... />
if (error) return <ErrorState ... onRetry={refetch} />
return data.length === 0 ? <EmptyState /> : <실제 목록>
```
네 상태 중 항상 정확히 하나만 보이도록 강제하고, 이 패턴을 공통 컴포넌트로 통일해 모든 페이지에서 재사용한다.

### 5. `라우팅 → 컴포넌트 → 상태 → 이벤트 → 렌더링`의 연결 흐름

카드 클릭 → 상세 보기 예시:
1. **이벤트**: `TodoCard` 클릭 → 부모(`TodoList`)가 내려준 `onOpen(todo.id)` 호출 → `TodoList`에서 `useCallback`으로 고정해 둔 핸들러가 `navigate(/todos/${id})` 실행 (핸들러를 고정하는 이유는 `TodoCard`의 `React.memo`가 불필요한 리렌더링을 막을 수 있게 하기 위함 — 작업 기록 16번)
2. **라우팅**: URL이 `/todos/42`로 바뀜 → `<Route path="todos/:id">` 매칭
3. **컴포넌트**: `TodoDetail` 렌더링
4. **상태**: `useParams()`로 `id` 추출 → `useTodoDetail(id)`가 `loading:true → fetch → todo 저장`
5. **렌더링**: `loading` 상태에 따라 `<Loading/>` → 실제 데이터로 화면 전환
