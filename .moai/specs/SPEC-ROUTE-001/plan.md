# @SPEC:ROUTE-001 구현 계획

> **우선순위 기반 마일스톤** (시간 예측 금지)

---

## 📋 구현 전략

### 우선순위 체계

- **1차 목표 (High)**: 핵심 라우팅 및 페이지 렌더링 (MVP 기능)
- **2차 목표 (Medium)**: 로딩 상태, 에러 처리
- **3차 목표 (Low)**: UI 개선, 선택적 기능

---

## 🎯 1차 목표: 핵심 라우팅 및 페이지 렌더링

### 의존성

- ✅ **NODE-001 완료**: Backend API (`GET /api/nodes`, `GET /api/nodes/:id`) 준비됨

### 작업 항목

#### 1.1 React Router 설정
- **우선순위**: High
- **파일**: `frontend/src/main.tsx`
- **내용**:
  - React Router 7.1 설치: `npm install react-router-dom@7.1`
  - BrowserRouter 래핑
  - Routes 및 Route 정의 (/, /nodes, /nodes/:id, *)
  - Header 컴포넌트 통합

#### 1.2 홈 페이지 구현
- **우선순위**: High
- **파일**: `frontend/src/pages/HomePage.tsx`
- **내용**:
  - 프로젝트 타이틀 및 소개
  - 노드 목록 링크 (`<Link to="/nodes">`)

#### 1.3 노드 목록 페이지 구현
- **우선순위**: High
- **파일**: `frontend/src/pages/NodeListPage.tsx`
- **내용**:
  - `GET /api/nodes` API 호출 (fetch 또는 axios)
  - 노드 배열을 NodeCard 컴포넌트로 렌더링
  - 기본 에러 처리 (API 실패 시 메시지 표시)

#### 1.4 노드 카드 컴포넌트 구현
- **우선순위**: High
- **파일**: `frontend/src/components/NodeCard.tsx`
- **내용**:
  - Node 타입 props 받기
  - 제목, 타입, 생성일 표시
  - 클릭 시 `/nodes/:id`로 라우팅 (`<Link to={`/nodes/${node._id}`}>`)

#### 1.5 노드 상세 페이지 구현
- **우선순위**: High
- **파일**: `frontend/src/pages/NodeDetailPage.tsx`
- **내용**:
  - `useParams`로 노드 ID 추출
  - `GET /api/nodes/:id` API 호출
  - NodeEditor 컴포넌트로 노드 표시 (읽기 전용)
  - 뒤로가기 버튼 (`<Link to="/nodes">`)

#### 1.6 404 페이지 구현
- **우선순위**: High
- **파일**: `frontend/src/pages/NotFoundPage.tsx`
- **내용**:
  - "페이지를 찾을 수 없습니다" 메시지
  - 홈 링크 (`<Link to="/">`)

---

## 🎯 2차 목표: 로딩 상태 및 에러 처리

### 작업 항목

#### 2.1 로딩 스피너 컴포넌트
- **우선순위**: Medium
- **파일**: `frontend/src/components/LoadingSpinner.tsx`
- **내용**:
  - 간단한 CSS 스피너 또는 텍스트 "Loading..."
  - 노드 목록 로딩 중 표시

#### 2.2 스켈레톤 UI (노드 상세)
- **우선순위**: Medium
- **파일**: `frontend/src/pages/NodeDetailPage.tsx`
- **내용**:
  - 로딩 중 스켈레톤 UI 표시
  - 노드 데이터 로드 후 실제 콘텐츠 표시

#### 2.3 404 에러 처리 (노드 없음)
- **우선순위**: Medium
- **파일**: `frontend/src/pages/NodeDetailPage.tsx`
- **내용**:
  - API 응답 404 시 "노드를 찾을 수 없습니다" 메시지
  - 노드 목록으로 돌아가기 버튼

#### 2.4 네비게이션 현재 페이지 강조
- **우선순위**: Medium
- **파일**: `frontend/src/components/Header.tsx`
- **내용**:
  - `useLocation` 훅으로 현재 경로 확인
  - 현재 페이지 링크에 active 클래스 추가

---

## 🎯 3차 목표: UI 개선 및 선택적 기능

### 작업 항목

#### 3.1 타입별 필터링 (선택)
- **우선순위**: Low
- **파일**: `frontend/src/pages/NodeListPage.tsx`
- **내용**:
  - 타입 선택 드롭다운 (concept, exercise, quiz, project)
  - 선택된 타입에 따라 노드 목록 필터링

#### 3.2 검색 기능 (선택)
- **우선순위**: Low
- **파일**: `frontend/src/pages/NodeListPage.tsx`
- **내용**:
  - 검색창 입력
  - 제목 또는 콘텐츠 기반 클라이언트 사이드 검색

#### 3.3 페이지 전환 애니메이션
- **우선순위**: Low
- **파일**: `frontend/src/main.tsx`
- **내용**:
  - React Router 전환 애니메이션 라이브러리 (예: Framer Motion)
  - 페이지 전환 시 페이드 인/아웃 효과

---

## 🧪 TDD 구현 순서 (RED-GREEN-REFACTOR)

### RED (테스트 작성)

1. **HomePage 렌더링 테스트**
   - 파일: `frontend/src/pages/__tests__/HomePage.test.tsx`
   - 테스트: 타이틀, 노드 목록 링크 존재 확인

2. **NodeListPage API 호출 테스트**
   - 파일: `frontend/src/pages/__tests__/NodeListPage.test.tsx`
   - 테스트: API 호출, 노드 카드 렌더링, 로딩 스피너 확인

