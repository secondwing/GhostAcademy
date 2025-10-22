# SPEC-GRAPH-001 구현 계획

> **지식 그래프 시각화 - D3.js/React Flow 기반 인터랙티브 노드 네트워크**

---

## 🎯 구현 목표

Phase 1 핵심 기능인 **지식 그래프 시각화**를 통해 사용자가 노드 간 prerequisite 관계를 직관적으로 파악하고, AskWhy 탐색 경험을 제공한다.

### 성공 기준
- ✅ 100개 노드까지 60fps 유지
- ✅ 평균 렌더링 시간 < 2초
- ✅ 노드 클릭 시 상세 페이지 이동
- ✅ 줌/드래그 인터랙션 지원
- ✅ 테스트 커버리지 ≥ 85%

---

## 📦 기술 스택 선택

### Option 1: D3.js (권장)
**장점**:
- ✅ 유연한 커스터마이징 (노드/엣지 스타일 자유롭게 조정)
- ✅ Force-Directed Layout으로 유기적인 그래프 형태 자동 생성
- ✅ 대규모 생태계 (풍부한 예제, 플러그인)
- ✅ 성능 최적화 가능 (Canvas 렌더링 전환)

**단점**:
- ❌ 학습 곡선 높음 (D3 API 복잡도)
- ❌ 초기 구현 시간 소요 (2-3일)
- ❌ React와 통합 시 주의 필요 (DOM 직접 조작)

**적합성**: ⭐⭐⭐⭐⭐ (Ghost Academy의 유연성 요구사항에 가장 적합)

### Option 2: React Flow
**장점**:
- ✅ React 네이티브 통합 (상태 관리 쉬움)
- ✅ 빠른 초기 구현 (1-2일)
- ✅ 기본 인터랙션 내장 (줌, 드래그 자동 지원)

**단점**:
- ❌ 커스터마이징 제한 (노드/엣지 스타일 템플릿 기반)
- ❌ 대규모 그래프 성능 이슈 (500개 이상)
- ❌ Force Layout 지원 부족 (수동 배치 필요)

**적합성**: ⭐⭐⭐ (빠른 MVP에는 적합하나 장기적 확장성 제한)

### 최종 선택: **D3.js**
**이유**:
- Ghost Academy의 핵심 가치 "AskWhy"는 복잡한 지식 그래프를 유연하게 표현해야 함
- Phase 2/3에서 필터링, 경로 하이라이트 등 고급 기능 추가 시 D3.js가 유리
- 초기 구현 시간 투자 대비 장기 유지보수 이점

---

## 🗺️ 구현 단계 (마일스톤)

### 1차 목표: 기본 그래프 렌더링
**우선순위**: High

#### 작업 내용
1. **Backend API 구현**:
   - `GET /api/nodes/graph` 엔드포인트 생성
   - 노드 및 prerequisite 관계를 엣지 형태로 변환
   - 응답 형식: `{ nodes: [...], edges: [...] }`

2. **Frontend 컴포넌트 생성**:
   - `GraphVisualization.tsx`: D3 Force Simulation 렌더링
   - `GraphPage.tsx`: 페이지 레이아웃, 로딩/에러 처리
   - `graphApi.ts`: API 호출 로직

3. **D3 Force Simulation 설정**:
   - `d3-force` 라이브러리 설치
   - 노드 간 반발력, 엣지 길이, 충돌 반경 파라미터 조정
   - SVG 기반 초기 렌더링

4. **기본 인터랙션**:
   - 노드 클릭 → React Router로 `/nodes/:id` 이동
   - 마우스 오버 → 툴팁 표시 (노드 제목)

**의존성**: NODE-001 완료 (노드 CRUD API)

**검증 방법**:
- 수동 테스트: 브라우저에서 그래프 표시 확인
- 단위 테스트: API 응답 파싱 로직 테스트

---

### 2차 목표: 인터랙션 고도화
**우선순위**: Medium

