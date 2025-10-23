// @CODE:EDITOR-001:UI | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md | TEST: tests/components/editor/MarkdownEditor.test.tsx
// @CODE:IMAGE-001:UI | SPEC: .moai/specs/SPEC-IMAGE-001/spec.md
import { useRef, useEffect, useState } from 'react';
import { Editor } from '@toast-ui/react-editor';
import '@toast-ui/editor/dist/toastui-editor.css';
import './MarkdownEditor.css';
import { uploadImage } from '../../api/imageApi';
import { ImageSizeModal } from './ImageSizeModal';
import DOMPurify from 'dompurify';

/**
 * MarkdownEditor Props
 */
interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onNodeLinkInsert?: () => void;
  height?: string;
  nodeId?: string; // 이미지 업로드 시 노드 연결용 (IMAGE-001)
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
  nodeId,
}: MarkdownEditorProps) {
  const editorRef = useRef<Editor>(null);

  // IMAGE-001: 이미지 크기 선택 모달 상태
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [imageCallback, setImageCallback] = useState<((url: string, altText: string) => void) | null>(null);
  const [isResizeMode, setIsResizeMode] = useState(false); // true: 크기 변경, false: 새 이미지 삽입

  // IMAGE-001: 크기 조절된 이미지가 포함된 경우 확인
  // 새 형식: ![image](url "width:300")
  // 구 형식: <img src="..." style="width: 300px">
  const hasResizedImage = /!\[.*?\]\(.*?\s+"(width|height):/i.test(value) ||
                          /<img\s+[^>]*style=["'][^"']*["'][^>]*>/i.test(value);
  const initialEditType = 'wysiwyg'; // 항상 WYSIWYG로 시작 (새 형식은 모드 전환 시에도 보존됨)

  console.log('[MarkdownEditor] Initial value has resized image:', hasResizedImage);
  console.log('[MarkdownEditor] Starting in mode:', initialEditType);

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

      // IMAGE-001: Toast UI Editor의 내부 sanitizer 설정 변경
      // 에디터 인스턴스의 sanitizer를 직접 우회
      try {
        const editorEl = editorInstance as any;
        if (editorEl.wwEditor && editorEl.wwEditor.sanitizer) {
          // WYSIWYG 에디터의 sanitizer를 DOMPurify로 교체
          editorEl.wwEditor.sanitizer = (html: string) => {
            return DOMPurify.sanitize(html, {
              ALLOWED_TAGS: [
                'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre',
                'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                'ul', 'ol', 'li', 'blockquote',
                'a', 'img',
                'table', 'thead', 'tbody', 'tr', 'th', 'td',
                'hr', 'div', 'span'
              ],
              ALLOWED_ATTR: [
                'href', 'target', 'rel',
                'src', 'alt', 'width', 'height', 'style',
                'class', 'id'
              ],
              KEEP_CONTENT: true,
            });
          };
          console.log('[MarkdownEditor] Custom sanitizer applied');
        }
      } catch (error) {
        console.warn('[MarkdownEditor] Failed to override sanitizer:', error);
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

  // IMAGE-001: "이미지 크기 변경" 버튼 클릭 핸들러 (쿼리 파라미터 방식)
  const handleResizeImageClick = () => {
    if (!editorRef.current) return;

    const editorInstance = editorRef.current.getInstance();
    const markdown = editorInstance.getMarkdown();

    console.log('[MarkdownEditor] Resize image clicked');

    // 이미지 찾기: ![alt](/api/images/id?width=300) 형식
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const images = Array.from(markdown.matchAll(imageRegex));

    console.log('[MarkdownEditor] Found images:', images.length);

    if (images.length === 0) {
      alert('문서에 이미지가 없습니다.');
      return;
    }

    if (images.length > 1) {
      alert(`문서에 ${images.length}개의 이미지가 있습니다.\n\n향후 업데이트에서 선택 기능이 추가될 예정입니다.\n현재는 첫 번째 이미지만 변경할 수 있습니다.`);
    }

    // 첫 번째 이미지 처리
    const match = images[0];
    const imageUrl = match[2]; // URL (쿼리 파라미터 포함 가능)
    const oldImageMarkdown = match[0]; // 전체 ![...](...)

    console.log('[MarkdownEditor] Found image:', imageUrl);

    // 크기 변경 모달 열기
    setUploadedImageUrl(imageUrl);
    setIsResizeMode(true); // 크기 변경 모드
    setIsSizeModalOpen(true);

    // 크기 확인 시 기존 이미지 URL 교체
    setImageCallback(() => (newImageUrl: string) => {
      // 새 Markdown 생성: ![image](newUrl)
      const newImageMarkdown = `![image](${newImageUrl})`;
      const newMarkdown = markdown.replace(oldImageMarkdown, newImageMarkdown);
      editorInstance.setMarkdown(newMarkdown);
      onChange(newMarkdown);
      console.log('[MarkdownEditor] Image URL updated:', {
        old: imageUrl,
        new: newImageUrl
      });
    });
  };

  // IMAGE-001: 이미지 업로드 핸들러 (서버 업로드 후 크기 선택 모달 표시)
  const handleImageUpload = async (
    blob: Blob | File,
    callback: (url: string, altText: string) => void
  ) => {
    try {
      console.log('[MarkdownEditor] Image upload started');

      // Blob을 File로 변환
      const file = blob instanceof File
        ? blob
        : new File([blob], 'image.png', { type: blob.type });

      // 서버에 업로드
      const response = await uploadImage(file, nodeId);
      console.log('[MarkdownEditor] Upload response:', response);

      if (response.success && response.data) {
        // 성공: 크기 선택 모달 표시
        console.log('[MarkdownEditor] Opening size modal with URL:', response.data.url);
        setUploadedImageUrl(response.data.url);
        setImageCallback(() => callback); // Toast UI callback 저장
        setIsResizeMode(false); // 새 이미지 삽입 모드
        setIsSizeModalOpen(true);
      } else {
        console.error('Image upload failed:', response.error);
        alert('이미지 업로드에 실패했습니다: ' + (response.error?.message || '알 수 없는 오류'));
      }
    } catch (error) {
      console.error('Image upload error:', error);
      alert('이미지 업로드 중 오류가 발생했습니다.');
    }

    // false 반환: Toast UI의 기본 동작(base64) 방지
    return false;
  };

  // IMAGE-001: 이미지 크기 선택 확인 핸들러 (쿼리 파라미터 방식)
  const handleSizeConfirm = (imageUrl: string) => {
    console.log('[MarkdownEditor] Size confirm clicked, imageUrl:', imageUrl);
    console.log('[MarkdownEditor] isResizeMode:', isResizeMode);

    if (isResizeMode) {
      // 크기 변경 모드: imageCallback 실행하여 Markdown 교체
      console.log('[MarkdownEditor] Resize mode - updating Markdown with new URL');
      if (imageCallback) {
        imageCallback(imageUrl, ''); // URL만 전달 (altText 무시)
      }
      setImageCallback(null);
      setIsResizeMode(false);
      setIsSizeModalOpen(false);
      return;
    }

    // 새 이미지 삽입 모드: Toast UI callback 사용
    if (imageCallback) {
      console.log('[MarkdownEditor] Insert mode - using Toast UI callback with URL:', imageUrl);
      // Toast UI callback은 (url, altText) 형식을 기대함
      // Toast UI가 자동으로 ![altText](url) 형식으로 변환
      imageCallback(imageUrl, 'image');
      setImageCallback(null);
      setIsSizeModalOpen(false);
      console.log('[MarkdownEditor] Image inserted via Toast UI callback');
      return;
    }

    // fallback: 직접 삽입 (이 경로는 일반적으로 도달하지 않음)
    console.warn('[MarkdownEditor] Fallback: inserting directly');
    if (editorRef.current) {
      const editorInstance = editorRef.current.getInstance();
      const currentContent = editorInstance.getMarkdown();
      const imageMarkdown = `![image](${imageUrl})`;
      const newContent = currentContent + '\n\n' + imageMarkdown + '\n\n';
      editorInstance.setMarkdown(newContent);
      setTimeout(() => {
        if (editorRef.current) {
          const verifyContent = editorRef.current.getInstance().getMarkdown();
          onChange(verifyContent);
        }
      }, 100);
    }
    setIsSizeModalOpen(false);
  };

  // IMAGE-001: 이미지 크기 선택 취소 핸들러
  const handleSizeCancel = () => {
    setImageCallback(null);
    setIsResizeMode(false);
    setIsSizeModalOpen(false);
  };

  return (
    <div className="markdown-editor-wrapper">
      {/* UR-03: "노드 링크 삽입" 버튼 + IMAGE-001: "이미지 크기 변경" 버튼 */}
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
          <button
            type="button"
            onClick={handleResizeImageClick}
            className="btn btn-ghost markdown-editor-resize-image-btn"
            aria-label="이미지 크기 변경"
            title="문서에 있는 이미지의 크기를 변경합니다. (Markdown 모드 전용)"
          >
            🖼️ 이미지 크기 변경
          </button>
        </div>
      )}

      {/* UR-01: Toast UI Editor (WYSIWYG 마크다운 편집) */}
      <Editor
        ref={editorRef}
        initialValue={value}
        height={constrainedHeight}
        initialEditType={initialEditType}
        useCommandShortcut={true}
        hideModeSwitch={false}
        onChange={handleChange}
        toolbarItems={[
          ['heading', 'bold', 'italic', 'strike'],
          ['hr', 'quote'],
          ['ul', 'ol', 'task'],
          ['table', 'link', 'image'], // IMAGE-001: 이미지 버튼 추가
          ['code', 'codeblock'],
        ]}
        hooks={{
          // IMAGE-001: 이미지 업로드 시 서버로 전송 후 크기 선택 모달 표시
          addImageBlobHook: handleImageUpload,
        }}
        customHTMLSanitizer={(html) => {
          // IMAGE-001: DOMPurify로 img 태그의 width, height, style 속성 명시적 허용
          return DOMPurify.sanitize(html, {
            ALLOWED_TAGS: [
              'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre',
              'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
              'ul', 'ol', 'li', 'blockquote',
              'a', 'img',
              'table', 'thead', 'tbody', 'tr', 'th', 'td',
              'hr', 'div', 'span'
            ],
            ALLOWED_ATTR: [
              'href', 'target', 'rel',
              'src', 'alt', 'width', 'height', 'style',
              'class', 'id'
            ],
            KEEP_CONTENT: true,
          });
        }}
      />

      {/* IMAGE-001: 이미지 크기 선택 모달 */}
      <ImageSizeModal
        isOpen={isSizeModalOpen}
        imageUrl={uploadedImageUrl}
        onConfirm={handleSizeConfirm}
        onCancel={handleSizeCancel}
      />
    </div>
  );
}
