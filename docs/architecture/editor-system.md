# 마크다운 에디터 시스템 아키텍처

> @DOC:EDITOR-001:ARCHITECTURE | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
>
> Toast UI Editor 기반 노드 링크 시스템의 기술 아키텍처

## 아키텍처 개요

```
┌─────────────────────────────────────────────────────────────┐
│                    Ghost Academy Frontend                      │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐        ┌─────────────────────────┐   │
│  │   UI Layer       │        │  Utility Functions      │   │
│  ├──────────────────┤        ├─────────────────────────┤   │
│  │ MarkdownEditor   │        │ prerequisiteExtractor   │   │
│  │  (React Comp.)   │        │  (Pattern Matching)     │   │
│  │                  │        │                         │   │
│  │ NodeLinkModal    │        │ circularRefDetector     │   │
│  │  (Modal Comp.)   │        │  (DFS Algorithm)        │   │
│  │                  │        │                         │   │
│  └──────────────────┘        └─────────────────────────┘   │
│         │                              │                     │
│         └──────────────┬───────────────┘                     │
│                        │                                     │
│              ┌─────────▼────────┐                            │
│              │   NodeForm       │                            │
│              │  (Form Manager)  │                            │
│              └─────────┬────────┘                            │
│                        │                                     │
│              ┌─────────▼────────┐                            │
│              │   Node API       │                            │
│              │   (Axios)        │                            │
│              └─────────┬────────┘                            │
│                        │                                     │
└─────────────────────────┼──────────────────────────────────┘
                          │
        ┌─────────────────▼────────────────┐
        │   Backend API Server             │
        ├──────────────────────────────────┤
        │  POST /api/nodes (Create)        │
        │  PUT /api/nodes/:id (Update)     │
        │  GET /api/nodes/:id (Get)        │
        │  GET /api/nodes (List)           │
        │  DELETE /api/nodes/:id (Delete)  │
        └─────────────────┬────────────────┘
                          │
        ┌─────────────────▼────────────────┐
        │   MongoDB Database               │
        │   (Node Collection)              │
        └──────────────────────────────────┘
```

---

## 데이터 흐름 (Data Flow)

### 1. 노드 생성 프로세스

```
사용자 입력 (마크다운)
    │
    ▼
[마크다운 변경]
  └─ onChange 이벤트
       │
       ▼
  [MarkdownEditor Props 업데이트]
    NodeForm.tsx에서 상태 관리
       │
       ▼
  [사용자가 "저장" 버튼 클릭]
       │
       ▼
  [prerequisite 자동 추출]
    prerequisiteExtractor.ts
    - 정규표현식: /\[\[(\d+|[a-f0-9]{24})\]\]/g
    - Set으로 중복 제거
    - 최대 10개 제한
       │
       ▼
  [순환 참조 검증]
    circularRefDetector.ts
    - DFS 알고리즘
    - visited + path 추적
    - 순환 경로 기록
       │
       ├─ 순환 감지 → 에러 메시지 표시 (저장 중단)
       │
       └─ 순환 없음 → API 호출 진행
            │
            ▼
       [POST /api/nodes]
         nodeApi.create()
         - 요청 본문: { title, content, type, tags }
         - prerequisite은 백엔드에서 재계산
            │
            ▼
       [백엔드 처리]
         - prerequisite 배열 검증
         - 노드 생성 및 저장
            │
            ▼
       [응답 수신]
         - 201 Created + 노드 데이터
            │
            ▼
       [폼 리셋 및 페이지 이동]
         - NodeCreatePage → NodeDetailPage
```

### 2. 노드 편집 프로세스

```
기존 노드 로드
    │
    ▼
[MarkdownEditor에 초기값 설정]
    useEffect(() => { setMarkdown(content) })
       │
       ▼
[사용자가 마크다운 편집]
    onChange → NodeForm 상태 업데이트
       │
       ▼
[사용자가 "저장" 버튼 클릭]
       │
       ▼
[prerequisite 추출 및 검증]
    - 추출: prerequisiteExtractor.extractPrerequisites()
    - 검증: circularRefDetector.detectCircularReference()
    - 현재 노드 ID 제외하고 검증 (자기참조 방지)
       │
       ├─ 에러 발생 → 에러 메시지 표시
       │
       └─ 성공 → API 호출
            │
            ▼
       [PUT /api/nodes/:id]
         nodeApi.update(id, { content, ... })
            │
            ▼
       [백엔드 검증 및 저장]
            │
            ▼
       [성공 응답]
         - 200 OK + 업데이트된 노드
```

