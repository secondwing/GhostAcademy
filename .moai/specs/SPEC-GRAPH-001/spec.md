---
id: GRAPH-001
version: 0.0.1
status: draft
created: 2025-10-22
updated: 2025-10-22
author: @moon
priority: critical
category: feature
labels:
  - graph
  - visualization
  - d3js
  - react-flow
depends_on:
  - NODE-001
scope:
  packages:
    - ghost-academy-client/src/components/graph
  files:
    - GraphVisualization.tsx
    - GraphPage.tsx
    - graphApi.ts
---

# @SPEC:GRAPH-001: 지식 그래프 시각화

## HISTORY

### v0.0.1 (2025-10-22)
- **INITIAL**: 지식 그래프 시각화 명세 최초 작성
- **AUTHOR**: @moon
- **SCOPE**: D3.js 또는 React Flow 기반 인터랙티브 노드 네트워크 시각화
- **CONTEXT**: Phase 1 핵심 기능, AskWhy 가치 구현을 위한 필수 요소
- **DEPENDENCIES**: NODE-001 (노드 CRUD) 완료 후 진행 가능

---

## Environment (환경 및 전제조건)

### 기술 스택
- **Frontend Framework**: React 18.3.1
- **그래프 시각화 라이브러리**:
  - Option 1: D3.js 7.9 (커스터마이징 중심)
  - Option 2: React Flow 11.x (빠른 구현 중심)
- **API Client**: Axios 1.7.9
- **State Management**: Zustand 5.0 또는 React Context
- **빌드 도구**: Vite 6.0

### 브라우저 요구사항
- **지원 브라우저**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **성능 기준**: 100개 노드까지 60fps 유지
- **화면 크기**: 최소 1024x768 (반응형)

### 전제 조건
- NODE-001 SPEC 완료 (노드 CRUD API 존재)
- 노드 데이터 구조에 `prerequisite` 필드 포함
- Backend API: `GET /api/nodes/graph` 엔드포인트 제공

---

## Assumptions (가정사항)

### 데이터 구조 가정
1. **노드 데이터 형식**:
   ```typescript
   interface Node {
     _id: string;
     title: string;
     type: 'concept' | 'practice' | 'project';
     prerequisite: string[]; // 선행 노드 ID 배열
     completed: boolean; // 사용자 진도 (Phase 2에서 구현)
   }
   ```

2. **그래프 API 응답 형식**:
   ```json
   {
     "nodes": [
       { "_id": "n1", "title": "노드 제목", "type": "concept", "prerequisite": ["n0"], "completed": false }
     ],
     "edges": [
       { "source": "n0", "target": "n1" }
     ]
   }
   ```

### API 가정
- **GET /api/nodes/graph**: 전체 노드 및 엣지 데이터 반환
- **응답 시간**: 평균 < 500ms (100개 노드 기준)
- **에러 핸들링**: 500 에러 시 재시도 로직, 타임아웃 3초

### 사용자 가정
- 사용자는 마우스/터치패드로 줌 인/아웃, 드래그 가능
- 사용자는 노드 클릭 시 상세 페이지로 이동 기대
- 사용자는 로딩 시간 < 3초 기대

---

## Requirements (요구사항)

### Ubiquitous Requirements (기본 요구사항)
- 시스템은 노드 간 prerequisite 관계를 시각적으로 표현해야 한다
- 시스템은 인터랙티브 그래프를 제공해야 한다 (줌, 드래그, 클릭)
- 시스템은 노드 타입별로 다른 색상을 표시해야 한다
  - `concept`: 파란색
  - `practice`: 초록색
  - `project`: 주황색
- 시스템은 방향성 엣지를 화살표로 표시해야 한다 (prerequisite → 현재 노드)

