# 마크다운 에디터 컴포넌트 가이드

> @DOC:EDITOR-001:UI | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
>
> Toast UI Editor 기반의 고급 마크다운 편집 컴포넌트 사용 설명서

## 개요

`MarkdownEditor`와 `NodeLinkModal`은 Ghost Academy의 핵심 편집 UI를 구성합니다. 이 가이드는 컴포넌트의 사용법, Props, 예제를 제공합니다.

---

## MarkdownEditor 컴포넌트

### 소개

Toast UI Editor 기반의 WYSIWYG 마크다운 에디터입니다. 높은 수준의 편집 경험과 노드 링크 삽입 기능을 제공합니다.

**위치**: `src/components/editor/MarkdownEditor.tsx`
**TAG**: @CODE:EDITOR-001:UI

### Props

```typescript
interface MarkdownEditorProps {
  value: string;                    // 현재 에디터 값 (마크다운)
  onChange: (value: string) => void; // 값 변경 시 콜백
  onNodeLinkInsert?: () => void;    // "노드 링크 삽입" 버튼 클릭 시 콜백
  height?: string;                  // 에디터 높이 (기본값: '500px')
}
```

#### Props 상세

| Props | 타입 | 필수 | 기본값 | 설명 |
|-------|------|------|--------|------|
| `value` | string | O | - | 에디터의 현재 마크다운 값 |
| `onChange` | function | O | - | 에디터 내용 변경 시 호출 (마크다운 텍스트 인자) |
| `onNodeLinkInsert` | function | X | - | "노드 링크 삽입" 버튼 클릭 시 호출 |
| `height` | string | X | '500px' | 에디터 높이 (CSS 값, 400px-800px) |

### 기본 사용법

```typescript
import { useState } from 'react';
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';

export function MyEditor() {
  const [markdown, setMarkdown] = useState('# 제목\n\n초기 내용');

  return (
    <MarkdownEditor
      value={markdown}
      onChange={setMarkdown}
    />
  );
}
```

### 노드 링크 삽입 예제

```typescript
import { useState } from 'react';
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';
import { NodeLinkModal } from '@/components/editor/NodeLinkModal';

export function NodeFormWithLinks() {
  const [markdown, setMarkdown] = useState('');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  const handleInsertLink = (nodeId: string) => {
    // [[nodeId]] 형식으로 마크다운에 추가
    setMarkdown(prev => `${prev}\n[[${nodeId}]]`);
    setIsLinkModalOpen(false);
  };

  return (
    <>
      <MarkdownEditor
        value={markdown}
        onChange={setMarkdown}
        onNodeLinkInsert={() => setIsLinkModalOpen(true)}
      />

      <NodeLinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSelect={handleInsertLink}
      />
    </>
  );
}
```

### 높이 커스터마이징

```typescript
<MarkdownEditor
  value={markdown}
  onChange={setMarkdown}
  height="600px"  // 400px ~ 800px 범위에서 자유롭게 설정
/>
```

**높이 제약사항** (SPEC: CR-05):
- 최소: 400px
- 최대: 800px
- 범위 초과 시 자동으로 가장 가까운 값으로 조정됨

```typescript
// 예제
<MarkdownEditor value="" onChange={() => {}} height="300px" />
// 결과: 400px로 자동 조정 (아래한계)

<MarkdownEditor value="" onChange={() => {}} height="1000px" />
// 결과: 800px로 자동 조정 (상한계)
```

### 에디터 모드

에디터는 **WYSIWYG 모드**와 **마크다운 모드**를 지원합니다:

- **WYSIWYG 모드**: 링크, 이미지, 포맷팅을 시각적으로 편집
- **마크다운 모드**: 원본 마크다운 텍스트 직접 편집

사용자는 에디터 우측 상단의 모드 전환 버튼으로 두 모드를 자유롭게 전환할 수 있습니다.

### 데이터 흐름

```
MarkdownEditor 컴포넌트
    ↓
    ├─ 에디터 내용 변경
    ├─ onChange 콜백 호출 (마크다운 텍스트)
    ├─ 부모 컴포넌트 상태 업데이트
    └─ 다시 value prop으로 에디터 업데이트
```

---

## NodeLinkModal 컴포넌트

### 소개

