// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: src/components/node/NodeEditor.test.tsx
/**
 * NodeEditor Component
 *
 * Markdown 에디터 및 실시간 미리보기 제공
 *
 * @param initialValue - 초기 Markdown 내용
 * @param onSave - 저장 시 호출되는 콜백 함수
 */
import { useState, useEffect } from 'react';
import { marked } from 'marked';

// Marked 보안 설정
marked.setOptions({
  gfm: true, // GitHub Flavored Markdown
  breaks: true, // 줄바꿈 변환
});

interface NodeEditorProps {
  initialValue?: string;
  onSave?: (content: string) => void;
}

const NodeEditor = ({ initialValue = '', onSave }: NodeEditorProps) => {
  const [markdown, setMarkdown] = useState(initialValue);
  const [html, setHtml] = useState('');

  // Markdown → HTML 변환
  useEffect(() => {
    const convertMarkdown = async () => {
      const result = await marked(markdown);
      setHtml(result);
    };
    convertMarkdown();
  }, [markdown]);

  // 수동 저장 핸들러
  const handleSave = () => {
    if (onSave) {
      onSave(markdown);
    }
  };

  return (
    <div className="node-editor" style={{ display: 'flex', gap: '1rem' }}>
      {/* Markdown 에디터 (Monaco는 추후 REFACTOR 단계에서 적용) */}
      <div style={{ flex: 1 }}>
        <textarea
          aria-label="Markdown Editor"
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          style={{
            width: '100%',
            height: '400px',
            padding: '1rem',
            fontFamily: 'monospace',
            fontSize: '14px',
            border: '1px solid #ccc',
            borderRadius: '4px',
          }}
          placeholder="Markdown 입력..."
        />
        {onSave && (
          <button
            onClick={handleSave}
            style={{
              marginTop: '0.5rem',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
            }}
          >
            Save
          </button>
        )}
      </div>

      {/* Markdown 미리보기 */}
      <div
        data-testid="markdown-preview"
        style={{
          flex: 1,
          padding: '1rem',
          border: '1px solid #ccc',
          borderRadius: '4px',
          backgroundColor: '#f9f9f9',
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
};

export default NodeEditor;