#### 작업 내용
1. **줌/드래그 구현**:
   - `d3-zoom` 라이브러리 통합
   - 마우스 휠 → 줌 인/아웃
   - 빈 공간 드래그 → 그래프 전체 이동
   - Zoom In/Out 버튼 (+/- UI)

2. **노드 드래그 구현**:
   - `d3-drag` 라이브러리 통합
   - 개별 노드 드래그 시 Force Simulation 재계산
   - 드래그 중 노드 위치 고정 (pin 기능)

3. **하이라이트 기능**:
   - 노드 클릭 시 선행/후행 노드 강조 표시
   - 엣지 색상 변경 (회색 → 파란색)
   - 비활성 노드 투명도 50% 처리

**의존성**: 1차 목표 완료

**검증 방법**:
- 수동 테스트: 모든 인터랙션 동작 확인
- E2E 테스트: Playwright로 시나리오 테스트

---

### 3차 목표: 성능 최적화
**우선순위**: Medium

#### 작업 내용
1. **Canvas 렌더링 전환**:
   - 노드 개수 > 100일 때 SVG → Canvas 자동 전환
   - `d3-canvas` 라이브러리 활용
   - 메모리 사용량 모니터링

2. **Viewport Culling**:
   - 화면 밖 노드는 렌더링 생략
   - 줌 레벨에 따라 LOD(Level of Detail) 조정

3. **웹 워커 활용**:
   - Force Simulation 계산을 백그라운드 스레드로 분리
   - 메인 스레드는 UI 렌더링만 담당

**의존성**: 2차 목표 완료

**검증 방법**:
- 성능 테스트: 100/200/500 노드 시나리오 fps 측정
- Lighthouse 점수 확인 (Performance ≥ 90)

---

### 4차 목표: 선택적 기능 (Optional)
**우선순위**: Low

#### 작업 내용
1. **검색 및 필터링**:
   - 검색창에 키워드 입력 시 일치하는 노드 하이라이트
   - 노드 타입별 필터링 (concept/practice/project)

2. **최단 경로 강조**:
   - 두 노드 선택 시 Dijkstra 알고리즘으로 최단 경로 계산
   - 경로 엣지를 굵은 선으로 표시

3. **WebGL 렌더링**:
   - 브라우저가 WebGL 지원 시 고성능 렌더링 모드 활성화
   - Three.js 통합 (장기 계획)

**의존성**: 3차 목표 완료

**검증 방법**:
- 사용자 피드백 수집 (필요성 검증)

---

## 🛠️ 기술적 접근 방법

### 1. D3.js + React 통합 패턴

**문제**: D3는 DOM을 직접 조작하지만, React는 Virtual DOM을 사용
**해결**: useRef + useEffect 패턴

```typescript
import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';

const GraphVisualization: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // D3 코드는 useEffect 내부에서만 실행
    const svg = d3.select(svgRef.current);

    // Force Simulation 설정
    const simulation = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('link', d3.forceLink(edges).distance(100))
      .force('collide', d3.forceCollide(30));

    // 노드/엣지 렌더링
    // ...

    return () => {
      simulation.stop(); // cleanup
    };
  }, [nodes, edges]);

  return <svg ref={svgRef} width={800} height={600} />;
};
```

### 2. Force Simulation 파라미터 조정

**목표**: 가독성 높은 그래프 레이아웃

```typescript
const simulation = d3.forceSimulation(nodes)
  .force('charge', d3.forceManyBody().strength(-300))  // 노드 간 반발력
  .force('link', d3.forceLink(edges).distance(100))    // 엣지 길이
  .force('center', d3.forceCenter(width/2, height/2))  // 중심 정렬
  .force('collide', d3.forceCollide(30))               // 충돌 방지
  .alphaDecay(0.02);                                   // 수렴 속도
```

**조정 기준**:
- `charge`: 값이 클수록 노드 간 거리 증가 (가독성 ↑, 밀도 ↓)
- `distance`: prerequisite 관계가 명확히 보이도록 적절한 길이 설정
- `collide`: 노드 반지름의 1.5배 권장

### 3. 성능 최적화 전략

