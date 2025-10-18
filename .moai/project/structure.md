---
id: STRUCTURE-001
version: 0.1.0
status: active
created: 2025-10-17
updated: 2025-10-17
author: @moon
priority: high
---

# Ghost Academy Structure Design

## HISTORY

### v0.1.0 (2025-10-17)
- **INITIAL**: Ghost Academy 프로젝트 구조 설계 문서 작성
- **AUTHOR**: @moon
- **SECTIONS**: Architecture, Modules, Integration, Traceability
- **REVIEW**: project-manager 에이전트

---

## @DOC:ARCHITECTURE-001 시스템 아키텍처

### 아키텍처 전략

**3-Tier 클라이언트-서버 아키텍처** (Presentation - Application - Data)

```
Ghost Academy Architecture
├── Presentation Layer (ghost-academy-client)
│   ├── React Components          # UI 렌더링
│   ├── State Management          # 클라이언트 상태 (Context API / Zustand)
│   ├── API Client                # Backend 통신
│   └── Code Execution Engine     # 브라우저 내 코드 실행 (Web Workers)
│
├── Application Layer (ghost-academy-server)
│   ├── REST API Endpoints        # Express.js 라우터
│   ├── Business Logic            # 학습 경로 알고리즘, AI Integration
│   ├── Authentication            # JWT/OAuth 인증
│   └── WebSocket Server          # 실시간 통신 (AI 채팅)
│
└── Data Layer (MongoDB Atlas)
    ├── Users Collection          # 사용자 정보
    ├── Nodes Collection          # 학습 노드 데이터
    ├── Edges Collection          # 노드 간 연결 관계
    ├── Progress Collection       # 학습 진도 기록
    └── ChatHistory Collection    # AI 대화 이력
```

**선택 이유**:
- **분리된 프론트엔드/백엔드**: 독립적 배포 및 스케일링 가능
- **REST API 중심**: 향후 모바일 앱 확장 용이
- **MongoDB**: 노드 기반 그래프 데이터 구조에 적합 (유연한 스키마)
- **트레이드오프**: 초기 설정 복잡도 증가 vs 장기적 확장성 확보

### 디렉토리 구조

```
code_Ghost_Academy/
├── ghost-academy-client/           # Frontend (React)
│   ├── src/
│   │   ├── components/            # 재사용 가능한 UI 컴포넌트
│   │   │   ├── common/           # 공통 컴포넌트 (Button, Modal 등)
│   │   │   ├── node/             # 노드 관련 (NodeEditor, NodeCard)
│   │   │   ├── graph/            # 그래프 시각화 (GraphCanvas)
│   │   │   └── chat/             # AI 채팅 (ChatBox, MessageList)
│   │   ├── pages/                # 페이지 컴포넌트
│   │   │   ├── Home.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── NodeView.jsx
│   │   │   └── GraphView.jsx
│   │   ├── hooks/                # Custom Hooks
│   │   ├── utils/                # 유틸리티 함수
│   │   ├── api/                  # API 클라이언트
│   │   └── styles/               # CSS 파일
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── ghost-academy-server/           # Backend (Node.js)
    ├── src/
    │   ├── routes/               # API 라우터
    │   │   ├── auth.js          # 인증 관련
    │   │   ├── nodes.js         # 노드 CRUD
    │   │   ├── graph.js         # 그래프 조회
    │   │   ├── progress.js      # 진도 추적
    │   │   └── ai.js            # AI Interaction
    │   ├── controllers/          # 비즈니스 로직
    │   ├── models/               # MongoDB 스키마
    │   │   ├── User.js
    │   │   ├── Node.js
    │   │   ├── Edge.js
    │   │   └── Progress.js
    │   ├── middleware/           # Express 미들웨어
    │   │   ├── auth.js          # JWT 검증
    │   │   └── errorHandler.js
    │   ├── services/             # 외부 서비스 통합
    │   │   ├── aiService.js     # OpenAI/Claude API
    │   │   └── pathfinder.js    # 최단 경로 알고리즘
    │   ├── utils/                # 유틸리티
    │   └── config/               # 설정 파일
    ├── tests/                    # 테스트 코드
    ├── package.json
    └── server.js
```

