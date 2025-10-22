# SPEC-GRAPH-001 수락 기준

> **지식 그래프 시각화 - 품질 게이트 및 테스트 시나리오**

---

## 📋 Definition of Done (완료 조건)

### 필수 조건
- [ ] 모든 Given-When-Then 시나리오 통과
- [ ] 테스트 커버리지 ≥ 85%
- [ ] ESLint 에러 0개
- [ ] Lighthouse Performance 점수 ≥ 90
- [ ] 브라우저 호환성 테스트 통과 (Chrome, Firefox, Safari)
- [ ] 코드 리뷰 승인 (최소 1명)
- [ ] SPEC 문서 동기화 (`/alfred:3-sync` 실행)

### 성능 조건
- [ ] 초기 로딩 시간 < 2초 (100개 노드)
- [ ] 60fps 유지 (드래그/줌 중)
- [ ] 메모리 사용량 < 500MB
- [ ] API 응답 시간 < 500ms

### 접근성 조건
- [ ] WCAG 2.1 AA 준수
- [ ] 키보드 네비게이션 지원
- [ ] 스크린 리더 호환
- [ ] 대비율 4.5:1 이상

---

## 🧪 Given-When-Then 시나리오

### 시나리오 1: 기본 그래프 로딩
**우선순위**: Critical

#### Given
- 데이터베이스에 노드 10개가 존재함
- 노드 간 prerequisite 관계가 정의됨
- 사용자가 로그인한 상태 (Phase 2 이후 적용)

#### When
- 사용자가 `/nodes/graph` 페이지에 접속함

#### Then
- 2초 이내에 그래프가 화면에 렌더링됨
- 노드 10개가 원형으로 표시됨
- 엣지(화살표)가 prerequisite 관계를 나타냄
- 로딩 스피너가 표시되었다가 사라짐

#### 검증 방법
```typescript
test('should load graph within 2 seconds', async () => {
  const startTime = Date.now();
  render(<GraphPage />);

  await waitFor(() => {
    expect(screen.getByTestId('graph-svg')).toBeInTheDocument();
  });

  const loadTime = Date.now() - startTime;
  expect(loadTime).toBeLessThan(2000);
});
```

---

### 시나리오 2: 노드 클릭 내비게이션
**우선순위**: Critical

#### Given
- 그래프가 화면에 렌더링된 상태
- 노드 "n1"이 화면에 표시됨

#### When
- 사용자가 노드 "n1"을 클릭함

#### Then
- React Router가 `/nodes/n1` 경로로 이동함
- 노드 상세 페이지가 표시됨
- 뒤로가기 버튼으로 그래프 페이지로 복귀 가능

#### 검증 방법
```typescript
test('should navigate to node detail on click', async () => {
  const mockNavigate = jest.fn();
  jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate,
  }));

  render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);

  const node = screen.getByTestId('node-n1');
  fireEvent.click(node);

  expect(mockNavigate).toHaveBeenCalledWith('/nodes/n1');
});
```

---

### 시나리오 3: 노드 마우스 오버 툴팁
**우선순위**: High

#### Given
- 그래프가 화면에 렌더링된 상태
- 노드 "n1"의 제목이 "React 기초"임

#### When
- 사용자가 노드 "n1"에 마우스를 올림

#### Then
- 툴팁이 표시됨
- 툴팁 내용: "React 기초" (노드 제목)
- 툴팁 위치: 노드 위쪽 10px
- 마우스를 떼면 툴팁이 사라짐

#### 검증 방법
```typescript
test('should show tooltip on hover', async () => {
  render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);

  const node = screen.getByTestId('node-n1');
  fireEvent.mouseEnter(node);

  await waitFor(() => {
    expect(screen.getByText('React 기초')).toBeInTheDocument();
  });

  fireEvent.mouseLeave(node);

  await waitFor(() => {
    expect(screen.queryByText('React 기초')).not.toBeInTheDocument();
  });
});
```

---

### 시나리오 4: 줌 인/아웃 (마우스 휠)
**우선순위**: High

#### Given
- 그래프가 화면에 렌더링된 상태
- 줌 레벨이 100% (scale 1.0)

#### When
- 사용자가 마우스 휠을 위로 스크롤함

#### Then
- 그래프가 120% 확대됨 (scale 1.2)
- 노드와 엣지가 비례하여 확대됨
- 확대 중심은 마우스 커서 위치