#### 3.1 Throttling (드래그 이벤트)
```typescript
const throttledDrag = _.throttle((event) => {
  // 드래그 처리 로직
}, 16); // 60fps 기준 16ms
```

#### 3.2 React.memo (불필요한 리렌더링 방지)
```typescript
const GraphVisualization = React.memo(({ nodes, edges }) => {
  // ...
}, (prevProps, nextProps) => {
  return prevProps.nodes.length === nextProps.nodes.length &&
         prevProps.edges.length === nextProps.edges.length;
});
```

#### 3.3 Canvas 렌더링 (대규모 그래프)
```typescript
if (nodes.length > 100) {
  // SVG → Canvas 전환
  const canvas = d3.select('canvas');
  const context = canvas.node().getContext('2d');

  simulation.on('tick', () => {
    context.clearRect(0, 0, width, height);

    // 엣지 그리기
    edges.forEach(edge => {
      context.beginPath();
      context.moveTo(edge.source.x, edge.source.y);
      context.lineTo(edge.target.x, edge.target.y);
      context.stroke();
    });

    // 노드 그리기
    nodes.forEach(node => {
      context.beginPath();
      context.arc(node.x, node.y, 20, 0, 2 * Math.PI);
      context.fill();
    });
  });
}
```

---

## 🎨 아키텍처 설계

### 컴포넌트 구조

```
ghost-academy-client/src/
├── components/
│   └── graph/
│       ├── GraphVisualization.tsx       # D3 렌더링 로직
│       ├── GraphControls.tsx            # Zoom In/Out 버튼
│       ├── GraphTooltip.tsx             # 노드 툴팁
│       └── GraphLegend.tsx              # 노드 타입 범례
├── pages/
│   └── GraphPage.tsx                    # 페이지 레이아웃
├── api/
│   └── graphApi.ts                      # API 호출
├── types/
│   └── graph.ts                         # TypeScript 타입 정의
└── utils/
    └── graphLayout.ts                   # 레이아웃 알고리즘 유틸
```

### 데이터 흐름

```
Backend API (GET /api/nodes/graph)
    ↓
graphApi.ts (Axios 호출)
    ↓
GraphPage.tsx (로딩/에러 상태 관리)
    ↓
GraphVisualization.tsx (D3 렌더링)
    ↓
Force Simulation (노드 위치 계산)
    ↓
SVG/Canvas (화면 렌더링)
```

---

## 🧪 테스트 전략

### 단위 테스트 (Vitest)
```typescript
// graphApi.test.ts
describe('graphApi', () => {
  it('should fetch graph data', async () => {
    const data = await fetchGraphData();
    expect(data.nodes).toBeDefined();
    expect(data.edges).toBeDefined();
  });
});

// graphLayout.test.ts
describe('graphLayout', () => {
  it('should convert nodes to D3 format', () => {
    const nodes = [{ _id: 'n1', title: 'Node 1' }];
    const d3Nodes = convertToD3Format(nodes);
    expect(d3Nodes[0].id).toBe('n1');
  });
});
```

### 통합 테스트 (Testing Library)
```typescript
// GraphVisualization.test.tsx
describe('GraphVisualization', () => {
  it('should render nodes and edges', () => {
    const { container } = render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBe(mockNodes.length);
  });

  it('should navigate to node detail on click', () => {
    const { getByTestId } = render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
    const node = getByTestId('node-n1');
    fireEvent.click(node);
    expect(mockNavigate).toHaveBeenCalledWith('/nodes/n1');
  });
});
```

### E2E 테스트 (Playwright)
```typescript
// graph.spec.ts
test('should interact with graph', async ({ page }) => {
  await page.goto('/nodes/graph');

  // 로딩 확인
  await page.waitForSelector('svg');

  // 노드 클릭
  await page.click('circle[data-id="n1"]');
  await expect(page).toHaveURL('/nodes/n1');

  // 줌 인
  await page.click('[data-testid="zoom-in"]');
  const transform = await page.$eval('svg > g', el => el.getAttribute('transform'));
  expect(transform).toContain('scale(1.2)');
});
```

