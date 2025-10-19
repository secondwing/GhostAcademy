# @SPEC:ROUTE-001 수락 기준 (Acceptance Criteria)

> **Given-When-Then 형식의 상세 시나리오**

---

## 📋 수락 기준 개요

총 **9개의 핵심 수락 기준**을 정의합니다.

---

## AC-001: 홈 페이지 렌더링 및 노드 목록 링크 동작

### Given
- 사용자가 브라우저를 열고 애플리케이션에 접속한 상태

### When
- 사용자가 `/` 경로로 이동하면

### Then
- 홈 페이지가 렌더링되어야 한다
- "Ghost Academy" 타이틀이 표시되어야 한다
- 프로젝트 소개 텍스트가 표시되어야 한다
- "노드 목록 보기" 링크가 표시되어야 한다
- 링크 클릭 시 `/nodes` 경로로 이동해야 한다

### 검증 방법
```typescript
// frontend/src/pages/__tests__/HomePage.test.tsx
test('renders homepage with title and link', () => {
  render(<HomePage />);
  expect(screen.getByText(/Ghost Academy/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /노드 목록 보기/i })).toHaveAttribute('href', '/nodes');
});
```

---

## AC-002: 노드 목록 페이지 렌더링 및 Backend API 호출

### Given
- Backend API (`GET /api/nodes`)가 정상 동작하는 상태
- 테스트용 노드 데이터 3개가 DB에 존재하는 상태

### When
- 사용자가 `/nodes` 경로로 이동하면

### Then
- NodeListPage 컴포넌트가 렌더링되어야 한다
- Backend API `GET /api/nodes`가 호출되어야 한다
- API 응답에 포함된 노드 목록이 화면에 표시되어야 한다
- 각 노드는 NodeCard 컴포넌트로 렌더링되어야 한다

### 검증 방법
```typescript
// frontend/src/pages/__tests__/NodeListPage.test.tsx
test('fetches and displays node list', async () => {
  const mockNodes = [
    { _id: '1', title: 'Node 1', type: 'concept', createdAt: '2025-10-19' },
    { _id: '2', title: 'Node 2', type: 'exercise', createdAt: '2025-10-19' },
  ];

  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ nodes: mockNodes }),
  } as Response);

  render(<NodeListPage />);

  await waitFor(() => {
    expect(screen.getByText('Node 1')).toBeInTheDocument();
    expect(screen.getByText('Node 2')).toBeInTheDocument();
  });
});
```

---

## AC-003: 노드 목록이 카드 형태로 표시 (제목, 타입, 생성일)

### Given
- 노드 목록 페이지가 렌더링된 상태
- API 응답으로 노드 데이터를 받은 상태

### When
- 노드 목록이 화면에 표시되면

### Then
- 각 노드는 NodeCard 컴포넌트로 렌더링되어야 한다
- 각 카드는 다음 정보를 포함해야 한다:
  - 노드 제목 (title)
  - 노드 타입 (type: concept, exercise, quiz, project)
  - 생성일 (createdAt, 날짜 형식: YYYY-MM-DD)
- 카드는 클릭 가능한 링크여야 한다 (`<Link>`)

### 검증 방법
```typescript
// frontend/src/components/__tests__/NodeCard.test.tsx
test('displays node information', () => {
  const mockNode = {
    _id: '123',
    title: 'Test Node',
    type: 'concept',
    createdAt: '2025-10-19T10:00:00Z',
  };

  render(<NodeCard node={mockNode} />);

  expect(screen.getByText('Test Node')).toBeInTheDocument();
  expect(screen.getByText(/Type: concept/i)).toBeInTheDocument();
  expect(screen.getByText(/Created: 2025-10-19/i)).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/nodes/123');
});
```

---

## AC-004: 노드 카드 클릭 시 `/nodes/:id`로 라우팅

### Given
- 노드 목록 페이지에 노드 카드들이 표시된 상태

### When
- 사용자가 특정 노드 카드를 클릭하면

### Then
- React Router가 `/nodes/:id` 경로로 이동해야 한다
- NodeDetailPage 컴포넌트가 렌더링되어야 한다
- URL 파라미터 `:id`가 클릭한 노드의 ID와 일치해야 한다

### 검증 방법
```typescript
// frontend/src/__tests__/App.test.tsx
test('navigates to node detail page on card click', async () => {
  const mockNodes = [
    { _id: '123', title: 'Test Node', type: 'concept', createdAt: '2025-10-19' },
  ];

  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ nodes: mockNodes }),
  } as Response);

  render(<App />);

  const link = await screen.findByText('Test Node');
  fireEvent.click(link);

  expect(window.location.pathname).toBe('/nodes/123');
});
```

