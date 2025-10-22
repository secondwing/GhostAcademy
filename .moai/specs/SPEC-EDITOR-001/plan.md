# @SPEC:EDITOR-001: 구현 계획서

> **Toast UI Editor 기반 고급 마크다운 에디터 구현 계획**

---

## 1. 개요

### 1.1 목표
- Toast UI Editor를 Ghost Academy에 통합하여 WYSIWYG 마크다운 편집 경험 제공
- 노드 간 링크 연결 기능을 통한 지식 그래프 기반 구축
- prerequisite 자동 추출 및 순환 참조 방지 시스템 구현

### 1.2 핵심 가치
- **사용자 경험 개선**: textarea → WYSIWYG 에디터
- **지식 연결성**: 노드 간 링크를 통한 학습 경로 시각화
- **데이터 무결성**: 순환 참조 방지, prerequisite 자동 관리

---

## 2. 3단계 마일스톤

### Phase 1: Toast UI Editor 통합 (1차 목표)

**목표**: 기존 textarea를 Toast UI Editor로 교체

#### 작업 내역
1. **패키지 설치**
   ```bash
   npm install @toast-ui/react-editor@3.2.3 @toast-ui/editor@3.2.2
   ```

2. **MarkdownEditor.tsx 컴포넌트 생성**
   - 경로: `ghost-academy-client/src/components/editor/MarkdownEditor.tsx`
   - Props:
     ```typescript
     interface MarkdownEditorProps {
       value: string;
       onChange: (value: string) => void;
       height?: string;
       placeholder?: string;
     }
     ```
   - 주요 기능:
     - Toast UI Editor 초기화
     - WYSIWYG/마크다운 모드 전환
     - onChange 이벤트 핸들링

3. **기존 폼 컴포넌트 수정**
   - `NodeCreatePage.tsx`: textarea → MarkdownEditor
   - `NodeEditPage.tsx`: textarea → MarkdownEditor
   - 기존 description 값 로드 확인

4. **스타일링**
   - Toast UI Editor CSS 임포트
   - 에디터 높이: 400px~800px (반응형)

#### 완료 기준
- [ ] MarkdownEditor 컴포넌트 동작 확인
- [ ] 노드 생성/수정 폼에서 에디터 렌더링
- [ ] 기존 description 값 로드/저장 정상 작동

---

### Phase 2: 노드 링크 UI (2차 목표)

**목표**: 노드 간 링크 삽입 기능 구현

#### 작업 내역
1. **NodeLinkModal.tsx 컴포넌트 생성**
   - 경로: `ghost-academy-client/src/components/editor/NodeLinkModal.tsx`
   - Props:
     ```typescript
     interface NodeLinkModalProps {
       isOpen: boolean;
       onClose: () => void;
       onSelect: (nodeId: number) => void;
       excludeNodeId?: number; // 자기 자신 제외
     }
     ```
   - 주요 기능:
     - 노드 목록 조회 (GET /api/nodes)
     - 검색어 필터링 (title, description)
     - 노드 선택 시 `onSelect(nodeId)` 호출

2. **에디터 툴바 커스터마이징**
   - "노드 링크 삽입" 버튼 추가
   - 아이콘: 🔗 또는 Toast UI 커스텀 아이콘
   - 클릭 시 NodeLinkModal 오픈

3. **링크 삽입 로직**
   ```typescript
   function insertNodeLink(editorRef: RefObject<Editor>, nodeId: number) {
     const editor = editorRef.current?.getInstance();
     const markdownLink = `[[${nodeId}]]`;
     editor?.insertText(markdownLink);
   }
   ```

4. **링크 렌더링 (선택사항)**
   - WYSIWYG 모드: `[[1]]` → "노드 #1" 시각적 링크
   - 마크다운 모드: `[[1]]` 원본 표시

#### 완료 기준
- [ ] NodeLinkModal에서 노드 검색 및 선택 가능
- [ ] 선택한 노드가 `[[NODE-ID]]` 형식으로 에디터에 삽입
- [ ] 자기 자신 제외 로직 동작
- [ ] 모달 UI/UX 완성도

---

### Phase 3: prerequisite 자동화 (최종 목표)

**목표**: prerequisite 자동 추출 및 순환 참조 방지

#### 작업 내역
1. **prerequisite 추출 유틸리티**
   - 경로: `ghost-academy-client/src/utils/prerequisiteExtractor.ts`
   ```typescript
   export function extractPrerequisites(markdown: string): number[] {
     const pattern = /\[\[(\d+)\]\]/g;
     const matches = markdown.matchAll(pattern);
     const ids = Array.from(matches, m => parseInt(m[1]));
     return Array.from(new Set(ids)); // 중복 제거
   }
   ```