#### 검증 방법
```typescript
test('should zoom in on wheel scroll', () => {
  const { container } = render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
  const svg = container.querySelector('svg');

  fireEvent.wheel(svg, { deltaY: -100 }); // 휠 위로

  const transform = svg.querySelector('g').getAttribute('transform');
  expect(transform).toContain('scale(1.2)');
});
```

---

### 시나리오 5: 줌 인/아웃 (버튼)
**우선순위**: Medium

#### Given
- 그래프가 화면에 렌더링된 상태
- 줌 레벨이 100% (scale 1.0)

#### When
- 사용자가 "Zoom In" 버튼을 클릭함

#### Then
- 그래프가 110% 확대됨 (scale 1.1)
- 확대 중심은 그래프 중앙
- "Zoom Out" 버튼을 클릭하면 다시 100%로 복귀

#### 검증 방법
```typescript
test('should zoom in on button click', () => {
  render(<GraphPage />);

  const zoomInBtn = screen.getByTestId('zoom-in');
  fireEvent.click(zoomInBtn);

  const svg = screen.getByTestId('graph-svg');
  const transform = svg.querySelector('g').getAttribute('transform');
  expect(transform).toContain('scale(1.1)');
});
```

---

### 시나리오 6: 그래프 전체 드래그
**우선순위**: High

#### Given
- 그래프가 화면에 렌더링된 상태
- 그래프 초기 위치가 (0, 0)

#### When
- 사용자가 빈 공간을 드래그하여 오른쪽으로 100px 이동함

#### Then
- 그래프 전체가 오른쪽으로 100px 이동함
- 모든 노드와 엣지가 함께 이동함
- 드래그 중 커서가 `grab` 아이콘으로 변경됨

#### 검증 방법
```typescript
test('should pan graph on drag', () => {
  const { container } = render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
  const svg = container.querySelector('svg');

  fireEvent.mouseDown(svg, { clientX: 0, clientY: 0 });
  fireEvent.mouseMove(svg, { clientX: 100, clientY: 0 });
  fireEvent.mouseUp(svg);

  const transform = svg.querySelector('g').getAttribute('transform');
  expect(transform).toContain('translate(100, 0)');
});
```

---

### 시나리오 7: 개별 노드 드래그
**우선순위**: Medium

#### Given
- 그래프가 화면에 렌더링된 상태
- 노드 "n1"의 초기 위치가 (100, 100)

#### When
- 사용자가 노드 "n1"을 드래그하여 (200, 200)으로 이동함

#### Then
- 노드 "n1"의 위치가 (200, 200)으로 변경됨
- 연결된 엣지가 함께 이동함
- 다른 노드는 영향받지 않음 (Force Simulation은 재계산)

#### 검증 방법
```typescript
test('should drag individual node', () => {
  const { getByTestId } = render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
  const node = getByTestId('node-n1');

  fireEvent.mouseDown(node, { clientX: 100, clientY: 100 });
  fireEvent.mouseMove(node, { clientX: 200, clientY: 200 });
  fireEvent.mouseUp(node);

  const cx = node.getAttribute('cx');
  const cy = node.getAttribute('cy');
  expect(parseInt(cx)).toBeCloseTo(200, 5);
  expect(parseInt(cy)).toBeCloseTo(200, 5);
});
```

---

### 시나리오 8: 노드 하이라이트 (선행/후행)
**우선순위**: Medium

#### Given
- 그래프가 화면에 렌더링된 상태
- 노드 "n2"의 선행 노드가 "n1"
- 노드 "n2"의 후행 노드가 "n3"

#### When
- 사용자가 노드 "n2"를 클릭함

#### Then
- 노드 "n1", "n2", "n3"의 opacity가 100%
- 다른 노드들의 opacity가 50%
- 엣지 (n1→n2), (n2→n3)의 색상이 파란색으로 변경
- 다른 엣지는 회색 유지