## @DOC:MODULES-001 모듈별 책임 구분

### 1. Frontend (ghost-academy-client)

#### 1.1 노드 에디터 모듈

- **책임**: 노드 생성, 수정, 삭제 UI 제공
- **입력**: 사용자 입력 (제목, 콘텐츠, 타입, 선행 노드)
- **처리**: Markdown 에디터, 코드 블록 하이라이팅
- **출력**: Backend API 호출 (POST/PUT/DELETE /api/nodes)

| 컴포넌트 | 역할 | 주요 기능 |
|----------|------|-----------|
| NodeEditor | 노드 편집 | Markdown 입력, 타입 선택, 저장 |
| CodeBlock | 코드 실행 | JavaScript/Python 코드 실행 (Web Workers) |
| NodeCard | 노드 요약 표시 | 제목, 타입, 진도 표시 |

#### 1.2 지식 그래프 시각화 모듈

- **책임**: 노드 간 연결 관계를 시각적으로 표현
- **입력**: Backend에서 노드/엣지 데이터 (GET /api/graph)
- **처리**: D3.js 또는 Cytoscape.js로 인터랙티브 그래프 렌더링
- **출력**: 클릭 시 노드 상세 페이지 이동

| 컴포넌트 | 역할 | 주요 기능 |
|----------|------|-----------|
| GraphCanvas | 그래프 렌더링 | 줌, 드래그, 노드 클릭 |
| NodeHighlight | 진도 표시 | 완료/진행중/미완료 색상 |
| PathRenderer | 최단 경로 강조 | 학습 경로 하이라이트 |

#### 1.3 AI 채팅 모듈

- **책임**: AI와 실시간 대화
- **입력**: 사용자 질문, 현재 노드 컨텍스트
- **처리**: WebSocket 통신, 마크다운 렌더링
- **출력**: AI 답변 표시

| 컴포넌트 | 역할 | 주요 기능 |
|----------|------|-----------|
| ChatBox | 채팅 UI | 메시지 입력, 전송 |
| MessageList | 대화 이력 | 말풍선 형태로 표시 |
| ContextInfo | 학습 컨텍스트 | 현재 노드 정보 표시 |

#### 1.4 대시보드 모듈

- **책임**: 학습 진도 및 통계 표시
- **입력**: Backend에서 진도 데이터 (GET /api/progress)
- **처리**: 차트 라이브러리로 시각화
- **출력**: 완료율, 연속 학습 일수, 타임라인

| 컴포넌트 | 역할 | 주요 기능 |
|----------|------|-----------|
| ProgressChart | 진도 차트 | 완료율 원형 차트 |
| Timeline | 학습 이력 | 시간순 노드 완료 기록 |
| StreakCounter | 연속 학습 | 일일 학습 연속 일수 |

---

### 2. Backend (ghost-academy-server)

#### 2.1 노드 API 모듈

- **책임**: 노드 CRUD 처리
- **입력**: HTTP 요청 (POST/GET/PUT/DELETE /api/nodes)
- **처리**: MongoDB CRUD, 데이터 검증
- **출력**: JSON 응답 (성공/실패)

| API 엔드포인트 | 역할 | 주요 기능 |
|---------------|------|-----------|
| POST /api/nodes | 노드 생성 | 제목, 콘텐츠, 타입 저장 |
| GET /api/nodes/:id | 노드 조회 | 단일 노드 상세 정보 |
| PUT /api/nodes/:id | 노드 수정 | 콘텐츠 업데이트 |
| DELETE /api/nodes/:id | 노드 삭제 | soft delete |

#### 2.2 경로 알고리즘 모듈

- **책임**: 목표 기반 최단 학습 경로 생성
- **입력**: 목표 키워드 (예: "React 웹 개발")
- **처리**: Dijkstra/A* 알고리즘으로 최단 경로 계산
- **출력**: 정렬된 노드 ID 배열

