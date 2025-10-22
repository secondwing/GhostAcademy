---
# 필수 필드 (7개)
id: EDITOR-001
version: 0.1.0
status: completed
created: 2025-10-22
updated: 2025-10-22
author: @moon
priority: high

# 선택 필드 - 분류/메타
category: feature
labels:
  - editor
  - markdown
  - toast-ui
  - node-linking

# 선택 필드 - 관계 (의존성 그래프)
depends_on:
  - NODE-001
blocks:
  - GRAPH-001

# 선택 필드 - 범위 (영향 분석)
scope:
  packages:
    - ghost-academy-client/src/components/editor
    - ghost-academy-client/src/pages
    - ghost-academy-client/src/utils
  files:
    - components/editor/MarkdownEditor.tsx
    - components/editor/NodeLinkModal.tsx
    - components/form/NodeForm.tsx
    - pages/NodeCreatePage.tsx
    - pages/NodeEditPage.tsx
    - utils/prerequisiteExtractor.ts
    - utils/circularRefDetector.ts
---

# @SPEC:EDITOR-001: 고급 마크다운 에디터 - Toast UI Editor 기반

## HISTORY

### v0.0.1 (2025-10-22)
- **INITIAL**: Toast UI Editor 기반 고급 마크다운 에디터 SPEC 작성
- **AUTHOR**: @moon
- **REASON**: 기존 textarea 기반 에디터의 한계 극복, 노드 간 링크 연결 기능 제공

### v0.1.0 (2025-10-22)
- **CHANGED**: TDD 구현 완료 (RED/GREEN/REFACTOR 모두 통과)
- **ADDED**: MarkdownEditor 컴포넌트 및 NodeLinkModal 구현
- **ADDED**: prerequisite 자동 추출 및 순환 참조 감지 로직
- **VERIFICATION**: 18/18 테스트 통과, 100% 유틸리티 커버리지
- **AUTHOR**: @moon
- **REVIEW**: 승인 완료
- **RELATED_PR**: feature/SPEC-EDITOR-001

---

## 1. 개요

### 1.1 목적
- **기존 문제**: textarea + marked 조합의 제한적인 편집 경험
- **해결 방안**: Toast UI Editor를 통한 WYSIWYG/마크다운 모드 제공
- **핵심 가치**: 노드 간 링크 연결을 통한 지식 그래프 구축

### 1.2 범위
- Toast UI Editor 통합 (@toast-ui/react-editor 3.2.3)
- 노드 간 링크 삽입 UI (NodeLinkModal)
- prerequisite 자동 추출 및 저장
- 순환 참조 방지 로직

### 1.3 제외 사항
- 그래프 시각화 (GRAPH-001에서 구현)
- 실시간 협업 기능
- 외부 파일 임포트

---

## 2. EARS 요구사항

### 2.1 Ubiquitous Requirements (기본 요구사항)

- **UR-01**: 시스템은 Toast UI Editor를 통해 WYSIWYG 마크다운 편집 기능을 제공해야 한다
- **UR-02**: 시스템은 노드 생성/수정 폼에서 description 필드를 마크다운 에디터로 렌더링해야 한다
- **UR-03**: 시스템은 "노드 링크 삽입" 버튼을 에디터 툴바에 제공해야 한다
- **UR-04**: 시스템은 노드 링크 형식으로 `[[NODE-ID]]` 마크다운 링크를 생성해야 한다
- **UR-05**: 시스템은 prerequisite 필드에 링크된 노드 ID 배열을 자동 저장해야 한다

### 2.2 Event-driven Requirements (이벤트 기반)