3. **NodeDetailPage API 호출 테스트**
   - 파일: `frontend/src/pages/__tests__/NodeDetailPage.test.tsx`
   - 테스트: API 호출, 노드 상세 렌더링, 404 처리 확인

4. **NotFoundPage 렌더링 테스트**
   - 파일: `frontend/src/pages/__tests__/NotFoundPage.test.tsx`
   - 테스트: 404 메시지, 홈 링크 확인

5. **라우팅 통합 테스트**
   - 파일: `frontend/src/__tests__/App.test.tsx`
   - 테스트: 각 경로 접근 시 올바른 페이지 렌더링 확인

### GREEN (최소 구현)

1. 각 컴포넌트 최소 구현 (테스트 통과)
2. API 연동 (fetch 또는 axios)
3. React Router 설정

### REFACTOR (리팩토링)

1. 공통 로직 훅으로 추출 (예: `useFetchNodes`, `useFetchNode`)
2. 타입 정의 분리 (`frontend/src/types/node.ts`)
3. 에러 처리 개선
4. CSS 스타일링 정리

---

## 🛠️ 기술적 접근 방법

### API 호출 패턴

#### 옵션 1: fetch API (기본)
```typescript
async function fetchNodes() {
  const response = await fetch('http://localhost:5001/api/nodes');
  if (!response.ok) throw new Error('Failed to fetch nodes');
  const data = await response.json();
  return data.nodes;
}
```

#### 옵션 2: axios (권장)
```typescript
import axios from 'axios';

async function fetchNodes() {
  const response = await axios.get('http://localhost:5001/api/nodes');
  return response.data.nodes;
}
```

### 상태 관리

- **useState**: 로딩 상태, 에러 상태, 노드 데이터
- **useEffect**: 컴포넌트 마운트 시 API 호출

```typescript
const [nodes, setNodes] = useState<Node[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  async function loadNodes() {
    try {
      const data = await fetchNodes();
      setNodes(data);
    } catch (err) {
      setError('Failed to load nodes');
    } finally {
      setLoading(false);
    }
  }
  loadNodes();
}, []);
```

---

## 📐 아키텍처 설계 방향

### 디렉토리 구조

```
frontend/src/
├── pages/
│   ├── HomePage.tsx
│   ├── NodeListPage.tsx
│   ├── NodeDetailPage.tsx
│   ├── NotFoundPage.tsx
│   └── __tests__/
│       ├── HomePage.test.tsx
│       ├── NodeListPage.test.tsx
│       ├── NodeDetailPage.test.tsx
│       └── NotFoundPage.test.tsx
├── components/
│   ├── Header.tsx
│   ├── LoadingSpinner.tsx
│   ├── NodeCard.tsx
│   ├── NodeEditor.tsx
│   └── __tests__/
│       ├── Header.test.tsx
│       ├── LoadingSpinner.test.tsx
│       └── NodeCard.test.tsx
├── types/
│   └── node.ts
├── hooks/ (향후 확장)
│   ├── useFetchNodes.ts
│   └── useFetchNode.ts
└── main.tsx
```

### 컴포넌트 설계 원칙

- **단일 책임**: 각 컴포넌트는 하나의 페이지 또는 UI 요소만 담당
- **Props 타이핑**: 모든 컴포넌트에 TypeScript 인터페이스 정의
- **재사용성**: LoadingSpinner, NodeCard 등 공통 컴포넌트 분리
- **테스트 가능성**: 순수 함수형 컴포넌트, 의존성 주입 (props)

---

## ⚠️ 리스크 및 대응 방안

### 1. CORS 이슈 (Frontend ↔ Backend)

**리스크**: Frontend (localhost:5173)와 Backend (localhost:5001) 간 CORS 에러

**대응 방안**:
- Backend에서 CORS 허용 설정 (NODE-001에서 이미 완료)
- Vite proxy 설정 (선택적)

```typescript
// vite.config.ts (선택)
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
});
```

### 2. 페이지 전환 성능 (300ms 제약)

**리스크**: 대량의 노드 데이터 로딩 시 성능 저하

**대응 방안**:
- 페이지네이션 또는 무한 스크롤 (향후 SPEC)
- React.lazy 및 Suspense를 통한 코드 스플리팅

### 3. 타입 정의 중복 (Frontend ↔ Backend)

**리스크**: Frontend와 Backend의 Node 타입 불일치

**대응 방안**:
- 공유 타입 정의 파일 (`shared/types/node.ts`) 생성 (향후)
- 현재는 수동 동기화

---

## 📊 완료 조건 (Definition of Done)

### 기능 완료

- [ ] 모든 페이지 (/, /nodes, /nodes/:id, 404) 정상 렌더링
- [ ] Backend API 연동 정상 동작
- [ ] 로딩 상태 및 에러 처리 구현
- [ ] 네비게이션 현재 페이지 강조 표시

### 품질 완료

- [ ] 단위 테스트 통과율 100%
- [ ] 테스트 커버리지 ≥ 85%
- [ ] ESLint/Biome 린트 에러 없음
- [ ] TypeScript 컴파일 에러 없음

### 성능 완료

- [ ] 페이지 전환 시간 < 300ms
- [ ] 노드 목록 API 응답 < 500ms
- [ ] 노드 상세 API 응답 < 300ms

### 문서 완료

- [ ] @TAG 주석 모든 파일에 추가
- [ ] acceptance.md 수락 기준 모두 충족
- [ ] SPEC 문서 업데이트 (필요 시)

---

**다음 단계**: `/alfred:2-build ROUTE-001` 실행하여 TDD 구현 시작