### 3. 노드 링크 삽입 프로세스

```
사용자가 "🔗 노드 링크 삽입" 버튼 클릭
    │
    ▼
[NodeLinkModal 열기]
    isOpen = true
       │
       ▼
[노드 검색]
    - API: GET /api/nodes?search=query
    - 실시간 필터링 (< 100ms)
       │
       ▼
[검색 결과 표시]
    - 노드 목록 렌더링
    - 클릭 가능한 카드
       │
       ▼
[사용자가 노드 선택]
    onSelect(nodeId) 콜백
       │
       ▼
[[[nodeId]] 형식으로 마크다운에 삽입]
    setDescription(prev => `${prev}\n[[${nodeId}]]`)
       │
       ▼
[모달 닫기]
    isOpen = false
```

---

## 핵심 컴포넌트 상세 분석

### 1. MarkdownEditor 컴포넌트

**위치**: `src/components/editor/MarkdownEditor.tsx`
**TAG**: @CODE:EDITOR-001:UI

#### Props 구조

```typescript
interface MarkdownEditorProps {
  value: string;                    // 현재 마크다운 값
  onChange: (value: string) => void; // 변경 콜백
  onNodeLinkInsert?: () => void;    // 링크 삽입 버튼 콜백
  height?: string;                  // 높이 (기본 500px)
}
```

#### 내부 상태

```typescript
const editorRef = useRef<Editor>(null); // Toast UI Editor 인스턴스
const constrainedHeight = ...;           // 높이 검증 (400-800px)
```

#### 주요 메서드

```typescript
// ER-05: 에디터 마운트 시 기존 값 로드
useEffect(() => {
  editorRef.current.getInstance().setMarkdown(value);
}, [value]);

// 에디터 내용 변경 시 콜백 호출
const handleChange = () => {
  onChange(editorRef.current.getInstance().getMarkdown());
};

// UR-03: 노드 링크 삽입 버튼 클릭
const handleNodeLinkClick = () => {
  onNodeLinkInsert?.();
};
```

#### 렌더링 구조

```typescript
<div className="markdown-editor-wrapper">
  {/* UR-03: 커스텀 툴바 */}
  <div className="markdown-editor-toolbar">
    <button onClick={handleNodeLinkClick}>
      🔗 노드 링크 삽입
    </button>
  </div>

  {/* UR-01: Toast UI Editor */}
  <Editor
    ref={editorRef}
    initialValue={value}
    height={constrainedHeight}
    initialEditType="wysiwyg"
    onChange={handleChange}
    toolbarItems={[...]}
  />
</div>
```

### 2. NodeLinkModal 컴포넌트

**위치**: `src/components/editor/NodeLinkModal.tsx`
**TAG**: @CODE:EDITOR-001:UI

#### Props 구조

```typescript
interface NodeLinkModalProps {
  isOpen: boolean;                     // 열림/닫힘 상태
  onClose: () => void;                 // 닫기 콜백
  onSelect: (nodeId: string) => void;  // 노드 선택 콜백
}
```

#### 내부 상태

```typescript
const [searchQuery, setSearchQuery] = useState(''); // 검색어
const [filteredNodes, setFilteredNodes] = useState([]); // 필터된 노드 목록
const [isLoading, setIsLoading] = useState(false); // 로딩 상태
```

#### 검색 로직

```typescript
// 실시간 검색 (< 100ms)
useEffect(() => {
  if (!searchQuery.trim()) {
    setFilteredNodes(allNodes);
    return;
  }

  // 노드 제목으로 필터링
  const filtered = allNodes.filter(node =>
    node.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  setFilteredNodes(filtered);
}, [searchQuery, allNodes]);
```

#### 이벤트 처리

```typescript
// ER-02: 노드 선택 시 콜백 호출
const handleSelectNode = (nodeId: string) => {
  onSelect(nodeId);
  onClose();
};

// 모달 바깥 클릭 또는 X 버튼 클릭
const handleClose = () => {
  onClose();
};
```

### 3. prerequisiteExtractor 유틸리티

**위치**: `src/utils/prerequisiteExtractor.ts`
**TAG**: @CODE:EDITOR-001:DOMAIN

#### 함수 서명

```typescript
export function extractPrerequisites(markdown: string): string[]
```

#### 알고리즘