- **ER-01**: WHEN 사용자가 "노드 링크 삽입" 버튼을 클릭하면, 시스템은 노드 검색 모달을 표시해야 한다
- **ER-02**: WHEN 사용자가 모달에서 노드를 선택하면, 시스템은 `[[NODE-ID]]` 형식의 링크를 에디터에 삽입해야 한다
- **ER-03**: WHEN 사용자가 폼을 제출하면, 시스템은 마크다운에서 모든 `[[NODE-ID]]` 패턴을 추출해야 한다
- **ER-04**: WHEN prerequisite 추출 시 순환 참조가 감지되면, 시스템은 에러 메시지를 표시하고 저장을 중단해야 한다
- **ER-05**: WHEN 에디터가 마운트되면, 시스템은 기존 description 값을 로드해야 한다

### 2.3 State-driven Requirements (상태 기반)

- **SR-01**: WHILE 에디터가 WYSIWYG 모드일 때, 시스템은 링크를 시각적으로 렌더링해야 한다
- **SR-02**: WHILE 에디터가 마크다운 모드일 때, 시스템은 `[[NODE-ID]]` 원본 텍스트를 표시해야 한다
- **SR-03**: WHILE 노드 링크 모달이 열려 있을 때, 시스템은 검색어로 노드를 필터링해야 한다
- **SR-04**: WHILE prerequisite 배열 크기가 10개 미만일 때, 시스템은 새 링크 추가를 허용해야 한다

### 2.4 Optional Features (선택적 기능)

- **OF-01**: WHERE 노드 링크에 마우스를 올리면, 시스템은 노드 미리보기 툴팁을 표시할 수 있다
- **OF-02**: WHERE 사용자가 드래그 앤 드롭으로 노드를 선택하면, 시스템은 링크를 자동 삽입할 수 있다
- **OF-03**: WHERE 이미지 업로드가 활성화되면, 시스템은 base64 인라인 이미지를 지원할 수 있다

### 2.5 Constraints (제약사항)

- **CR-01**: IF prerequisite 배열 크기가 10개를 초과하면, 시스템은 추가 링크 삽입을 거부해야 한다
- **CR-02**: IF 순환 참조가 발생하면, 시스템은 "순환 참조 감지: A → B → A" 형식의 에러 메시지를 표시해야 한다
- **CR-03**: IF 존재하지 않는 노드 ID가 링크되면, 시스템은 경고 메시지를 표시하고 저장은 허용해야 한다
- **CR-04**: Toast UI Editor는 3.2.3 버전을 사용해야 한다
- **CR-05**: 에디터 높이는 최소 400px, 최대 800px로 제한되어야 한다

---

## 3. 상세 설계

### 3.1 컴포넌트 아키텍처

```
components/editor/
├── MarkdownEditor.tsx          # Toast UI Editor 래퍼 컴포넌트
│   ├── Props: value, onChange, onNodeLinkInsert
│   ├── State: editorRef, mode (wysiwyg|markdown)
│   └── 기능: 에디터 초기화, 툴바 커스터마이징
│
└── NodeLinkModal.tsx            # 노드 검색 및 선택 모달
    ├── Props: isOpen, onClose, onSelect
    ├── State: searchQuery, filteredNodes
    └── 기능: 노드 검색, 선택, 미리보기
```

### 3.2 데이터 구조

#### Node 모델 확장
```typescript
interface Node {
  id: number;
  title: string;
  description: string;          // 마크다운 콘텐츠
  prerequisite: number[];       // 최대 10개
  // ... 기존 필드
}
```

#### 노드 링크 패턴
```markdown
# 마크다운 예시
이 노드를 이해하려면 [[1]] 및 [[2]]를 먼저 학습하세요.

# 추출 결과
prerequisite: [1, 2]
```

### 3.3 API 수정

#### `POST /api/nodes` (노드 생성)
```typescript
// Request Body
{
  title: string;
  description: string;          // 마크다운 원본
  prerequisite: number[];       // 자동 추출
}

// Response (201 Created)
{
  id: number;
  title: string;
  description: string;
  prerequisite: number[];
  created_at: string;
}
```

#### `PUT /api/nodes/:id` (노드 수정)
```typescript
// Request Body (동일)
// Response (200 OK) - 동일
```