#### 검증 방법
```typescript
test('should highlight related nodes on click', () => {
  render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);

  const node2 = screen.getByTestId('node-n2');
  fireEvent.click(node2);

  // 관련 노드 opacity 확인
  expect(screen.getByTestId('node-n1')).toHaveStyle('opacity: 1');
  expect(screen.getByTestId('node-n2')).toHaveStyle('opacity: 1');
  expect(screen.getByTestId('node-n3')).toHaveStyle('opacity: 1');
  expect(screen.getByTestId('node-n4')).toHaveStyle('opacity: 0.5');

  // 관련 엣지 색상 확인
  const edge12 = screen.getByTestId('edge-n1-n2');
  expect(edge12).toHaveStyle('stroke: #1E40AF');
});
```

---

### 시나리오 9: 에러 처리 (API 실패)
**우선순위**: High

#### Given
- Backend API가 500 에러를 반환함

#### When
- 사용자가 `/nodes/graph` 페이지에 접속함

#### Then
- 에러 메시지가 표시됨: "그래프를 불러오는 중 문제가 발생했습니다."
- "재시도" 버튼이 표시됨
- 재시도 버튼 클릭 시 API를 다시 호출함

#### 검증 방법
```typescript
test('should show error message on API failure', async () => {
  jest.spyOn(graphApi, 'fetchGraphData').mockRejectedValue(new Error('500'));

  render(<GraphPage />);

  await waitFor(() => {
    expect(screen.getByText('그래프를 불러오는 중 문제가 발생했습니다.')).toBeInTheDocument();
    expect(screen.getByText('재시도')).toBeInTheDocument();
  });

  const retryBtn = screen.getByText('재시도');
  fireEvent.click(retryBtn);

  expect(graphApi.fetchGraphData).toHaveBeenCalledTimes(2);
});
```

---

### 시나리오 10: 에러 처리 (빈 데이터)
**우선순위**: Medium

#### Given
- 데이터베이스에 노드가 0개 존재함

#### When
- 사용자가 `/nodes/graph` 페이지에 접속함

#### Then
- 안내 메시지가 표시됨: "아직 생성된 노드가 없습니다. 첫 노드를 만들어보세요!"
- "노드 생성하기" 버튼이 표시됨
- 버튼 클릭 시 `/nodes/new` 페이지로 이동

#### 검증 방법
```typescript
test('should show empty state message', async () => {
  jest.spyOn(graphApi, 'fetchGraphData').mockResolvedValue({ nodes: [], edges: [] });

  render(<GraphPage />);

  await waitFor(() => {
    expect(screen.getByText('아직 생성된 노드가 없습니다. 첫 노드를 만들어보세요!')).toBeInTheDocument();
  });

  const createBtn = screen.getByText('노드 생성하기');
  fireEvent.click(createBtn);

  expect(mockNavigate).toHaveBeenCalledWith('/nodes/new');
});
```

---

### 시나리오 11: 성능 (100개 노드)
**우선순위**: High

#### Given
- 데이터베이스에 노드 100개가 존재함
- 각 노드가 평균 2개의 prerequisite를 가짐

#### When
- 사용자가 `/nodes/graph` 페이지에 접속함

#### Then
- 2초 이내에 그래프가 렌더링됨
- 드래그 중 60fps 유지
- 메모리 사용량 < 500MB

#### 검증 방법
```typescript
test('should render 100 nodes within 2 seconds', async () => {
  const largeNodes = Array.from({ length: 100 }, (_, i) => ({
    _id: `n${i}`,
    title: `Node ${i}`,
    type: 'concept',
    prerequisite: [`n${Math.max(0, i - 1)}`],
  }));

  const startTime = performance.now();
  render(<GraphVisualization nodes={largeNodes} edges={[]} />);

  await waitFor(() => {
    expect(screen.getByTestId('graph-svg')).toBeInTheDocument();
  });

  const renderTime = performance.now() - startTime;
  expect(renderTime).toBeLessThan(2000);
});
```

---

### 시나리오 12: 접근성 (키보드 네비게이션)
**우선순위**: Medium

#### Given
- 그래프가 화면에 렌더링된 상태

#### When
- 사용자가 Tab 키를 누름

#### Then
- 첫 번째 노드에 포커스가 이동함
- 포커스 인디케이터(점선 테두리)가 표시됨
- Enter 키를 누르면 노드 상세 페이지로 이동

#### 검증 방법
```typescript
test('should support keyboard navigation', () => {
  render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);

  const node1 = screen.getByTestId('node-n1');
  node1.focus();

  expect(document.activeElement).toBe(node1);
  expect(node1).toHaveStyle('outline: 2px dashed #3B82F6');

  fireEvent.keyDown(node1, { key: 'Enter' });
  expect(mockNavigate).toHaveBeenCalledWith('/nodes/n1');
});
```