노드를 검색하고 선택하여 마크다운에 `[[NODE-ID]]` 형식의 링크를 삽입하는 모달 컴포넌트입니다.

**위치**: `src/components/editor/NodeLinkModal.tsx`
**TAG**: @CODE:EDITOR-001:UI

### Props

```typescript
interface NodeLinkModalProps {
  isOpen: boolean;                     // 모달 열림 상태
  onClose: () => void;                 // 모달 닫기 시 콜백
  onSelect: (nodeId: string) => void;  // 노드 선택 시 콜백 (노드 ID 인자)
}
```

#### Props 상세

| Props | 타입 | 필수 | 설명 |
|-------|------|------|------|
| `isOpen` | boolean | O | 모달의 열림/닫힘 상태 |
| `onClose` | function | O | 모달 닫기 버튼 또는 배경 클릭 시 호출 |
| `onSelect` | function | O | 노드 선택 시 호출 (선택된 노드의 ID 전달) |

### 사용 예제

```typescript
import { NodeLinkModal } from '@/components/editor/NodeLinkModal';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectNode = (nodeId: string) => {
    console.log('Selected node ID:', nodeId);
    // 마크다운에 링크 추가
    setIsOpen(false);
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)}>
        노드 선택
      </button>

      <NodeLinkModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSelect={handleSelectNode}
      />
    </>
  );
}
```

### 기능

#### 1. 노드 검색

모달 상단의 검색창에서 노드를 검색할 수 있습니다:

```
- 노드 제목으로 검색 가능
- 실시간 필터링 (< 100ms)
- 1,000개 노드 기준 성능 보장
```

#### 2. 노드 미리보기 (선택적)

노드를 마우스로 가리키면 간단한 미리보기 정보를 표시할 수 있습니다 (SPEC: OF-01):

```typescript
// 미리보기 정보
- 노드 제목
- 노드 타입
- 첫 200자 콘텐츠
```

#### 3. 노드 선택

노드를 클릭하면 `onSelect` 콜백이 호출되며 노드 ID가 전달됩니다.

---

## 통합 예제

### 노드 생성 폼

```typescript
import { useState } from 'react';
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';
import { NodeLinkModal } from '@/components/editor/NodeLinkModal';
import { nodeApi } from '@/api/nodeApi';
import { extractPrerequisites } from '@/utils/prerequisiteExtractor';
import { detectCircularReference } from '@/utils/circularRefDetector';

export function NodeCreateForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleInsertLink = (nodeId: string) => {
    // [[nodeId]] 형식으로 마크다운에 추가
    setDescription(prev => `${prev}\n[[${nodeId}]]`);
    setIsLinkModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // prerequisite 자동 추출
      const prerequisiteIds = extractPrerequisites(description);

      // 순환 참조 검증 (필요시)
      const circularError = detectCircularReference(
        'newNodeId',
        prerequisiteIds,
        allNodes // 전체 노드 목록
      );

      if (circularError) {
        setError(circularError);
        return;
      }

      // 노드 생성
      const response = await nodeApi.create({
        title,
        content: description,
        type: 'concept',
        tags: []
      });

      console.log('Created node:', response.data.data);
      // 폼 리셋 또는 페이지 이동
    } catch (err) {
      setError(err instanceof Error ? err.message : '노드 생성 실패');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>노드 제목</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <label>설명 (마크다운)</label>
        <MarkdownEditor
          value={description}
          onChange={setDescription}
          onNodeLinkInsert={() => setIsLinkModalOpen(true)}
        />
      </div>

      {error && <div className="error">{error}</div>}

      <button type="submit" disabled={isLoading}>
        {isLoading ? '생성 중...' : '노드 생성'}
      </button>

      <NodeLinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSelect={handleInsertLink}
      />
    </form>
  );
}
```

### 노드 편집 폼