2. **순환 참조 방지 로직**
   - 경로: `ghost-academy-client/src/utils/circularReferenceDetector.ts`
   ```typescript
   export function detectCircularReference(
     nodeId: number,
     prerequisite: number[],
     allNodes: Node[]
   ): string | null {
     // DFS 기반 순환 참조 감지 (spec.md 참조)
   }
   ```

3. **폼 제출 시 검증**
   - `NodeCreatePage.tsx`, `NodeEditPage.tsx`:
     ```typescript
     async function handleSubmit(e: FormEvent) {
       e.preventDefault();

       // 1. prerequisite 추출
       const prerequisite = extractPrerequisites(description);

       // 2. 최대 10개 제한
       if (prerequisite.length > 10) {
         alert('prerequisite는 최대 10개까지 추가할 수 있습니다.');
         return;
       }

       // 3. 순환 참조 검증 (수정 시)
       if (nodeId) {
         const error = detectCircularReference(nodeId, prerequisite, allNodes);
         if (error) {
           alert(error);
           return;
         }
       }

       // 4. API 호출
       await createNode({ title, description, prerequisite });
     }
     ```

4. **에러 메시지 UI**
   - 순환 참조: "순환 참조 감지: 1 → 2 → 3 → 1"
   - 최대 개수 초과: "prerequisite는 최대 10개까지 추가할 수 있습니다."
   - 존재하지 않는 노드: "경고: 노드 #99가 존재하지 않습니다. 계속 진행하시겠습니까?"

#### 완료 기준
- [ ] prerequisite 자동 추출 동작
- [ ] 순환 참조 감지 및 에러 표시
- [ ] 최대 10개 제한 동작
- [ ] 존재하지 않는 노드 경고 (저장은 허용)

---

## 3. 기술적 접근 방법

### 3.1 Toast UI Editor 통합 전략

#### 선택 이유
- **WYSIWYG + 마크다운**: 양쪽 모드 모두 지원
- **커스터마이징**: 플러그인 시스템, 툴바 확장 용이
- **한글 지원**: 한국 NHN Cloud 개발 (한글 IME 안정적)
- **라이선스**: MIT (상업적 사용 가능)

#### 초기화 코드 예시
```tsx
import { Editor } from '@toast-ui/react-editor';
import '@toast-ui/editor/dist/toastui-editor.css';

function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const editorRef = useRef<Editor>(null);

  const handleChange = () => {
    const markdown = editorRef.current?.getInstance().getMarkdown() || '';
    onChange(markdown);
  };

  return (
    <Editor
      ref={editorRef}
      initialValue={value}
      previewStyle="vertical"
      height="600px"
      initialEditType="wysiwyg"
      onChange={handleChange}
      toolbarItems={[
        ['heading', 'bold', 'italic'],
        ['hr', 'quote'],
        ['ul', 'ol', 'task'],
        ['table', 'link'],
        ['code', 'codeblock'],
        // 커스텀 버튼 추가 예정
      ]}
    />
  );
}
```

### 3.2 노드 링크 삽입 UI 전략

#### 모달 vs 드롭다운
- **선택**: 모달 (react-modal)
- **이유**:
  - 노드 목록이 많을 경우 드롭다운은 UX 저하
  - 검색 기능 필수 → 모달이 더 적합
  - 노드 미리보기 공간 확보

#### 검색 알고리즘
```typescript
function filterNodes(nodes: Node[], query: string): Node[] {
  const lowerQuery = query.toLowerCase();
  return nodes.filter(node =>
    node.title.toLowerCase().includes(lowerQuery) ||
    node.description.toLowerCase().includes(lowerQuery)
  );
}
```

### 3.3 순환 참조 방지 전략

#### DFS 기반 감지
- **시간 복잡도**: O(V + E) (V: 노드 수, E: 간선 수)
- **공간 복잡도**: O(V) (visited Set)
- **최악의 경우**: 1,000개 노드 × 10개 prerequisite = 10,000 간선 → ~10ms

#### 대안: BFS
- DFS가 경로 추적에 더 직관적
- 순환 참조 발생 시 전체 경로 반환 가능

---

## 4. 아키텍처 설계

### 4.1 컴포넌트 계층 구조

```
pages/
├── NodeCreatePage.tsx
│   └── MarkdownEditor.tsx       # Toast UI Editor 래퍼
│       └── NodeLinkModal.tsx    # 노드 검색 모달
│
└── NodeEditPage.tsx
    └── MarkdownEditor.tsx
        └── NodeLinkModal.tsx
```

### 4.2 데이터 흐름

```
사용자 입력 (에디터)
  ↓
MarkdownEditor.onChange
  ↓
description 상태 업데이트
  ↓
폼 제출
  ↓
extractPrerequisites(description)
  ↓
detectCircularReference(nodeId, prerequisite, allNodes)
  ↓
API 호출 (POST/PUT /api/nodes)
  ↓
prerequisite 필드 자동 저장
```

