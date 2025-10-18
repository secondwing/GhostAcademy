---
id: TECH-001
version: 0.1.0
status: active
created: 2025-10-17
updated: 2025-10-17
author: @moon
priority: high
---

# Ghost Academy Technology Stack

## HISTORY

### v0.1.0 (2025-10-17)
- **INITIAL**: Ghost Academy 프로젝트 기술 스택 문서 작성
- **AUTHOR**: @moon
- **SECTIONS**: Stack, Framework, Quality, Security, Deploy
- **REVIEW**: project-manager 에이전트

---

## @DOC:STACK-001 언어 & 런타임

### 주 언어 선택

- **Frontend 언어**: JavaScript/TypeScript
  - React 18.3.1 (최신 안정 버전)
  - TypeScript 5.7 (선택사항, strict 모드 권장)

- **Backend 언어**: JavaScript (Node.js)
  - Node.js 22.x LTS (최신 LTS 버전)
  - Express.js 4.21 (안정 버전)

- **데이터베이스**: MongoDB 8.x (MongoDB Atlas)
  - Mongoose 8.8.4 (ODM)

- **선택 이유**:
  - **JavaScript 생태계 통일**: Frontend와 Backend 모두 JavaScript 사용으로 개발 효율 극대화
  - **React**: 풍부한 UI 라이브러리 생태계, 대규모 커뮤니티
  - **Node.js**: 비동기 I/O로 실시간 기능 (AI 채팅) 구현 용이
  - **MongoDB**: 노드 기반 그래프 데이터 구조에 유연한 스키마 적합

- **패키지 매니저**: npm 10.x (Node.js 22 기본 제공)

### 멀티 플랫폼 지원

| 플랫폼 | 지원 상태 | 검증 도구 | 주요 제약 |
|--------|-----------|-----------|-----------|
| **Windows** | ✅ 완전 지원 | npm run dev 로컬 테스트 | 경로 구분자 이슈 (path.join 사용) |
| **macOS** | ✅ 완전 지원 | npm run dev 로컬 테스트 | 없음 |
| **Linux** | ✅ 완전 지원 (AWS EC2) | Docker 컨테이너 테스트 | 없음 |

---

## @DOC:FRAMEWORK-001 핵심 프레임워크 & 라이브러리