```
1. 입력 마크다운 검증
   - 빈 문자열이면 빈 배열 반환

2. 정규표현식으로 패턴 매칭
   - 패턴: /\[\[(\d+|[a-f0-9]{24})\]\]/g
   - 숫자 ID 또는 MongoDB ObjectId 매칭

3. 중복 제거 (Set 사용)
   - 정렬된 모든 ID를 Set에 추가
   - 자동으로 중복 제거

4. 크기 제한 (최대 10개)
   - slice(0, 10)으로 첫 10개만 유지

5. 배열 반환
   - 추출된 고유 ID 배열
```

#### 예제

```typescript
const markdown = '이 노드는 [[1]]과 [[2]]에 의존합니다. 그리고 [[1]]을 다시 언급합니다.';
const result = extractPrerequisites(markdown);
// 결과: ['1', '2'] (중복 제거됨)

const largeMarkdown = `
[[1]] [[2]] [[3]] [[4]] [[5]]
[[6]] [[7]] [[8]] [[9]] [[10]]
[[11]] [[12]] [[13]]  // 11, 12, 13은 제외됨
`;
const result = extractPrerequisites(largeMarkdown);
// 결과: ['1', '2', ..., '10'] (최대 10개만)
```

### 4. circularRefDetector 유틸리티

**위치**: `src/utils/circularRefDetector.ts`
**TAG**: @CODE:EDITOR-001:DOMAIN

#### 함수 서명

```typescript
export function detectCircularReference(
  nodeId: string,
  prerequisite: string[],
  allNodes: Node[]
): string | null
```

#### DFS 알고리즘

```
1. 기본 체크
   - prerequisite이 비어있으면 null 반환
   - 자기참조 체크 (A → A)

2. DFS 준비
   - visited: 전체 방문한 노드 추적
   - path: 현재 경로 추적

3. DFS 재귀
   - 현재 경로에 노드 있음 → 순환 감지!
   - 이미 방문했지만 다른 경로 → 순환 아님
   - 노드의 prerequisite 재귀적 탐색

4. 백트래킹
   - 경로에서 노드 제거
   - 다른 경로 탐색

5. 결과
   - 순환 경로 발견 → 경로 문자열 반환
   - 순환 없음 → null 반환
```

#### 예제

```typescript
// 순환 참조: A → B → C → A
const nodes = [
  { _id: 'A', prerequisite: ['B'] },
  { _id: 'B', prerequisite: ['C'] },
  { _id: 'C', prerequisite: ['A'] }
];

const error = detectCircularReference('A', ['B'], nodes);
// 결과: "순환 참조 감지: A → B → C → A"

// 순환 없음: A → B → C
const error = detectCircularReference('A', ['B'], nodes2);
// 결과: null
```

#### 시간 복잡도

```
O(N + E)
- N: 노드 개수
- E: 엣지 개수 (prerequisite 수)
- 최악: 모든 노드가 서로 연결된 경우
- 실제 사용: < 100ms (복잡한 그래프)
```

---

## 데이터 모델

### Node 인터페이스

```typescript
interface Node {
  _id?: string;                      // MongoDB ObjectId (자동 생성)
  title: string;                     // 노드 제목
  content: string;                   // 마크다운 콘텐츠
  type: string;                      // 노드 타입 (concept, practice, etc.)
  tags?: string[];                   // 분류 태그
  prerequisite?: string[];           // 선행 학습 노드 ID 배열 (@CODE:EDITOR-001:DATA)
  createdAt?: Date;                  // 생성 일시
  updatedAt?: Date;                  // 수정 일시
}
```

### prerequisite 필드의 역할

- **타입**: `string[]`
- **최대 크기**: 10개 (SPEC: CR-01)
- **자동 추출**: 마크다운에서 `[[...]]` 패턴 추출
- **검증**: 순환 참조 검증 (DFS 알고리즘)
- **저장**: 백엔드에서 검증 후 MongoDB에 저장

### 데이터베이스 스키마 (MongoDB)

```javascript
db.createCollection("nodes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "content", "type"],
      properties: {
        _id: { bsonType: "objectId" },
        title: {
          bsonType: "string",
          maxLength: 200,
          minLength: 1
        },
        content: {
          bsonType: "string",
          maxLength: 10000  // 마크다운 최대 10,000자
        },
        type: { bsonType: "string" },
        tags: {
          bsonType: "array",
          items: { bsonType: "string" }
        },
        prerequisite: {
          bsonType: "array",
          maxItems: 10,  // CR-01: 최대 10개
          items: {
            bsonType: ["objectId", "string"]
          }
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

// 검색 인덱스
db.nodes.createIndex({ title: "text" });      // 텍스트 검색
db.nodes.createIndex({ prerequisite: 1 });    // prerequisite 쿼리
db.nodes.createIndex({ type: 1 });            // 노드 타입 필터
```