### 4.3 상태 관리

- **로컬 상태**: React useState
  - `description`: string
  - `isModalOpen`: boolean
  - `searchQuery`: string
- **서버 상태**: React Query (선택사항)
  - 노드 목록 조회 캐싱
  - 낙관적 업데이트

---

## 5. 리스크 및 대응 방안

### 5.1 리스크: Toast UI Editor 학습 곡선

**증상**: 개발자가 Toast UI Editor API에 익숙하지 않음

**대응**:
- 공식 문서 숙독: https://github.com/nhn/tui.editor
- 샘플 코드 참조: https://nhn.github.io/tui.editor/latest/tutorial-example01-editor
- 커뮤니티 검색: Stack Overflow, GitHub Issues

### 5.2 리스크: 순환 참조 감지 성능

**증상**: 노드 수가 10,000개 이상일 때 DFS 지연 발생

**대응**:
- **Phase 1**: 클라이언트 측 검증 (현재 계획)
- **Phase 2**: 서버 측 검증 추가 (Node.js 백엔드)
- **Phase 3**: 인덱싱 및 캐싱 (Redis)

### 5.3 리스크: prerequisite 필드 충돌

**증상**: 사용자가 수동으로 prerequisite를 수정하고 싶을 경우

**대응**:
- **명확한 정책**: prerequisite는 자동 생성 필드 (읽기 전용)
- **UI 표시**: "prerequisite는 마크다운 링크에서 자동 추출됩니다" 안내 문구
- **수동 수정 옵션**: Advanced 모드 제공 (향후 기능)

### 5.4 리스크: XSS 공격

**증상**: 악의적인 마크다운 코드 삽입 (`<script>alert('xss')</script>`)

**대응**:
- Toast UI Editor 내장 sanitize 기능 활성화
- 서버 측 DOMPurify 또는 bleach 라이브러리 사용
- CSP (Content Security Policy) 헤더 설정

---

## 6. 테스트 전략

### 6.1 단위 테스트

- `extractPrerequisites()`:
  ```typescript
  test('마크다운에서 prerequisite 추출', () => {
    const markdown = '학습 전 [[1]] 및 [[2]]를 먼저 확인하세요.';
    expect(extractPrerequisites(markdown)).toEqual([1, 2]);
  });
  ```

- `detectCircularReference()`:
  ```typescript
  test('순환 참조 감지', () => {
    const allNodes = [
      { id: 1, prerequisite: [2] },
      { id: 2, prerequisite: [3] },
      { id: 3, prerequisite: [1] }, // 순환!
    ];
    const error = detectCircularReference(1, [2], allNodes);
    expect(error).toContain('순환 참조 감지');
  });
  ```

### 6.2 통합 테스트

- 노드 생성 플로우:
  1. MarkdownEditor에 "학습 전 [[1]] 확인" 입력
  2. 폼 제출
  3. API 응답 확인: `prerequisite: [1]`

### 6.3 E2E 테스트 (Playwright)

- 시나리오: "노드 링크 삽입 후 순환 참조 에러"
  ```typescript
  test('순환 참조 에러 표시', async ({ page }) => {
    await page.goto('/nodes/create');
    await page.click('button:has-text("노드 링크 삽입")');
    await page.click('text=노드 #1');
    await page.fill('input[name="title"]', '테스트');
    await page.click('button:has-text("생성")');

    const error = page.locator('text=순환 참조 감지');
    await expect(error).toBeVisible();
  });
  ```

---

## 7. 배포 계획

### 7.1 순차 배포 전략

1. **Phase 1 배포**: Toast UI Editor 통합
   - 기존 기능 회귀 테스트
   - description 필드 데이터 무결성 확인

2. **Phase 2 배포**: 노드 링크 UI
   - 모달 UI/UX 사용자 피드백 수집
   - 링크 삽입 동작 검증

3. **Phase 3 배포**: prerequisite 자동화
   - 순환 참조 테스트 (대량 노드 생성)
   - prerequisite 필드 검증

### 7.2 롤백 계획

- **문제 발생 시**: textarea 기반 에디터로 즉시 롤백
- **데이터 마이그레이션**: 없음 (description은 마크다운 문자열 유지)
- **브라우저 호환성**: Chrome/Firefox/Safari 최신 버전

---

## 8. 참고 자료

- [Toast UI Editor GitHub](https://github.com/nhn/tui.editor)
- [Toast UI React Editor](https://github.com/nhn/tui.editor/tree/master/apps/react-editor)
- [순환 참조 감지 알고리즘 (DFS)](https://en.wikipedia.org/wiki/Cycle_detection)
- 기존 구현: `ghost-academy-client/src/components/form/NodeForm.tsx`

---

**최종 업데이트**: 2025-10-22
**작성자**: @moon
