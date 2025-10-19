---
id: ROUTE-001
version: 0.1.0
status: completed
created: 2025-10-19
updated: 2025-10-19
author: @moon
priority: high
category: feature
labels:
  - routing
  - react-router
  - frontend
depends_on:
  - NODE-001
scope:
  packages:
    - frontend/src/pages
    - frontend/src/components
  files:
    - main.tsx
    - HomePage.tsx
    - NodeListPage.tsx
    - NodeDetailPage.tsx
    - NotFoundPage.tsx
    - Header.tsx
    - LoadingSpinner.tsx
    - NodeCard.tsx
    - NodeEditor.tsx
---

# @SPEC:ROUTE-001: React Router 기반 노드 목록 및 상세 페이지

## HISTORY

### v0.1.0 (2025-10-19)
- **COMPLETED**: TDD 구현 완료 (RED → GREEN → REFACTOR)
- **AUTHOR**: @moon
- **REVIEW**: code-builder 에이전트
- **TESTS**: 38개 테스트 통과 (10개 테스트 파일)
- **COVERAGE**:
  - LoadingSpinner: 100%
  - NodeCard: 100%
  - Header: 100%
  - HomePage: 100%
  - NodeListPage: 100%
  - NodeDetailPage: 100%
  - NotFoundPage: 100%
- **TAG**:
  - @CODE:ROUTE-001:UI (8개 파일)
  - @TEST:ROUTE-001 (7개 테스트 파일)
- **IMPLEMENTATION**:
  - React Router 7.1 기반 라우팅 시스템
  - 4개 페이지 (Home, NodeList, NodeDetail, NotFound)
  - 3개 공통 컴포넌트 (LoadingSpinner, NodeCard, Header)
  - nodeApi.getAll() API 확장
- **AC**: 완료 (모든 Acceptance Criteria 충족)
- **REASON**: SPEC-ROUTE-001 모든 EARS 요구사항 구현 완료

### v0.0.1 (2025-10-19)
- **INITIAL**: React Router 7.1 기반 페이지 라우팅 명세 작성
- **AUTHOR**: @moon
- **REVIEW**: spec-builder 에이전트
- **REASON**: Backend NODE-001 SPEC이 완료되어 Frontend 라우팅 구현 필요

---

## 개요

Ghost Academy의 Frontend 페이지 라우팅 시스템을 React Router 7.1로 구현합니다. 노드 목록 조회 페이지(`/nodes`)와 노드 상세 페이지(`/nodes/:id`)를 포함하며, Backend API와 통합하여 사용자 경험을 제공합니다.

## EARS 요구사항

### Ubiquitous Requirements (기본 기능)

- 시스템은 React Router 7.1 기반 페이지 라우팅을 제공해야 한다
- 시스템은 노드 목록 조회 페이지 (`/nodes`)를 제공해야 한다
- 시스템은 노드 상세 조회/편집 페이지 (`/nodes/:id`)를 제공해야 한다
- 시스템은 홈 페이지 (`/`)를 제공해야 한다

### Event-driven Requirements (이벤트 기반)

- WHEN 사용자가 홈 페이지에 접속하면, 시스템은 프로젝트 소개 및 노드 목록 링크를 표시해야 한다
- WHEN 사용자가 `/nodes`에 접속하면, 시스템은 Backend API (`GET /api/nodes`)를 호출하여 노드 목록을 표시해야 한다
- WHEN 사용자가 노드 카드를 클릭하면, 시스템은 해당 노드의 상세 페이지로 라우팅해야 한다
- WHEN 사용자가 `/nodes/:id`에 접속하면, 시스템은 Backend API (`GET /api/nodes/:id`)를 호출하여 노드 상세 정보를 표시해야 한다
- WHEN 노드 조회가 실패하면 (404), 시스템은 "노드를 찾을 수 없습니다" 메시지를 표시해야 한다

### State-driven Requirements (상태 기반)

- WHILE 노드 목록 로딩 중일 때, 시스템은 로딩 스피너를 표시해야 한다
- WHILE 노드 상세 로딩 중일 때, 시스템은 스켈레톤 UI를 표시해야 한다
- WHILE 사용자가 노드 상세 페이지에 있을 때, 시스템은 현재 페이지를 네비게이션에 강조 표시해야 한다

### Optional Features (선택적 기능)

- WHERE 사용자가 목록 페이지에서 필터링을 요청하면, 시스템은 타입별 필터를 제공할 수 있다
- WHERE 사용자가 검색 기능을 사용하면, 시스템은 제목/콘텐츠 기반 검색을 제공할 수 있다

### Constraints (제약사항)

- IF 존재하지 않는 노드 ID로 접근하면, 시스템은 404 페이지로 리다이렉트해야 한다
- 페이지 전환 시간은 300ms를 초과하지 않아야 한다
- 노드 목록 API 응답 시간은 500ms를 초과하지 않아야 한다

---

## 기술 스택

- **React Router**: 7.1.x (최신 안정 버전)
- **HTTP Client**: fetch API 또는 axios (선택)
- **상태 관리**: React useState, useEffect
- **UI 컴포넌트**: 기본 HTML/CSS (현재 단계에서는 UI 라이브러리 미사용)

---

## 페이지 구성

### 1. 홈 페이지 (`/`)

**컴포넌트**: `HomePage.tsx`

**기능**:
- Ghost Academy 프로젝트 소개
- 노드 목록 페이지로 이동하는 링크

**UI 요소**:
- 프로젝트 타이틀 및 설명
- "노드 목록 보기" 버튼 (Link to `/nodes`)

---