---

## AC-005: 노드 상세 페이지에서 NodeEditor 컴포넌트 정상 렌더링

### Given
- 사용자가 `/nodes/123` 경로로 이동한 상태
- Backend API (`GET /api/nodes/123`)가 정상 동작하는 상태

### When
- NodeDetailPage 컴포넌트가 렌더링되면

### Then
- Backend API `GET /api/nodes/:id`가 호출되어야 한다
- API 응답에 포함된 노드 데이터가 NodeEditor에 전달되어야 한다
- NodeEditor 컴포넌트가 정상 렌더링되어야 한다
- 노드 제목, 타입, 콘텐츠가 표시되어야 한다
- "뒤로가기" 버튼이 표시되어야 한다

### 검증 방법
```typescript
// frontend/src/pages/__tests__/NodeDetailPage.test.tsx
test('fetches and displays node detail', async () => {
  const mockNode = {
    _id: '123',
    title: 'Test Node',
    type: 'concept',
    content: 'Test content',
    createdAt: '2025-10-19',
  };

  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ node: mockNode }),
  } as Response);

  render(<NodeDetailPage />);

  await waitFor(() => {
    expect(screen.getByText('Test Node')).toBeInTheDocument();
    expect(screen.getByText(/Test content/i)).toBeInTheDocument();
  });

  expect(screen.getByRole('link', { name: /뒤로가기/i })).toHaveAttribute('href', '/nodes');
});
```

---

## AC-006: 존재하지 않는 노드 ID 접근 시 404 페이지 표시

### Given
- 사용자가 존재하지 않는 노드 ID (`/nodes/999`)로 접근한 상태
- Backend API가 404 에러를 반환하는 상태

### When
- NodeDetailPage 컴포넌트가 API를 호출하고 404 응답을 받으면

### Then
- "노드를 찾을 수 없습니다" 메시지가 표시되어야 한다
- "노드 목록으로 돌아가기" 링크가 표시되어야 한다
- NodeEditor 컴포넌트는 렌더링되지 않아야 한다

### 검증 방법
```typescript
// frontend/src/pages/__tests__/NodeDetailPage.test.tsx
test('displays 404 message for non-existent node', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: false,
    status: 404,
  } as Response);

  render(<NodeDetailPage />);

  await waitFor(() => {
    expect(screen.getByText(/노드를 찾을 수 없습니다/i)).toBeInTheDocument();
  });

  expect(screen.getByRole('link', { name: /노드 목록으로 돌아가기/i })).toHaveAttribute('href', '/nodes');
});
```

---

## AC-007: 로딩 상태 UI (스피너, 스켈레톤) 정상 동작

### Given
- 사용자가 노드 목록 또는 노드 상세 페이지로 이동한 상태
- API 호출이 진행 중인 상태

### When
- API 응답을 기다리는 동안

### Then
- **노드 목록 페이지**: LoadingSpinner 컴포넌트가 표시되어야 한다
- **노드 상세 페이지**: 스켈레톤 UI가 표시되어야 한다
- API 응답 완료 후: 로딩 UI가 사라지고 실제 콘텐츠가 표시되어야 한다

### 검증 방법
```typescript
// frontend/src/pages/__tests__/NodeListPage.test.tsx
test('displays loading spinner while fetching', () => {
  jest.spyOn(global, 'fetch').mockImplementation(() => new Promise(() => {})); // Never resolves

  render(<NodeListPage />);

  expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
});

test('hides loading spinner after fetch', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ nodes: [] }),
  } as Response);

  render(<NodeListPage />);

  await waitFor(() => {
    expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument();
  });
});
```

---

## AC-008: 네비게이션 헤더에서 현재 페이지 강조 표시

### Given
- 사용자가 애플리케이션의 특정 페이지에 있는 상태 (예: `/nodes`)

### When
- Header 컴포넌트가 렌더링되면

### Then
- 현재 페이지에 해당하는 네비게이션 링크에 "active" 클래스가 추가되어야 한다
- 다른 페이지 링크에는 "active" 클래스가 없어야 한다
- CSS를 통해 active 링크가 시각적으로 구분되어야 한다 (예: 굵은 글씨, 다른 색상)

### 검증 방법
```typescript
// frontend/src/components/__tests__/Header.test.tsx
test('highlights current page in navigation', () => {
  // Mock useLocation to return /nodes
  jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useLocation: () => ({ pathname: '/nodes' }),
  }));

  render(<Header />);

  const nodesLink = screen.getByRole('link', { name: /Nodes/i });
  const homeLink = screen.getByRole('link', { name: /Home/i });

  expect(nodesLink).toHaveClass('active');
  expect(homeLink).not.toHaveClass('active');
});
```