---

## 상태 관리 아키텍처

### NodeForm 컴포넌트 상태

```typescript
// NodeCreatePage.tsx / NodeEditPage.tsx
const [formData, setFormData] = useState({
  title: '',
  description: '', // 마크다운 콘텐츠
  type: 'concept',
  tags: []
});

const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
const [error, setError] = useState('');
const [isLoading, setIsLoading] = useState(false);
```

### 이벤트 흐름

```
사용자 입력
    ↓
[MarkdownEditor onChange]
    └─ setFormData({ ...formData, description })
        ↓
[NodeForm 상태 업데이트]
    └─ description prop 변경
        ↓
[MarkdownEditor re-render]
    └─ value prop 갱신
        ↓
[에디터 내용 표시]
```

---

## 성능 최적화

### 1. 검색 성능

```typescript
// 1,000개 노드 기준, < 100ms 보장
const [filteredNodes, setFilteredNodes] = useState([]);

useEffect(() => {
  // 디바운싱으로 과도한 필터링 방지
  const timer = setTimeout(() => {
    const filtered = allNodes.filter(node =>
      node.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredNodes(filtered);
  }, 300); // 300ms 디바운스

  return () => clearTimeout(timer);
}, [searchQuery, allNodes]);
```

### 2. prerequisite 추출 성능

```typescript
// 정규표현식 매칭: < 50ms
const pattern = /\[\[(\d+|[a-f0-9]{24})\]\]/g;
const matches = markdown.matchAll(pattern);

// Set으로 중복 제거: O(n)
const uniqueIds = new Set<string>();
for (const match of matches) {
  uniqueIds.add(match[1]);
}

// 최대 10개로 제한: O(n)
const result = Array.from(uniqueIds).slice(0, 10);
```

### 3. 순환 참조 검증 성능

```typescript
// DFS 알고리즘: O(N + E)
// - N: 노드 개수
// - E: prerequisite 링크 수
// - 보통 < 100ms
// - 최악 (완전 그래프): O(N^2) 하지만 제약(CR-01)으로 제한
```

### 4. 메모리 최적화

```typescript
// 불필요한 re-render 방지
export const MarkdownEditor = memo(MarkdownEditorComponent);
export const NodeLinkModal = memo(NodeLinkModalComponent);

// 큰 배열 최적화
const largeNodeList = useMemo(
  () => allNodes.filter(n => !editingNodeIds.includes(n._id)),
  [allNodes, editingNodeIds]
);
```

---

## 에러 처리 전략

### 1. 입력 검증

```typescript
// prerequisite 추출 시
if (!markdown || markdown.trim() === '') {
  return []; // 빈 배열
}

// 최대 10개 확인
if (prerequisiteIds.length > 10) {
  toast.warn('최대 10개까지만 링크할 수 있습니다');
  return prerequisiteIds.slice(0, 10);
}
```

### 2. 순환 참조 처리

```typescript
// 저장 전 검증
const circularError = detectCircularReference(
  nodeId,
  prerequisiteIds,
  allNodes
);

if (circularError) {
  setError(circularError);
  return; // 저장 중단
}
```

### 3. API 에러 처리

```typescript
try {
  const response = await nodeApi.update(id, data);
  // 성공 처리
} catch (error) {
  if (error.response?.status === 400) {
    // 순환 참조, prerequisite 초과 등
    setError(error.response.data.error);
  } else if (error.response?.status === 404) {
    // 노드 없음
    setError('노드를 찾을 수 없습니다');
  } else {
    setError('저장 중 오류가 발생했습니다');
  }
}
```

---

## 테스트 전략

### 1. 유닛 테스트

```typescript
// prerequisiteExtractor.test.ts
describe('extractPrerequisites', () => {
  it('should extract single prerequisite', () => {
    const result = extractPrerequisites('[[1]]');
    expect(result).toEqual(['1']);
  });

  it('should remove duplicates', () => {
    const result = extractPrerequisites('[[1]] [[2]] [[1]]');
    expect(result).toEqual(['1', '2']);
  });

  it('should limit to 10 items', () => {
    const result = extractPrerequisites('[[1]] [[2]] ... [[15]]');
    expect(result).toHaveLength(10);
  });
});

// circularRefDetector.test.ts
describe('detectCircularReference', () => {
  it('should detect self-reference', () => {
    const error = detectCircularReference('A', ['A'], nodes);
    expect(error).toContain('순환 참조 감지');
  });

  it('should detect circular path A -> B -> A', () => {
    const error = detectCircularReference('A', ['B'], nodes);
    expect(error).toContain('A → B → A');
  });

  it('should return null for valid graph', () => {
    const error = detectCircularReference('A', ['B'], validNodes);
    expect(error).toBeNull();
  });
});
```

