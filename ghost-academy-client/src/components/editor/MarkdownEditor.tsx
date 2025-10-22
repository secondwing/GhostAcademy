// @CODE:EDITOR-001:UI | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md | TEST: tests/components/editor/MarkdownEditor.test.tsx
import { useRef, useEffect } from 'react';
import { Editor } from '@toast-ui/react-editor';
import '@toast-ui/editor/dist/toastui-editor.css';
import './MarkdownEditor.css';

/**
 * MarkdownEditor Props
 */
interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onNodeLinkInsert?: () => void;
  height?: string;
}

/**
 * Toast UI Editor 기반 마크다운 에디터 컴포넌트
 *
 * SPEC 요구사항:
 * - UR-01: Toast UI Editor를 통해 WYSIWYG 마크다운 편집 기능 제공
 * - UR-03: "노드 링크 삽입" 버튼을 툴바에 제공
 * - ER-05: 에디터 마운트 시 기존 description 값 로드
 * - CR-05: 에디터 높이는 최소 400px, 최대 800px
 *
 * @param value - 에디터 초기값 (마크다운)
 * @param onChange - 에디터 내용 변경 시 호출되는 콜백
 * @param onNodeLinkInsert - "노드 링크 삽입" 버튼 클릭 시 호출되는 콜백
 * @param height - 에디터 높이 (기본값: 500px)
 */
export function MarkdownEditor({
  value,
  onChange,
  onNodeLinkInsert,
  height = '500px',
}: MarkdownEditorProps) {
  const editorRef = useRef<Editor>(null);

  // CR-05: 높이 제약 (최소 400px, 최대 800px)
  const constrainedHeight = (() => {
    const numericHeight = parseInt(height, 10);
    if (numericHeight < 400) return '400px';
    if (numericHeight > 800) return '800px';
    return height;
  })();

  // ER-05: 에디터 마운트 시 기존 값 로드
  useEffect(() => {
    if (editorRef.current) {
      const editorInstance = editorRef.current.getInstance();
      const currentValue = editorInstance.getMarkdown();

      // 값이 다를 때만 업데이트
      if (currentValue !== value) {
        editorInstance.setMarkdown(value);
      }
    }
  }, [value]);

  // 에디터 내용 변경 시 콜백 호출
  const handleChange = () => {
    if (editorRef.current) {
      const editorInstance = editorRef.current.getInstance();
      const markdown = editorInstance.getMarkdown();
      onChange(markdown);
    }
  };

  // "노드 링크 삽입" 버튼 클릭 핸들러
  const handleNodeLinkClick = () => {
    if (onNodeLinkInsert) {
      onNodeLinkInsert();
    }
  };

  return (
    <div className="markdown-editor-wrapper">
      {/* UR-03: "노드 링크 삽입" 버튼 */}
      {onNodeLinkInsert && (
        <div className="markdown-editor-toolbar">
          <button
            type="button"
            onClick={handleNodeLinkClick}
            className="btn btn-ghost markdown-editor-insert-link-btn"
            aria-label="노드 링크 삽입"
          >
            🔗 노드 링크 삽입
          </button>
        </div>
      )}

      {/* UR-01: Toast UI Editor (WYSIWYG 마크다운 편집) */}
      <Editor
        ref={editorRef}
        initialValue={value}
        height={constrainedHeight}
        initialEditType="wysiwyg"
        useCommandShortcut={true}
        hideModeSwitch={false}
        onChange={handleChange}
        toolbarItems={[
          ['heading', 'bold', 'italic', 'strike'],
          ['hr', 'quote'],
          ['ul', 'ol', 'task'],
          ['table', 'link'],
          ['code', 'codeblock'],
        ]}
      />
    </div>
  );
}