### Event-driven Requirements (이벤트 기반)
- WHEN 사용자가 `/nodes/graph` 페이지에 접속하면, 시스템은 전체 지식 그래프를 로드해야 한다
- WHEN 그래프 로딩이 실패하면, 시스템은 에러 메시지와 재시도 버튼을 표시해야 한다
- WHEN 사용자가 그래프에서 노드를 클릭하면, 시스템은 해당 노드 상세 페이지(`/nodes/:id`)로 이동해야 한다
- WHEN 사용자가 노드를 마우스 오버하면, 시스템은 노드 제목을 툴팁으로 표시해야 한다
- WHEN 사용자가 마우스 휠을 스크롤하면, 시스템은 그래프를 줌 인/아웃해야 한다
- WHEN 사용자가 빈 공간을 드래그하면, 시스템은 그래프 전체를 이동해야 한다

### State-driven Requirements (상태 기반)
- WHILE 그래프가 로딩 중일 때, 시스템은 로딩 스피너를 표시해야 한다
- WHILE 사용자가 노드를 드래그 중일 때, 시스템은 실시간 위치를 업데이트해야 한다
- WHILE 그래프가 렌더링된 상태일 때, 시스템은 노드/엣지 개수를 화면 상단에 표시해야 한다
- WHILE 사용자가 특정 노드를 선택한 상태일 때, 시스템은 해당 노드의 선행/후행 노드를 하이라이트해야 한다

### Optional Features (선택적 기능)
- WHERE 사용자가 특정 노드를 선택하면, 시스템은 관련 노드만 표시하는 필터 모드를 제공할 수 있다
- WHERE 사용자가 검색창에 키워드를 입력하면, 시스템은 일치하는 노드를 하이라이트할 수 있다
- WHERE 사용자가 "최단 경로" 버튼을 클릭하면, 시스템은 선택한 두 노드 간 최단 경로를 강조할 수 있다
- WHERE 브라우저가 WebGL을 지원하면, 시스템은 고성능 렌더링 모드를 활성화할 수 있다

### Constraints (제약사항)
- IF 그래프 렌더링 시간이 3초를 초과하면, 시스템은 타임아웃 경고를 표시해야 한다
- IF 노드 개수가 500개를 초과하면, 시스템은 클러스터링 또는 필터링 권장 메시지를 표시해야 한다
- 그래프는 최소 100개 노드까지 성능 저하 없이 렌더링되어야 한다 (60fps 유지)
- 노드 드래그는 16ms 이내에 반응해야 한다 (60fps 기준)
- 메모리 사용량은 500MB를 초과하지 않아야 한다 (100개 노드 기준)

---

## Specifications (상세 명세)

### 1. 그래프 레이아웃 알고리즘

#### Force-Directed Layout (D3.js 권장)
- **알고리즘**: D3-force simulation
- **파라미터**:
  - `charge`: -300 (노드 간 반발력)
  - `distance`: 100 (엣지 기본 길이)
  - `collide`: 30 (노드 충돌 반경)
- **장점**: 유기적인 그래프 형태, 클러스터링 자동 형성
- **단점**: 초기 배치 시간 소요 (100개 노드 기준 1-2초)

#### Hierarchical Layout (React Flow 대안)
- **알고리즘**: Dagre (Directed Acyclic Graph)
- **특징**: 계층적 트리 구조, prerequisite 관계 명확
- **장점**: 빠른 초기 렌더링, 학습 순서 직관적
- **단점**: 순환 의존성 처리 어려움

**최종 선택**: D3.js Force-Directed Layout (유연성 및 커스터마이징 우선)

### 2. UI 설계

#### 그래프 컨테이너
- **크기**: 전체 화면 (헤더 제외), 최소 높이 600px
- **배경**: 흰색, 격자 무늬 (20px 간격, 연한 회색)
- **제어 버튼**:
  - Zoom In/Out: 오른쪽 상단 (+/- 버튼)
  - Fit to Screen: 전체 그래프를 화면에 맞춤
  - Reset Zoom: 100% 줌 레벨로 복귀

#### 노드 디자인
- **모양**: 원형 (반지름 20px)
- **색상**:
  - `concept`: #3B82F6 (파란색)
  - `practice`: #10B981 (초록색)
  - `project`: #F59E0B (주황색)