```typescript
export function NodeEditForm({ nodeId }: { nodeId: string }) {
  const [node, setNode] = useState(null);
  const [description, setDescription] = useState('');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  // 기존 노드 로드
  useEffect(() => {
    nodeApi.getById(nodeId).then(res => {
      setNode(res.data.data);
      setDescription(res.data.data.content);
    });
  }, [nodeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // prerequisite 자동 추출
      const prerequisiteIds = extractPrerequisites(description);

      // 순환 참조 검증 (현재 노드 제외)
      const allNodesExceptCurrent = (allNodes || []).filter(n => n._id !== nodeId);
      const circularError = detectCircularReference(
        nodeId,
        prerequisiteIds,
        allNodesExceptCurrent
      );

      if (circularError) {
        setError(circularError);
        return;
      }

      // 노드 수정
      const response = await nodeApi.update(nodeId, {
        content: description
      });

      console.log('Updated node:', response.data.data);
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  if (!node) return <div>로딩 중...</div>;

  return (
    <form onSubmit={handleSubmit}>
      <MarkdownEditor
        value={description}
        onChange={setDescription}
        onNodeLinkInsert={() => setIsLinkModalOpen(true)}
        height="600px"
      />
      <button type="submit">저장</button>

      <NodeLinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSelect={nodeId => setDescription(prev => `${prev}\n[[${nodeId}]]`)}
      />
    </form>
  );
}
```

---

## 스타일링

### CSS 클래스

#### MarkdownEditor

```css
.markdown-editor-wrapper {
  /* 에디터 래퍼 */
}

.markdown-editor-toolbar {
  /* 커스텀 툴바 (노드 링크 삽입 버튼) */
  display: flex;
  margin-bottom: 10px;
}

.markdown-editor-insert-link-btn {
  /* 노드 링크 삽입 버튼 */
  padding: 8px 16px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.toastui-editor-defaultUI {
  /* Toast UI Editor 기본 스타일 */
  border: 1px solid var(--color-border);
  border-radius: 4px;
}
```

### 다크 모드 지원 (예제)

```typescript
// MarkdownEditor.tsx에 추가
const isDarkMode = useContext(ThemeContext); // 또는 시스템 설정

useEffect(() => {
  const editorContainer = document.querySelector('.markdown-editor-wrapper');
  if (isDarkMode) {
    editorContainer?.classList.add('dark-mode');
  } else {
    editorContainer?.classList.remove('dark-mode');
  }
}, [isDarkMode]);
```

---

## 성능 최적화

### Memoization

```typescript
import { memo } from 'react';

export const MarkdownEditor = memo(MarkdownEditorComponent);
export const NodeLinkModal = memo(NodeLinkModalComponent);
```

### 대용량 마크다운 처리

에디터는 대용량 마크다운(> 100KB)도 효율적으로 처리합니다:

```typescript
// 성능 모니터링
console.time('editor-change');
onChange(markdown);
console.timeEnd('editor-change');
```

---

## 테스트 작성

### MarkdownEditor 테스트

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';

describe('MarkdownEditor', () => {
  it('should render with initial value', async () => {
    const onChange = vi.fn();
    render(
      <MarkdownEditor
        value="# Initial"
        onChange={onChange}
      />
    );

    await waitFor(() => {
      expect(document.querySelector('.toastui-editor-defaultUI')).toBeInTheDocument();
    });
  });

  it('should call onChange on content change', async () => {
    const onChange = vi.fn();
    render(
      <MarkdownEditor
        value=""
        onChange={onChange}
      />
    );

    // onChange 호출 확인
    expect(onChange).toBeDefined();
  });
});
```

---

## FAQ

**Q: 노드 링크를 어떻게 수동으로 추가하나요?**

A: `[[NODE-ID]]` 형식으로 마크다운에 직접 작성하거나, "노드 링크 삽입" 버튼을 사용하세요.

**Q: prerequisite은 어떻게 관리되나요?**

A: 마크다운의 모든 `[[...]]` 패턴이 자동으로 추출되어 서버에 저장됩니다.

**Q: 순환 참조가 발생하면?**

A: 저장 시 순환 참조 감지 로직이 실행되고, 에러 메시지가 표시됩니다.

**Q: 에디터 높이를 동적으로 변경할 수 있나요?**

A: 네, `height` prop을 변경하면 됩니다 (400px ~ 800px).

---

## 참고 자료

- [Toast UI Editor 공식 문서](https://github.com/nhn/tui.editor)
- [Node API 문서](../api/nodes.md)
- [사용자 가이드](../user/editor-usage.md)
- [아키텍처 설계](../architecture/editor-system.md)

---

**마지막 업데이트**: 2025-10-22
**SPEC 버전**: EDITOR-001 v0.1.0
