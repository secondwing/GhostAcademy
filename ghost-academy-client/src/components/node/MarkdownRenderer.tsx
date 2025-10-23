// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// @CODE:IMAGE-001:UI | SPEC: .moai/specs/SPEC-IMAGE-001/spec.md (이미지 크기 조절 지원)
import { marked } from 'marked';
import { useEffect, useState } from 'react';
import './MarkdownRenderer.css';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * 마크다운 렌더링 전용 컴포넌트
 *
 * 읽기 전용으로 마크다운 콘텐츠를 HTML로 렌더링합니다.
 */
export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const [html, setHtml] = useState('');

  useEffect(() => {
    const renderMarkdown = async () => {
      try {
        // IMAGE-001: HTML 태그 허용 (이미지 크기 조절)
        marked.setOptions({
          breaks: true,
          gfm: true,
        });
        const rendered = await marked.parse(content || '');
        setHtml(rendered);
      } catch (error) {
        console.error('Failed to render markdown:', error);
        setHtml('<p>마크다운 렌더링 중 오류가 발생했습니다.</p>');
      }
    };

    renderMarkdown();
  }, [content]);

  if (!content) {
    return (
      <div className={`markdown-renderer empty ${className}`}>
        <p className="empty-message">내용이 없습니다.</p>
      </div>
    );
  }

  return (
    <div
      className={`markdown-renderer ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