- **테두리**: 흰색 2px (선택 시 굵게 4px)
- **텍스트**: 노드 내부 표시 불가 시 툴팁으로 대체

#### 엣지 디자인
- **선 스타일**: 곡선 (D3 curveBundle), 두께 2px
- **색상**: #94A3B8 (회색)
- **화살표**: 삼각형, 크기 10px
- **하이라이트**: 선택 시 굵게 4px, 색상 #1E40AF (진한 파란색)

#### 툴팁
- **표시 시점**: 노드 마우스 오버 시
- **내용**: 노드 제목, 타입, 선행 노드 개수
- **스타일**: 흰색 배경, 그림자, 12px 여백

### 3. 성능 최적화 전략

#### 렌더링 최적화
- **Canvas 렌더링**: 100개 이상 노드 시 SVG → Canvas 전환
- **가상화**: 화면 밖 노드는 렌더링 생략 (Viewport Culling)
- **Throttling**: 드래그 이벤트 16ms 간격으로 처리

#### 데이터 최적화
- **메모이제이션**: React.memo로 노드/엣지 컴포넌트 캐싱
- **초기 로딩**: 첫 렌더링 시 노드 100개로 제한, "더 보기" 버튼으로 점진 로드
- **웹 워커**: Force Simulation 계산을 백그라운드 스레드로 분리

### 4. 접근성 (Accessibility)

- **키보드 네비게이션**: Tab 키로 노드 간 이동, Enter 키로 선택
- **스크린 리더**: aria-label로 노드 정보 제공
- **대비율**: WCAG 2.1 AA 기준 (최소 4.5:1)
- **포커스 인디케이터**: 선택된 노드에 점선 테두리 표시

### 5. 에러 처리

| 에러 유형 | 발생 조건 | 사용자 메시지 | 복구 방안 |
|----------|----------|---------------|-----------|
| **네트워크 에러** | API 호출 실패 | "그래프를 불러오는 중 문제가 발생했습니다." | 재시도 버튼 제공 |
| **타임아웃** | 응답 시간 > 3초 | "서버 응답이 느립니다. 잠시 후 다시 시도해주세요." | 자동 재시도 1회 |
| **빈 데이터** | 노드 개수 0 | "아직 생성된 노드가 없습니다. 첫 노드를 만들어보세요!" | 노드 생성 페이지로 이동 버튼 |
| **렌더링 실패** | D3 에러 | "그래프 렌더링에 실패했습니다. 브라우저를 새로고침해주세요." | 로그 전송, 폴백 UI |

---

## Traceability (@TAG)

### TAG 체인
- **SPEC**: @SPEC:GRAPH-001 (본 문서)
- **DEPENDS ON**: @SPEC:NODE-001 (노드 CRUD 명세)
- **TEST**: tests/components/GraphVisualization.test.tsx (@TEST:GRAPH-001)
- **CODE**:
  - @CODE:GRAPH-001:UI - src/components/graph/GraphVisualization.tsx
  - @CODE:GRAPH-001:UI - src/pages/GraphPage.tsx
  - @CODE:GRAPH-001:API - src/api/graphApi.ts
  - @CODE:GRAPH-001:DATA - src/types/graph.ts

### 관련 문서
- **Product Definition**: product.md#Phase 1 (지식 그래프 시각화)
- **Structure Design**: structure.md#지식 그래프 시각화 모듈
- **Technology Stack**: tech.md#D3.js 7.9, React Flow 11.x

---

## 참고 자료

### 기술 문서
- [D3.js Force Simulation](https://d3js.org/d3-force)
- [React Flow Documentation](https://reactflow.dev/)
- [WCAG 2.1 Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

### 유사 사례
- [Obsidian Graph View](https://help.obsidian.md/Plugins/Graph+view)
- [Notion Database Visualization](https://www.notion.so/help/database-visualizations)

---

_이 SPEC은 `/alfred:2-build GRAPH-001` 실행 시 TDD 구현의 기준이 됩니다._