---

## 🎯 품질 게이트

### 자동화 테스트
| 카테고리 | 도구 | 통과 기준 |
|---------|------|-----------|
| **단위 테스트** | Vitest | 커버리지 ≥ 85% |
| **통합 테스트** | Testing Library | 12개 시나리오 모두 통과 |
| **E2E 테스트** | Playwright | 핵심 시나리오 5개 통과 |
| **린트** | ESLint | 에러 0개 |
| **타입 체크** | TypeScript (선택) | 에러 0개 |

### 성능 게이트
| 지표 | 측정 도구 | 통과 기준 |
|------|----------|-----------|
| **초기 로딩** | Lighthouse | < 2초 |
| **FPS** | Chrome DevTools | ≥ 60fps |
| **메모리** | Chrome DevTools | < 500MB |
| **Performance 점수** | Lighthouse | ≥ 90 |

### 접근성 게이트
| 항목 | 도구 | 통과 기준 |
|------|------|-----------|
| **WCAG 2.1 AA** | axe-core | 위반 0개 |
| **대비율** | Contrast Checker | ≥ 4.5:1 |
| **키보드 네비게이션** | 수동 테스트 | 모든 기능 접근 가능 |
| **스크린 리더** | NVDA/JAWS | aria-label 정확도 100% |

---

## 🔍 수동 테스트 체크리스트

### 브라우저 호환성
- [ ] Chrome 90+ (Windows/macOS)
- [ ] Firefox 88+ (Windows/macOS)
- [ ] Safari 14+ (macOS)
- [ ] Edge 90+ (Windows)

### 모바일 호환성 (선택사항)
- [ ] iOS Safari (iPad)
- [ ] Chrome (Android Tablet)

### 시각적 검증
- [ ] 노드 색상이 타입별로 다름 (concept: 파란색, practice: 초록색, project: 주황색)
- [ ] 엣지 화살표가 명확히 보임
- [ ] 툴팁 위치가 노드를 가리지 않음
- [ ] 로딩 스피너가 중앙에 표시됨

### 인터랙션 검증
- [ ] 줌 인/아웃이 부드러움
- [ ] 드래그가 실시간으로 반응함
- [ ] 노드 클릭 시 페이지 전환이 즉시 발생
- [ ] 뒤로가기 버튼으로 그래프 페이지 복귀 가능

---

## 📊 성능 벤치마크

### 테스트 환경
- **CPU**: Intel i7-10700K (8 cores)
- **RAM**: 16GB
- **브라우저**: Chrome 120
- **네트워크**: LAN (지연 시간 < 10ms)

### 예상 성능 지표

| 노드 개수 | 초기 로딩 (ms) | Force Simulation 수렴 (ms) | 드래그 FPS | 메모리 (MB) |
|----------|---------------|--------------------------|-----------|------------|
| 10       | 200           | 500                      | 60        | 50         |
| 50       | 500           | 1500                     | 60        | 150        |
| 100      | 1000          | 3000                     | 60        | 300        |
| 200      | 2000          | 5000                     | 50        | 600        |
| 500      | 4000          | 10000+                   | 30        | 1500+      |

**권장 노드 개수**: 100개 이하 (최적 성능)

---

## ✅ 최종 확인 사항

### 코드 품질
- [ ] 모든 함수 ≤ 50 LOC
- [ ] 모든 파일 ≤ 300 LOC
- [ ] 복잡도 ≤ 15
- [ ] 주석 포함 (TAG, 복잡한 로직 설명)

### 문서 동기화
- [ ] `spec.md` 최신 버전 반영
- [ ] `plan.md` 구현 계획 업데이트
- [ ] `acceptance.md` 테스트 시나리오 추가
- [ ] TAG 체인 무결성 검증 (`/alfred:3-sync`)

### Git 이력
- [ ] TDD 커밋 이력 명확 (🔴 RED → 🟢 GREEN → ♻️ REFACTOR)
- [ ] 커밋 메시지 한국어 (locale: ko)
- [ ] PR에 스크린샷 첨부 (그래프 렌더링 결과)

---

_이 수락 기준은 `/alfred:2-build GRAPH-001` 완료 후 검증의 기준이 됩니다._