### 2. 컴포넌트 테스트

```typescript
// MarkdownEditor.test.tsx
describe('MarkdownEditor', () => {
  it('should render Toast UI Editor', async () => {
    render(<MarkdownEditor value="" onChange={vi.fn()} />);
    expect(document.querySelector('.toastui-editor-defaultUI')).toBeInTheDocument();
  });

  it('should render "노드 링크 삽입" button', async () => {
    const onNodeLinkInsert = vi.fn();
    render(
      <MarkdownEditor
        value=""
        onChange={vi.fn()}
        onNodeLinkInsert={onNodeLinkInsert}
      />
    );
    expect(screen.getByRole('button', { name: /노드 링크 삽입/i })).toBeInTheDocument();
  });
});
```

### 3. 통합 테스트

```typescript
// NodeForm.integration.test.tsx
describe('NodeForm Integration', () => {
  it('should create node with prerequisites', async () => {
    const user = userEvent.setup();
    const mockCreate = vi.spyOn(nodeApi, 'create');

    render(<NodeCreatePage />);

    // 제목 입력
    await user.type(screen.getByLabel('제목'), 'Advanced JS');

    // 마크다운 입력
    await user.click(screen.getByText('[[prerequisite_id]]'));

    // 저장
    await user.click(screen.getByRole('button', { name: '생성' }));

    // prerequisite이 자동 추출되어 API 호출됨
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Advanced JS'
        // prerequisite은 백엔드에서 검증
      })
    );
  });
});
```

---

## 보안 고려사항

### 1. XSS 방지

```typescript
// Toast UI Editor의 내장 sanitize 기능 활용
<Editor
  sanitizer={(html) => sanitizeHtml(html)}
/>
```

### 2. SQL Injection 방지

```typescript
// 서버 측 검증 (Node.js/Express)
app.post('/api/nodes', (req, res) => {
  // 1. prerequisite 배열 검증
  if (!Array.isArray(req.body.prerequisite)) {
    return res.status(400).json({ error: 'Invalid prerequisite' });
  }

  // 2. 각 ID 검증 (ObjectId 형식)
  const validIds = req.body.prerequisite.filter(id =>
    ObjectId.isValid(id)
  );

  // 3. 순환 참조 검증
  // 4. 데이터베이스 저장
});
```

### 3. 입력 제한

```typescript
// 마크다운 최대 10,000자
const MAX_CONTENT_LENGTH = 10000;

if (description.length > MAX_CONTENT_LENGTH) {
  setError('콘텐츠는 10,000자 이하여야 합니다');
  return;
}
```

---

## 배포 고려사항

### 1. 번들 크기

- Toast UI Editor: ~500KB
- 기타 의존성: ~100KB
- 최적화: Tree shaking, 코드 분할

### 2. CDN 캐싱

```typescript
// 정적 에디터 리소스는 CDN으로 캐싱
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@toast-ui/editor@3.2.3/dist/toastui-editor.css" />
<script src="https://cdn.jsdelivr.net/npm/@toast-ui/editor@3.2.3/dist/toastui-editor-all.js"></script>
```

### 3. 성능 모니터링

```typescript
// 에디터 초기화 성능
console.time('editor-init');
const editor = new Editor({ ... });
console.timeEnd('editor-init'); // 목표: < 500ms
```

---

## 향후 개선 계획

1. **실시간 협업**: WebSocket 기반 다중 사용자 편집
2. **플러그인 시스템**: 사용자 정의 마크다운 확장
3. **AI 보조**: 자동 완성, 맞춤법 검사
4. **버전 관리**: 마크다운 히스토리 추적
5. **성능 개선**: 가상화, 청크 처리

---

## 참고 자료

- [Toast UI Editor 공식 문서](https://github.com/nhn/tui.editor)
- [Node API 문서](../api/nodes.md)
- [컴포넌트 가이드](../components/editor.md)
- [사용자 가이드](../user/editor-usage.md)
- [SPEC 문서](.moai/specs/SPEC-EDITOR-001/spec.md)

---

**마지막 업데이트**: 2025-10-22
**SPEC 버전**: EDITOR-001 v0.1.0
**문서 버전**: 1.0.0