---

## ⚠️ 리스크 및 대응 방안

### 리스크 1: D3 학습 곡선
**발생 확률**: High
**영향도**: Medium
**완화 방안**:
- 공식 D3 Gallery 예제 참조 (https://observablehq.com/@d3/gallery)
- Force Simulation 튜토리얼 먼저 학습
- React + D3 통합 패턴 검증용 간단한 프로토타입 제작

### 리스크 2: 대규모 그래프 성능 저하
**발생 확률**: Medium
**영향도**: High
**완화 방안**:
- 초기 로딩 시 노드 100개로 제한, "더 보기" 버튼 제공
- Canvas 렌더링 자동 전환 (노드 > 100)
- 웹 워커로 Force Simulation 백그라운드 처리

### 리스크 3: 브라우저 호환성 이슈
**발생 확률**: Low
**영향도**: Medium
**완화 방안**:
- Babel polyfill 설정 확인 (ES2020 기능 지원)
- Safari, Firefox 개발자 도구로 테스트
- Can I Use (https://caniuse.com/) 사전 확인

### 리스크 4: API 응답 지연
**발생 확률**: Medium
**영향도**: Medium
**완화 방안**:
- 로딩 스피너 명확히 표시
- 타임아웃 3초 설정, 자동 재시도 1회
- 백엔드 DB 쿼리 인덱스 최적화 (prerequisite 필드)

---

## 📊 성공 지표

### 기능적 지표
- ✅ 노드 클릭 시 상세 페이지 이동 성공률 > 99%
- ✅ 줌/드래그 인터랙션 오류율 < 1%
- ✅ 툴팁 표시 정확도 100%

### 성능 지표
- ✅ 초기 로딩 시간 < 2초 (100개 노드 기준)
- ✅ Force Simulation 수렴 시간 < 3초
- ✅ 60fps 유지 (드래그 중)
- ✅ 메모리 사용량 < 500MB

### 품질 지표
- ✅ 테스트 커버리지 ≥ 85%
- ✅ ESLint 에러 0개
- ✅ Lighthouse Performance 점수 ≥ 90

---

## 🚀 배포 전략

### 1. Feature Branch 전략
```bash
# 브랜치 생성
git checkout -b feature/SPEC-GRAPH-001

# 커밋 예시
git commit -m "🔴 RED: GRAPH-001 그래프 API 테스트 작성"
git commit -m "🟢 GREEN: GRAPH-001 기본 D3 렌더링 구현"
git commit -m "♻️ REFACTOR: GRAPH-001 Force Simulation 파라미터 조정"
git commit -m "📝 DOCS: GRAPH-001 문서 동기화 완료"

# PR 생성
gh pr create --title "[SPEC-GRAPH-001] 지식 그래프 시각화" \
             --body "Phase 1 핵심 기능 구현"
```

### 2. 단계적 배포
- **Stage 1**: 기본 렌더링 + 노드 클릭 (1차 목표)
- **Stage 2**: 줌/드래그 + 하이라이트 (2차 목표)
- **Stage 3**: Canvas 최적화 (3차 목표)
- **Stage 4**: 선택적 기능 (4차 목표, 사용자 피드백 기반)

### 3. 모니터링
- **에러 추적**: Sentry로 D3 렌더링 에러 모니터링
- **성능 측정**: Lighthouse CI로 자동 성능 검증
- **사용자 행동**: Google Analytics로 그래프 인터랙션 추적

---

## 📚 참고 자료

### D3.js 학습 자료
- [D3 Gallery](https://observablehq.com/@d3/gallery)
- [Force Simulation](https://d3js.org/d3-force)
- [React + D3 통합 패턴](https://2019.wattenberger.com/blog/react-and-d3)

### 유사 프로젝트
- [Obsidian Graph View](https://help.obsidian.md/Plugins/Graph+view)
- [Roam Research Graph](https://roamresearch.com/)

---

_이 계획은 `/alfred:2-build GRAPH-001` 실행 시 TDD 구현의 가이드라인이 됩니다._
