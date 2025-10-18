# Ghost Academy Backend Server

> **@CODE:NODE-001:INFRA** | SPEC: `.moai/specs/SPEC-NODE-001/spec.md`

Ghost Academy Backend API 서버 - Node.js + Express + MongoDB

---

## 🎯 구현 상태

### ✅ 완료된 항목 (TDD 사이클 완료)

#### 1. Node 모델 (DATA)
- **RED**: `tests/models/Node.test.js` - 필수 필드, 제약사항, 타임스탬프 검증
- **GREEN**: `src/models/Node.js` - Mongoose 스키마 구현
- **REFACTOR**: NODE_TYPES 상수화, 인덱스 최적화, JSDoc 주석

**파일**:
- `src/models/Node.js:1` (@CODE:NODE-001:DATA)
- `tests/models/Node.test.js:1` (@TEST:NODE-001)

#### 2. Node CRUD API (API + DOMAIN)
- **GREEN**: Controller + Routes 구현 완료
- **파일**:
  - `src/controllers/nodeController.js:1` (@CODE:NODE-001:DOMAIN)
  - `src/routes/nodes.js:1` (@CODE:NODE-001:API)
  - `tests/routes/nodes.test.js:1` (@TEST:NODE-001)

#### 3. 인프라 설정 (INFRA)
- `src/config/database.js` - MongoDB 연결
- `src/server.js` - Express 서버 진입점
- `.env.example` - 환경 변수 템플릿

---

## 🚀 시작하기

### 1. 의존성 설치

```bash
cd ghost-academy-server
npm install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
# .env 파일을 열어 MongoDB URI 등 설정
```

### 3. MongoDB 실행

**로컬 MongoDB**:
```bash
mongod --dbpath /your/data/path
```

**MongoDB Atlas** (권장):
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 무료 클러스터 생성
- 연결 문자열을 `.env`의 `MONGODB_URI`에 복사

### 4. 서버 실행

**개발 모드** (Nodemon - 자동 재시작):
```bash
npm run dev
```

**프로덕션 모드**:
```bash
npm start
```

**헬스 체크**:
```bash
curl http://localhost:3000/health
```

---

## 🧪 테스트 실행

### 전체 테스트 (커버리지 포함)

```bash
npm test
```

**예상 결과**:
```
PASS  tests/models/Node.test.js
PASS  tests/routes/nodes.test.js

Test Suites: 2 passed, 2 total
Tests:       15 passed, 15 total
Coverage:    > 85% (목표 달성)
```

### 테스트 Watch 모드

```bash
npm run test:watch
```

---

## 📋 API 엔드포인트

### Base URL
```
http://localhost:3000/api
```

### 1. 노드 생성
```http
POST /api/nodes
Content-Type: application/json

{
  "title": "React Hooks 기초",
  "content": "useState와 useEffect 학습",
  "type": "concept",
  "tags": ["react", "hooks"]
}
```

**응답 (201)**:
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "React Hooks 기초",
    "content": "useState와 useEffect 학습",
    "type": "concept",
    "tags": ["react", "hooks"],
    "createdAt": "2025-10-18T12:00:00.000Z",
    "updatedAt": "2025-10-18T12:00:00.000Z"
  }
}
```

### 2. 노드 조회
```http
GET /api/nodes/:id
```

### 3. 노드 수정
```http
PUT /api/nodes/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

### 4. 노드 삭제
```http
DELETE /api/nodes/:id
```

---

## 📂 프로젝트 구조