### 3.4 순환 참조 방지 로직

```typescript
// 유틸리티 함수
function detectCircularReference(
  nodeId: number,
  prerequisite: number[],
  allNodes: Node[]
): string | null {
  const visited = new Set<number>();
  const path: number[] = [];

  function dfs(currentId: number): boolean {
    if (visited.has(currentId)) {
      // 순환 감지
      path.push(currentId);
      return true;
    }
    visited.add(currentId);
    path.push(currentId);

    const node = allNodes.find(n => n.id === currentId);
    if (!node) return false;

    for (const prereqId of node.prerequisite) {
      if (dfs(prereqId)) return true;
    }

    path.pop();
    return false;
  }

  for (const prereqId of prerequisite) {
    if (dfs(prereqId)) {
      return `순환 참조 감지: ${path.join(' → ')}`;
    }
  }

  return null; // 순환 없음
}
```

---

## 4. 기술 스택

### 4.1 프론트엔드 라이브러리

| 라이브러리 | 버전 | 용도 |
|-----------|------|------|
| @toast-ui/react-editor | 3.2.3 | WYSIWYG 마크다운 에디터 |
| @toast-ui/editor | 3.2.2 | Toast UI Editor 코어 |
| react-modal | ^3.16.1 | 노드 링크 모달 |

### 4.2 설치 명령어
```bash
npm install @toast-ui/react-editor@3.2.3 @toast-ui/editor@3.2.2 react-modal@^3.16.1
```

---

## 5. 마일스톤

### Phase 1: Toast UI Editor 통합
- [ ] Toast UI Editor 패키지 설치
- [ ] MarkdownEditor.tsx 컴포넌트 생성
- [ ] NodeCreatePage/NodeEditPage에 적용
- [ ] 기존 description 값 로드 확인

### Phase 2: 노드 링크 UI
- [ ] NodeLinkModal.tsx 컴포넌트 생성
- [ ] 노드 검색 및 필터링 로직
- [ ] "노드 링크 삽입" 버튼 툴바 추가
- [ ] `[[NODE-ID]]` 형식 링크 삽입

### Phase 3: prerequisite 자동화
- [ ] `[[NODE-ID]]` 패턴 추출 유틸리티
- [ ] 순환 참조 방지 로직
- [ ] API 연동 (prerequisite 필드 자동 저장)
- [ ] 에러 핸들링 (순환 참조, 최대 10개 제한)

---

## 6. 추적성

### TAG 체인
```
@SPEC:EDITOR-001
  ├─ @TEST:EDITOR-001 (tests/components/editor/)
  ├─ @CODE:EDITOR-001:UI (MarkdownEditor.tsx, NodeLinkModal.tsx)
  ├─ @CODE:EDITOR-001:DOMAIN (prerequisite 추출, 순환 참조 방지)
  └─ @DOC:EDITOR-001 (사용자 가이드)
```

### 의존성
- **Depends on**: NODE-001 (노드 CRUD 기본 기능)
- **Blocks**: GRAPH-001 (그래프 시각화는 링크 데이터 필요)

---

## 7. 보안 고려사항

- **XSS 방지**: Toast UI Editor 내장 sanitize 기능 활용
- **SQL Injection 방지**: 서버 측 prerequisite 배열 검증
- **입력 제한**: description 최대 10,000자

---

## 8. 성능 요구사항

- 에디터 초기 로드 시간: < 500ms
- 노드 링크 모달 검색: < 100ms (1,000개 노드 기준)
- prerequisite 추출 시간: < 50ms

---

## 9. 참고 자료

- [Toast UI Editor 공식 문서](https://github.com/nhn/tui.editor)
- [Toast UI React Editor](https://github.com/nhn/tui.editor/tree/master/apps/react-editor)
- 기존 구현: `ghost-academy-client/src/components/form/NodeForm.tsx`