---

## AC-009: React Router 7.1 기본 기능 (Link, useNavigate, useParams) 동작

### Given
- React Router 7.1이 설치 및 설정된 상태

### When
- 각 React Router 기능을 사용하면

### Then
- **Link**: 클릭 시 페이지 새로고침 없이 라우팅되어야 한다
- **useNavigate**: 프로그래밍 방식 라우팅이 정상 동작해야 한다
- **useParams**: URL 파라미터를 올바르게 추출해야 한다

### 검증 방법
```typescript
// frontend/src/__tests__/ReactRouter.test.tsx
test('Link navigates without page reload', () => {
  render(<App />);

  const link = screen.getByRole('link', { name: /Nodes/i });
  fireEvent.click(link);

  // Page did not reload (no full HTTP request)
  expect(window.location.pathname).toBe('/nodes');
});

test('useNavigate programmatically navigates', () => {
  const TestComponent = () => {
    const navigate = useNavigate();
    return <button onClick={() => navigate('/nodes')}>Go to Nodes</button>;
  };

  render(<TestComponent />);

  fireEvent.click(screen.getByText('Go to Nodes'));
  expect(window.location.pathname).toBe('/nodes');
});

test('useParams extracts URL parameters', () => {
  const TestComponent = () => {
    const { id } = useParams();
    return <div>Node ID: {id}</div>;
  };

  render(
    <MemoryRouter initialEntries={['/nodes/123']}>
      <Routes>
        <Route path="/nodes/:id" element={<TestComponent />} />
      </Routes>
    </MemoryRouter>
  );

  expect(screen.getByText('Node ID: 123')).toBeInTheDocument();
});
```

---

## 🚦 품질 게이트 기준 (Quality Gates)

### 테스트 커버리지
- **목표**: ≥ 85%
- **측정**: `npm run test:coverage`
- **통과 조건**: 모든 파일 커버리지 85% 이상

### 린트 검사
- **도구**: ESLint 또는 Biome
- **통과 조건**: 에러 0개, 경고 ≤ 5개

### 타입 검사
- **도구**: TypeScript
- **통과 조건**: 컴파일 에러 0개

### 성능 요구사항
- 페이지 전환 시간: < 300ms
- 노드 목록 API 응답: < 500ms
- 노드 상세 API 응답: < 300ms

---

## 🧪 통합 테스트 시나리오

### 시나리오 1: 홈 → 노드 목록 → 노드 상세 전체 플로우

```typescript
test('full navigation flow', async () => {
  // 1. 홈 페이지 렌더링
  render(<App />);
  expect(screen.getByText(/Ghost Academy/i)).toBeInTheDocument();

  // 2. 노드 목록 페이지로 이동
  const link = screen.getByRole('link', { name: /노드 목록 보기/i });
  fireEvent.click(link);

  // 3. 노드 목록 로딩 및 표시
  await waitFor(() => {
    expect(screen.getByText('Test Node 1')).toBeInTheDocument();
  });

  // 4. 노드 상세 페이지로 이동
  fireEvent.click(screen.getByText('Test Node 1'));

  // 5. 노드 상세 표시
  await waitFor(() => {
    expect(screen.getByText(/Test content/i)).toBeInTheDocument();
  });

  // 6. 뒤로가기
  fireEvent.click(screen.getByRole('link', { name: /뒤로가기/i }));

  // 7. 노드 목록으로 복귀
  expect(window.location.pathname).toBe('/nodes');
});
```

---

## ✅ 완료 조건 체크리스트

### 기능 완료
- [ ] AC-001: 홈 페이지 렌더링
- [ ] AC-002: 노드 목록 API 호출
- [ ] AC-003: 노드 카드 표시
- [ ] AC-004: 노드 카드 클릭 라우팅
- [ ] AC-005: 노드 상세 페이지
- [ ] AC-006: 404 에러 처리
- [ ] AC-007: 로딩 상태 UI
- [ ] AC-008: 네비게이션 강조
- [ ] AC-009: React Router 기능

### 품질 완료
- [ ] 테스트 커버리지 ≥ 85%
- [ ] 린트 에러 0개
- [ ] TypeScript 컴파일 에러 0개
- [ ] 성능 요구사항 충족

### 문서 완료
- [ ] @TAG 주석 추가 (모든 파일)
- [ ] SPEC 문서 업데이트 (필요 시)
- [ ] Living Document 동기화 (향후 `/alfred:3-sync`)

---

**다음 단계**: `/alfred:2-build ROUTE-001` 실행하여 TDD 구현 시작