```
ghost-academy-server/
├── src/
│   ├── config/
│   │   └── database.js           # MongoDB 연결 설정
│   ├── controllers/
│   │   └── nodeController.js     # @CODE:NODE-001:DOMAIN (비즈니스 로직)
│   ├── models/
│   │   └── Node.js               # @CODE:NODE-001:DATA (Mongoose 스키마)
│   ├── routes/
│   │   └── nodes.js              # @CODE:NODE-001:API (Express 라우트)
│   ├── middleware/               # (향후 추가: 인증, 에러 핸들링)
│   ├── services/                 # (향후 추가: 외부 API, 비즈니스 로직)
│   ├── utils/                    # (향후 추가: 유틸리티 함수)
│   └── server.js                 # Express 진입점
├── tests/
│   ├── models/
│   │   └── Node.test.js          # @TEST:NODE-001 (모델 단위 테스트)
│   └── routes/
│       └── nodes.test.js         # @TEST:NODE-001 (API 통합 테스트)
├── .env.example                  # 환경 변수 템플릿
├── .eslintrc.json                # ESLint 설정
├── .prettierrc                   # Prettier 설정
├── babel.config.json             # Babel 설정 (Jest용)
├── package.json
└── README.md
```

---

## 🔍 코드 품질

### ESLint 검사

```bash
npm run lint
```

### Prettier 포맷팅

```bash
npm run format
```

### 코드 제약 (TRUST 원칙)

- ✅ 파일당 ≤ 300 LOC
- ✅ 함수당 ≤ 50 LOC
- ✅ 매개변수 ≤ 5개
- ✅ 복잡도 ≤ 10

---

## 🏷️ @TAG 추적성

모든 코드는 `@TAG` 시스템으로 SPEC과 연결됩니다:

```
@SPEC:NODE-001 (.moai/specs/SPEC-NODE-001/spec.md)
    ↓
@TEST:NODE-001 (tests/)
    ↓
@CODE:NODE-001 (src/)
    ├─ @CODE:NODE-001:API (routes/)
    ├─ @CODE:NODE-001:DOMAIN (controllers/)
    ├─ @CODE:NODE-001:DATA (models/)
    └─ @CODE:NODE-001:INFRA (config/, server.js)
```

---

## 📝 다음 단계 (사용자 구현 필요)

### 1. 인수 기준 완료하기

**현재 완료**: AC-1, AC-2, AC-6, AC-7, AC-8, AC-9

**미완료**:
- [ ] **AC-3**: Markdown 편집 및 자동 저장 (Frontend)
- [ ] **AC-4**: 코드 실행 (JavaScript) (Frontend + Web Workers)
- [ ] **AC-5**: 코드 실행 타임아웃 (Frontend)
- [ ] **AC-10**: 권한 검증 (Backend 미들웨어 + JWT)

### 2. 인증 시스템 (SPEC-006)

**파일 추가**:
- `src/middleware/auth.js` - JWT 검증 미들웨어
- `src/models/User.js` - 사용자 모델
- `src/routes/auth.js` - 로그인/회원가입 라우트

**참고**: `.env.example`에 JWT_SECRET, OAuth 설정 준비됨

### 3. Frontend 통합

Frontend 프로젝트 (`ghost-academy-client`)와 API 연동:
- Axios 클라이언트 설정
- Socket.IO 실시간 통신 (코드 실행 결과)

---

## 🐛 트러블슈팅

### MongoDB 연결 실패

```bash
❌ MongoDB 연결 실패: connect ECONNREFUSED
```

**해결책**:
1. MongoDB가 실행 중인지 확인: `mongod --version`
2. `.env`의 `MONGODB_URI` 확인
3. MongoDB Atlas 사용 시 IP 화이트리스트 확인

### 테스트 실패

```bash
❌ ValidationError: 노드 제목은 필수 항목입니다
```

**해결책**:
1. 테스트 데이터 확인 (`tests/routes/nodes.test.js`)
2. 스키마 검증 로직 확인 (`src/models/Node.js`)

---

## 📚 참고 문서

- [SPEC-NODE-001](.moai/specs/SPEC-NODE-001/spec.md) - 노드 시스템 상세 명세
- [구현 계획](.moai/specs/SPEC-NODE-001/plan.md) - TDD 구현 전략
- [인수 기준](.moai/specs/SPEC-NODE-001/acceptance.md) - 품질 게이트
- [개발 가이드](../.moai/memory/development-guide.md) - TRUST 5원칙, TAG 시스템

---

**라이선스**: MIT
**작성자**: @moon
**버전**: 0.1.0