### 1. Frontend 주요 의존성

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^7.1.0",
    "@monaco-editor/react": "^4.6.0",
    "d3": "^7.9.0",
    "cytoscape": "^3.30.4",
    "axios": "^1.7.9",
    "zustand": "^5.0.2",
    "socket.io-client": "^4.8.1"
  }
}
```

**라이브러리 선택 근거**:
- **react-router-dom 7.1**: 최신 안정 버전 (React 18 완전 호환)
- **Monaco Editor 4.6**: VS Code 에디터 엔진 (Markdown + 코드 편집)
- **D3.js 7.9**: 유연한 데이터 시각화 (지식 그래프 커스터마이징)
- **Cytoscape.js 3.30**: 그래프 레이아웃 알고리즘 (대안으로 병행 검토)
- **Axios 1.7**: HTTP 클라이언트 (fetch 대비 간결한 API)
- **Zustand 5.0**: 경량 상태 관리 (Redux보다 단순)
- **Socket.IO Client 4.8**: 실시간 AI 채팅 (WebSocket)

### 2. Backend 주요 의존성

```json
{
  "dependencies": {
    "express": "^4.21.2",
    "mongoose": "^8.8.4",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "passport": "^0.7.0",
    "passport-google-oauth20": "^2.0.0",
    "passport-github2": "^0.1.12",
    "socket.io": "^4.8.1",
    "dotenv": "^16.4.7",
    "cors": "^2.8.5",
    "helmet": "^8.0.0",
    "express-rate-limit": "^7.5.0"
  }
}
```

**라이브러리 선택 근거**:
- **Express 4.21**: 안정적이고 검증된 웹 프레임워크
- **Mongoose 8.8**: MongoDB ODM (타입 안전성, 스키마 검증)
- **jsonwebtoken 9.0**: JWT 토큰 생성/검증
- **bcryptjs 2.4**: 비밀번호 해싱 (native 바인딩 없어 크로스 플랫폼)
- **Passport 0.7**: OAuth 인증 전략 (Google, GitHub)
- **Socket.IO 4.8**: 실시간 양방향 통신 (AI 채팅)
- **helmet 8.0**: 보안 헤더 자동 설정
- **express-rate-limit 7.5**: API Rate Limiting (DDoS 방지)

### 3. 개발 도구 (devDependencies)

```json
{
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.3",
    "vitest": "^2.1.8",
    "@testing-library/react": "^16.1.0",
    "eslint": "^9.17.0",
    "eslint-plugin-react": "^7.37.2",
    "prettier": "^3.4.2",
    "nodemon": "^3.1.7",
    "jest": "^29.7.0",
    "supertest": "^7.0.0"
  }
}
```

**도구 선택 근거**:
- **Vite 6.0**: 초고속 빌드 도구 (Webpack 대비 10배 빠름)
- **Vitest 2.1**: Vite 네이티브 테스트 프레임워크 (Jest 호환 API)
- **Testing Library 16.1**: React 컴포넌트 테스트 (사용자 관점)
- **ESLint 9.17**: JavaScript 린터 (최신 안정 버전)
- **Prettier 3.4**: 코드 포매터 (일관된 스타일)
- **Nodemon 3.1**: 개발 서버 자동 재시작
- **Jest 29.7**: Backend 테스트 프레임워크
- **Supertest 7.0**: Express API 통합 테스트

### 4. 빌드 시스템

- **Frontend 빌드 도구**: Vite 6.0
  - **번들링**: Rollup 기반 (자동 코드 스플리팅)
  - **타겟**: ES2020 (모던 브라우저)
  - **성능 목표**: 개발 서버 시작 < 1초, 빌드 < 30초

- **Backend 빌드**: 불필요 (Node.js 네이티브 실행)

---

## @DOC:QUALITY-001 품질 게이트 & 정책

### 테스트 커버리지

- **목표**: 85% 이상 (라인 커버리지)
- **측정 도구**: Vitest (Frontend), Jest (Backend)
- **실패 시 대응**: CI/CD 파이프라인 차단, 커버리지 보고서 생성

**테스트 전략**:
- **단위 테스트 (Unit Test)**: 개별 함수/컴포넌트 테스트
- **통합 테스트 (Integration Test)**: API 엔드포인트, 데이터베이스 연동
- **E2E 테스트 (권장)**: Playwright 또는 Cypress (향후 도입)

### 정적 분석

| 도구 | 역할 | 설정 파일 | 실패 시 조치 |
|------|------|-----------|--------------|
| ESLint 9.17 | JavaScript 린터 | .eslintrc.json | CI 파이프라인 차단 |
| Prettier 3.4 | 코드 포매터 | .prettierrc | pre-commit hook 자동 포맷 |
| TypeScript (선택) | 타입 체커 | tsconfig.json | 컴파일 오류 시 빌드 차단 |

**ESLint 규칙**:
- **react/prop-types**: off (TypeScript 사용 시)
- **no-console**: warn (프로덕션 빌드에서 경고)
- **max-lines**: 300 (파일당 최대 라인 수)
- **complexity**: 15 (함수 복잡도)

### 자동화 스크립트

```bash
# Frontend 품질 검사 파이프라인
npm run test              # Vitest 테스트 실행
npm run lint              # ESLint 검사
npm run format            # Prettier 포맷팅
npm run build             # Vite 빌드 검증

# Backend 품질 검사 파이프라인
npm run test              # Jest 테스트 실행
npm run lint              # ESLint 검사
npm run format            # Prettier 포맷팅
```

---

## @DOC:SECURITY-001 보안 정책 & 운영

### 비밀 관리

- **정책**: 환경 변수로 비밀 관리, 코드베이스에 하드코딩 금지
- **도구**:
  - **로컬 개발**: `.env` 파일 (dotenv 16.4)
  - **프로덕션**: AWS Secrets Manager 또는 환경 변수
- **검증**: Git pre-commit hook으로 `.env` 파일 커밋 차단

**필수 환경 변수**:
```bash
# Backend (.env)
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<랜덤 256비트>
OPENAI_API_KEY=sk-...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

### HTTPS 필수 정책