| 함수 | 역할 | 주요 기능 |
|------|------|-----------|
| generatePath(goal) | 경로 생성 | 목표와 노드 매칭, 알고리즘 실행 |
| calculateWeight(node) | 가중치 계산 | 학습 시간, 난이도 기반 |
| filterNodes(keywords) | 노드 필터링 | 키워드 매칭으로 후보 선별 |

#### 2.3 AI Integration 모듈

- **책임**: 외부 AI API (OpenAI/Claude) 호출
- **입력**: 사용자 질문, 학습 컨텍스트 (현재 노드, 이력)
- **처리**: API 요청, 응답 파싱, 컨텍스트 주입
- **출력**: AI 답변 (WebSocket으로 실시간 전송)

| 함수 | 역할 | 주요 기능 |
|------|------|-----------|
| sendQuestion(question, context) | AI 질문 | 컨텍스트 포함 프롬프트 생성 |
| streamResponse(response) | 스트리밍 | 답변 실시간 전송 (WebSocket) |
| saveHistory(userId, chat) | 이력 저장 | MongoDB에 대화 기록 |

#### 2.4 인증 모듈

- **책임**: 사용자 인증 및 권한 관리
- **입력**: 로그인 요청 (이메일/비밀번호, OAuth 토큰)
- **처리**: JWT 발급, bcrypt 비밀번호 해싱
- **출력**: 액세스 토큰, 리프레시 토큰

| API 엔드포인트 | 역할 | 주요 기능 |
|---------------|------|-----------|
| POST /api/auth/signup | 회원가입 | 이메일 중복 확인, 비밀번호 해싱 |
| POST /api/auth/login | 로그인 | JWT 발급 |
| POST /api/auth/refresh | 토큰 갱신 | 리프레시 토큰 검증 |
| GET /api/auth/me | 사용자 정보 | 현재 인증된 사용자 조회 |

---

## @DOC:INTEGRATION-001 외부 시스템 통합

### 1. MongoDB Atlas 연동

- **인증 방식**: MongoDB Connection String (환경 변수)
- **데이터 교환**: Mongoose ODM (JavaScript Object ↔ MongoDB Document)
- **장애 시 대체**: 로컬 캐시 (Redis 권장), 에러 메시지 표시
- **위험도**: **중** - 데이터베이스 다운 시 서비스 중단
  - **완화 방안**: MongoDB Atlas 자동 백업, 다중 리전 복제

### 2. AI API 연동 (OpenAI/Claude)

- **용도**: 학습 중 질문-답변, 학습 경로 생성 보조
- **인증 방식**: API Key (환경 변수)
- **데이터 교환**: REST API (JSON), 스트리밍 응답 (Server-Sent Events)
- **장애 시 대체**: 폴백 메시지 ("AI 서비스 일시 중단"), 캐싱된 FAQ
- **위험도**: **중** - AI 응답 실패 시 학습 경험 저하
  - **완화 방안**: 타임아웃 3초, 재시도 1회, 캐싱

### 3. OAuth 소셜 로그인 (Google/GitHub)

- **용도**: 간편 회원가입/로그인
- **인증 방식**: OAuth 2.0 (Passport.js)
- **데이터 교환**: Authorization Code → Access Token → User Profile
- **의존성 수준**: **낮음** - 이메일 로그인으로 대체 가능
- **성능 요구사항**: 리다이렉트 응답 < 2초

### 4. AWS 배포 환경