### 2. 노드 목록 페이지 (`/nodes`)

**컴포넌트**: `NodeListPage.tsx`

**기능**:
- Backend API `GET /api/nodes` 호출
- 노드 목록을 카드 형태로 표시
- 각 노드 카드 클릭 시 `/nodes/:id`로 라우팅

**UI 요소**:
- 노드 카드 그리드 (NodeCard 컴포넌트 사용)
- 로딩 스피너 (LoadingSpinner 컴포넌트)
- 에러 메시지 (API 실패 시)

**API 연동**:
```typescript
// GET /api/nodes
// Response: { nodes: Node[] }
```

---

### 3. 노드 상세 페이지 (`/nodes/:id`)

**컴포넌트**: `NodeDetailPage.tsx`

**기능**:
- Backend API `GET /api/nodes/:id` 호출
- 노드 상세 정보 표시
- NodeEditor 컴포넌트를 통한 편집 기능 (향후 확장)

**UI 요소**:
- 노드 제목, 타입, 콘텐츠
- NodeEditor 컴포넌트
- 뒤로가기 버튼 (Link to `/nodes`)
- 스켈레톤 UI (로딩 중)
- 404 메시지 (노드 없을 때)

**API 연동**:
```typescript
// GET /api/nodes/:id
// Response: { node: Node }
```

---

### 4. 404 페이지

**컴포넌트**: `NotFoundPage.tsx`

**기능**:
- 존재하지 않는 경로 접근 시 표시
- 홈으로 돌아가기 버튼

**UI 요소**:
- "페이지를 찾을 수 없습니다" 메시지
- 홈 링크 (Link to `/`)

---

## 컴포넌트 구조

### 레이아웃 컴포넌트

#### Header.tsx
```typescript
export function Header() {
  return (
    <header>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/nodes">Nodes</Link>
      </nav>
    </header>
  );
}
```

---

### 공통 컴포넌트

#### LoadingSpinner.tsx
```typescript
export function LoadingSpinner() {
  return <div className="spinner">Loading...</div>;
}
```

#### NodeCard.tsx
```typescript
interface NodeCardProps {
  node: Node;
}

export function NodeCard({ node }: NodeCardProps) {
  return (
    <Link to={`/nodes/${node._id}`} className="node-card">
      <h3>{node.title}</h3>
      <p>Type: {node.type}</p>
      <p>Created: {new Date(node.createdAt).toLocaleDateString()}</p>
    </Link>
  );
}
```

---

## 라우팅 설정

### main.tsx (수정)
```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { NodeListPage } from './pages/NodeListPage';
import { NodeDetailPage } from './pages/NodeDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Header } from './components/Header';

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/nodes" element={<NodeListPage />} />
        <Route path="/nodes/:id" element={<NodeDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## API 타입 정의

```typescript
// frontend/src/types/node.ts (재사용)
export interface Node {
  _id: string;
  title: string;
  type: 'concept' | 'exercise' | 'quiz' | 'project';
  content: string;
  prerequisites: string[];
  createdAt: string;
  updatedAt: string;
}
```

---

## 구현 범위

### Frontend (9개 파일)

1. **Pages**:
   - `frontend/src/pages/HomePage.tsx` (신규)
   - `frontend/src/pages/NodeListPage.tsx` (신규)
   - `frontend/src/pages/NodeDetailPage.tsx` (신규)
   - `frontend/src/pages/NotFoundPage.tsx` (신규)

2. **Components**:
   - `frontend/src/components/Header.tsx` (신규)
   - `frontend/src/components/LoadingSpinner.tsx` (신규)
   - `frontend/src/components/NodeCard.tsx` (신규)
   - `frontend/src/components/NodeEditor.tsx` (기존, NODE-001에서 생성됨)

3. **Main**:
   - `frontend/src/main.tsx` (수정: React Router 설정)

### Backend

- **변경 없음** (NODE-001에서 이미 완료)

---

## 테스트 계획

### 단위 테스트 (`@TEST:ROUTE-001`)

1. **HomePage 렌더링 테스트**
   - 타이틀 및 설명 표시 확인
   - 노드 목록 링크 동작 확인

2. **NodeListPage API 호출 테스트**
   - `GET /api/nodes` 호출 확인
   - 노드 카드 렌더링 확인
   - 로딩 상태 확인

3. **NodeDetailPage API 호출 테스트**
   - `GET /api/nodes/:id` 호출 확인
   - 노드 상세 정보 렌더링 확인
   - 404 에러 처리 확인

4. **NotFoundPage 렌더링 테스트**
   - 404 메시지 표시 확인
   - 홈 링크 동작 확인

5. **라우팅 테스트**
   - 각 경로로 이동 시 올바른 컴포넌트 렌더링 확인
   - 잘못된 경로 접근 시 NotFoundPage 표시 확인

---

## 성능 요구사항

- 페이지 전환 시간: < 300ms
- 노드 목록 API 응답: < 500ms
- 노드 상세 API 응답: < 300ms
- 초기 페이지 로드: < 1.5s

---

## 보안 요구사항

- XSS 방지: 모든 사용자 입력 이스케이프 (React 기본 제공)
- API 에러 처리: 민감한 정보 노출 방지

---

## 다음 단계

1. `/alfred:2-build ROUTE-001`: TDD 구현
2. `/alfred:3-sync`: 문서 동기화 및 PR Ready
3. **향후 SPEC 후보**:
   - `SPEC-SEARCH-001`: 노드 검색 기능
   - `SPEC-FILTER-001`: 타입별 필터링 기능
   - `SPEC-AUTH-001`: 사용자 인증 및 권한 관리
