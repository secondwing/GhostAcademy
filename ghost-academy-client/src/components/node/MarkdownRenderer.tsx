// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// @CODE:IMAGE-001:UI | SPEC: .moai/specs/SPEC-IMAGE-001/spec.md (이미지 크기 조절 지원 - 쿼리 파라미터 방식)
import { marked } from 'marked';
import { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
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
        console.log('[MarkdownRenderer] Starting render, content length:', content?.length);

        let processedContent = content || '';

        // 0. escape된 HTML 복원 (기존 데이터 호환성)
        const hasEscapedHtml = /&(lt|gt|amp|quot|#\d+);/.test(processedContent);
        if (hasEscapedHtml) {
          console.log('[MarkdownRenderer] Detected escaped HTML, unescaping...');
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = processedContent;
          processedContent = tempDiv.textContent || tempDiv.innerText || processedContent;
        }

        // IMAGE-001: 쿼리 파라미터 방식
        // ![image](/api/images/id?width=300) 형식으로 저장되어 있음
        // 서버가 쿼리 파라미터를 읽어 리사이징하므로 클라이언트는 단순 렌더링만 수행

        // 1. marked 기본 설정 + 이미지 렌더러 커스터마이징
        marked.use({
          mangle: false,
          headerIds: false,
          renderer: {
            image(token: any) {
              // marked v16: token 객체 형식 { href, title, text }
              const imageUrl = token.href || '';
              const imageTitle = token.title ? ` title="${token.title}"` : '';
              const imageAlt = token.text || 'image';
              return `<img src="${imageUrl}" alt="${imageAlt}"${imageTitle} />`;
            }
          }
        });

        // 2. marked로 마크다운 파싱
        const rendered = await marked.parse(processedContent, {
          breaks: true,
          gfm: true,
        });

        console.log('[MarkdownRenderer] After marked.parse:', rendered?.substring(0, 300));

        // 3. DOMPurify로 sanitize
        const sanitized = DOMPurify.sanitize(rendered, {
          ALLOWED_TAGS: [
            'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li',
            'blockquote',
            'a', 'img',
            'table', 'thead', 'tbody', 'tr', 'th', 'td',
            'hr'
          ],
          ALLOWED_ATTR: [
            'href', 'target', 'rel',
            'src', 'alt', 'width', 'height', 'style',
            'class'
          ],
        });

        console.log('[MarkdownRenderer] After DOMPurify:', sanitized?.substring(0, 300));

        setHtml(sanitized);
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