- **Frontend**: S3 + CloudFront (정적 파일 호스팅)
- **Backend**: EC2 또는 ECS (Node.js 서버)
- **Database**: MongoDB Atlas (별도 클라우드)
- **보안**: HTTPS 필수 (Let's Encrypt 인증서), CORS 설정

---

## @DOC:TRACEABILITY-001 추적성 전략

### TAG 체계 적용

**TDD 완벽 정렬**: SPEC → 테스트 → 구현 → 문서
- `@SPEC:ID` (.moai/specs/) → `@TEST:ID` (tests/) → `@CODE:ID` (src/) → `@DOC:ID` (docs/)

**구현 세부사항**: @CODE:ID 내부 주석 레벨
- `@CODE:ID:API` - REST API 엔드포인트 (예: `/api/nodes`, `/api/ai`)
- `@CODE:ID:UI` - React 컴포넌트 (예: `NodeEditor.jsx`, `GraphCanvas.jsx`)
- `@CODE:ID:DATA` - MongoDB 스키마 (예: `Node.js`, `User.js`)
- `@CODE:ID:DOMAIN` - 비즈니스 로직 (예: `pathfinder.js`, `aiService.js`)
- `@CODE:ID:INFRA` - 인프라 설정 (예: `db.js`, `auth.js`)

### TAG 추적성 관리 (코드 스캔 방식)

- **검증 방법**: `/alfred:3-sync` 실행 시 `rg '@(SPEC|TEST|CODE|DOC):' -n`으로 코드 전체 스캔
- **추적 범위**: 프로젝트 전체 소스코드 (.moai/specs/, tests/, src/, docs/)
- **유지 주기**: 코드 변경 시점마다 실시간 검증
- **CODE-FIRST 원칙**: TAG의 진실은 코드 자체에만 존재

### TAG 체인 예시 (노드 시스템)

```
@SPEC:NODE-001 (노드 CRUD 명세)
  ↓
@TEST:NODE-001 (tests/node.test.js)
  ↓
@CODE:NODE-001:API (src/routes/nodes.js)
@CODE:NODE-001:DATA (src/models/Node.js)
@CODE:NODE-001:UI (src/components/node/NodeEditor.jsx)
  ↓
@DOC:NODE-001 (docs/api/nodes.md)
```

---

## Legacy Context

### 기존 시스템 현황

**신규 프로젝트** - Ghost Academy는 완전히 새로운 프로젝트로, 기존 시스템이나 마이그레이션 대상 없음

---

## TODO:STRUCTURE-001 구조 개선 계획

1. **모듈 간 인터페이스 정의** - TypeScript 타입 정의로 Frontend-Backend 계약 명확화
2. **의존성 관리 전략** - 모노레포 검토 (Turborepo/Nx) vs 별도 레포 유지
3. **확장성 확보 방안** - Redis 캐싱, CDN 도입, 마이크로서비스 전환 (장기)

---

## EARS 아키텍처 요구사항 작성법

### 구조 설계에서의 EARS 활용

아키텍처와 모듈 설계 시 EARS 구문을 활용하여 명확한 요구사항을 정의하세요:

#### Ghost Academy 아키텍처 EARS 예시

```markdown
### Ubiquitous Requirements (아키텍처 기본 요구사항)
- 시스템은 3-Tier 아키텍처를 채택해야 한다
- 시스템은 Frontend와 Backend를 독립적으로 배포할 수 있어야 한다
- 시스템은 MongoDB를 데이터 저장소로 사용해야 한다

### Event-driven Requirements (이벤트 기반 구조)
- WHEN AI API 호출이 실패하면, 시스템은 캐싱된 답변을 반환해야 한다
- WHEN 데이터베이스 연결이 끊어지면, 시스템은 로컬 캐시로 폴백해야 한다
- WHEN 사용자가 노드를 완료하면, 시스템은 진도 업데이트 이벤트를 발행해야 한다

### State-driven Requirements (상태 기반 구조)
- WHILE 사용자가 인증된 상태일 때, 시스템은 보호된 API 접근을 허용해야 한다
- WHILE 개발 모드일 때, 시스템은 상세한 에러 스택을 반환해야 한다
- WHILE 프로덕션 모드일 때, 시스템은 에러 메시지를 마스킹해야 한다

### Optional Features (선택적 구조)
- WHERE WebSocket이 연결되면, 시스템은 실시간 AI 채팅을 제공할 수 있다
- WHERE Redis가 설정되면, 시스템은 세션 캐싱을 활성화할 수 있다

### Constraints (구조적 제약사항)
- IF 인증 토큰이 없으면, 시스템은 API 접근을 차단해야 한다
- 각 모듈의 복잡도는 15를 초과하지 않아야 한다
- API 응답 시간은 200ms를 초과하지 않아야 한다 (95 percentile)
```

---

_이 구조는 `/alfred:2-build` 실행 시 TDD 구현의 가이드라인이 됩니다._