- **개발 환경**: HTTP 허용 (localhost)
- **프로덕션 환경**: HTTPS 강제 (Let's Encrypt 인증서)
- **Frontend**: CloudFront HTTPS 리다이렉트
- **Backend**: Helmet 미들웨어로 HSTS 활성화

```javascript
// server.js
app.use(helmet({
  hsts: {
    maxAge: 31536000, // 1년
    includeSubDomains: true,
    preload: true
  }
}));
```

### 의존성 보안

```json
{
  "security": {
    "audit_tool": "npm audit",
    "update_policy": "주간 보안 패치 확인",
    "vulnerability_threshold": "high 이상 즉시 수정"
  }
}
```

**자동화**:
```bash
# 주간 보안 감사
npm audit --production
npm audit fix --production

# 취약점 발견 시 CI 실패
npm audit --audit-level=high
```

### 인증 & 인가

- **인증 방식**: JWT (Access Token 15분, Refresh Token 7일)
- **비밀번호 정책**: 최소 8자, 영문/숫자/특수문자 조합 (bcryptjs 해싱)
- **Rate Limiting**: 로그인 시도 5회/분 (express-rate-limit)

```javascript
// Rate Limiting 설정
const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1분
  max: 5, // 5회 시도
  message: '로그인 시도 횟수 초과. 1분 후 다시 시도하세요.'
});

app.post('/api/auth/login', loginLimiter, authController.login);
```

### 로깅 정책

- **로그 수준**:
  - **개발**: debug (모든 로그 출력)
  - **프로덕션**: warn (경고 이상만)
- **민감정보 마스킹**: 비밀번호, JWT, API Key 자동 마스킹
- **보존 정책**: CloudWatch Logs 30일 보관

```javascript
// 민감정보 마스킹 예시
const maskSensitiveData = (data) => {
  return {
    ...data,
    password: '***',
    jwt: data.jwt ? data.jwt.slice(0, 10) + '...' : undefined
  };
};
```

---

## @DOC:DEPLOY-001 배포 채널 & 전략

### 1. 배포 채널

#### Frontend (ghost-academy-client)

- **주 채널**: AWS S3 + CloudFront
  - **S3 Bucket**: 정적 파일 호스팅 (HTML, CSS, JS)
  - **CloudFront**: CDN 배포 (전 세계 엣지 로케이션)
  - **도메인**: https://ghostacademy.com (예시)
  - **HTTPS**: CloudFront에서 Let's Encrypt 인증서 자동 관리

**배포 절차**:
```bash
# 1. 프로덕션 빌드
cd ghost-academy-client
npm run build  # dist/ 폴더 생성

# 2. S3 업로드
aws s3 sync dist/ s3://ghostacademy-frontend --delete

# 3. CloudFront 캐시 무효화
aws cloudfront create-invalidation --distribution-id E1234 --paths "/*"
```

#### Backend (ghost-academy-server)

- **주 채널**: AWS EC2 또는 ECS
  - **EC2**: 단일 인스턴스 배포 (초기 단계)
  - **ECS**: Docker 컨테이너 오케스트레이션 (확장 단계)
  - **로드 밸런서**: Application Load Balancer (다중 인스턴스)
  - **도메인**: https://api.ghostacademy.com

**배포 절차**:
```bash
# 1. EC2 인스턴스 SSH 접속
ssh -i key.pem ec2-user@1.2.3.4

# 2. Git Pull 및 재시작
cd /var/www/ghost-academy-server
git pull origin main
npm install --production
pm2 restart ghost-academy-server

# 3. 헬스 체크
curl https://api.ghostacademy.com/health
```

#### Database (MongoDB Atlas)

- **클러스터**: M10 (프로덕션 최소 권장)
- **리전**: AWS ap-northeast-2 (서울)
- **백업**: 자동 백업 (일일)
- **모니터링**: Atlas 대시보드

### 2. 개발 설치

```bash
# Frontend 개발 환경 설정
cd ghost-academy-client
npm install
cp .env.example .env  # 환경 변수 설정
npm run dev  # http://localhost:5173

# Backend 개발 환경 설정
cd ghost-academy-server
npm install
cp .env.example .env  # 환경 변수 설정
npm run dev  # http://localhost:3000
```

### 3. CI/CD 파이프라인

| 단계 | 목적 | 사용 도구 | 성공 조건 |
|------|------|-----------|-----------|
| Lint | 코드 스타일 검사 | ESLint, Prettier | 0 에러 |
| Test | 자동화 테스트 | Vitest, Jest | 커버리지 ≥85% |
| Build | 빌드 검증 | Vite, npm | 빌드 성공 |
| Deploy | 자동 배포 | GitHub Actions | 배포 성공 |

**GitHub Actions 워크플로우 (예시)**:
```yaml
name: CI/CD Pipeline
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm install
      - run: npm run lint
      - run: npm run test
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - run: npm install
      - run: npm run build
      - name: Deploy to S3
        run: aws s3 sync dist/ s3://ghostacademy-frontend
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

### 버전 관리 & Rollback

- **버전 정책**: Semantic Versioning (v1.0.0, v1.1.0, v2.0.0)
- **릴리스 노트**: CHANGELOG.md 자동 생성
- **Rollback 전략**:
  - **Frontend**: CloudFront 이전 버전 S3 폴더로 전환
  - **Backend**: PM2 이전 커밋으로 Git Revert

---

## 환경별 설정

### 개발 환경 (`development`)

```bash
# Frontend
VITE_API_URL=http://localhost:3000
VITE_ENABLE_DEVTOOLS=true

# Backend
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug
MONGODB_URI=mongodb://localhost:27017/ghostacademy_dev
```

### 테스트 환경 (`test`)

```bash
# Frontend
VITE_API_URL=http://localhost:3001
VITE_ENABLE_DEVTOOLS=true

# Backend
NODE_ENV=test
PORT=3001
LOG_LEVEL=info
MONGODB_URI=mongodb://localhost:27017/ghostacademy_test
```

### 프로덕션 환경 (`production`)

```bash
# Frontend
VITE_API_URL=https://api.ghostacademy.com
VITE_ENABLE_DEVTOOLS=false

# Backend
NODE_ENV=production
PORT=3000
LOG_LEVEL=warn
MONGODB_URI=mongodb+srv://prod-cluster.mongodb.net/ghostacademy
```

---

## @CODE:TECH-DEBT-001 기술 부채 관리

### 현재 기술 부채

**신규 프로젝트**로 기술 부채 없음. 초기 개발 시 다음 항목 주의:

1. **TypeScript 도입 미결정** - JavaScript로 시작 후 점진적 마이그레이션 검토
2. **E2E 테스트 부재** - MVP 이후 Playwright 도입 계획
3. **모니터링 미구축** - Sentry (에러 추적), DataDog (성능 모니터링) 향후 도입

### 개선 계획

- **단기 (1개월)**: ESLint/Prettier 설정 완료, 단위 테스트 커버리지 85% 달성
- **중기 (3개월)**: TypeScript 마이그레이션 검토, E2E 테스트 도입
- **장기 (6개월+)**: 모니터링 툴 도입, 성능 최적화 (React.memo, 코드 스플리팅)

---

## EARS 기술 요구사항 작성법

### 기술 스택에서의 EARS 활용

기술적 의사결정과 품질 게이트 설정 시 EARS 구문을 활용하여 명확한 기술 요구사항을 정의하세요:

#### Ghost Academy 기술 스택 EARS 예시

```markdown
### Ubiquitous Requirements (기본 기술 요구사항)
- 시스템은 React 18 이상을 사용해야 한다
- 시스템은 Node.js 22 LTS를 사용해야 한다
- 시스템은 HTTPS를 통한 보안 통신을 제공해야 한다

### Event-driven Requirements (이벤트 기반 기술)
- WHEN 코드가 커밋되면, 시스템은 자동으로 린트 및 테스트를 실행해야 한다
- WHEN 빌드가 실패하면, 시스템은 개발자에게 즉시 알림을 보내야 한다
- WHEN 의존성에 보안 취약점이 발견되면, 시스템은 CI 파이프라인을 차단해야 한다

### State-driven Requirements (상태 기반 기술)
- WHILE 개발 모드일 때, 시스템은 hot-reload를 제공해야 한다
- WHILE 프로덕션 모드일 때, 시스템은 최적화된 빌드를 생성해야 한다
- WHILE 테스트 실행 중일 때, 시스템은 인메모리 데이터베이스를 사용해야 한다

### Optional Features (선택적 기술)
- WHERE TypeScript가 활성화되면, 시스템은 strict 모드를 적용할 수 있다
- WHERE CI/CD가 구성되면, 시스템은 자동 배포를 수행할 수 있다
- WHERE Redis가 설치되면, 시스템은 세션 캐싱을 활성화할 수 있다

### Constraints (기술적 제약사항)
- IF 보안 취약점(high)이 발견되면, 시스템은 즉시 패치를 적용해야 한다
- 테스트 커버리지는 85% 이상을 유지해야 한다
- 빌드 시간은 30초를 초과하지 않아야 한다
- API 응답 시간은 200ms를 초과하지 않아야 한다 (95 percentile)
```

---

_이 기술 스택은 `/alfred:2-build` 실행 시 TDD 도구 선택과 품질 게이트 적용의 기준이 됩니다._
