// @CODE:EDITOR-001:UI | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md | TEST: tests/components/editor/MarkdownEditor.test.tsx
// @CODE:IMAGE-001:UI | SPEC: .moai/specs/SPEC-IMAGE-001/spec.md
import { useRef, useEffect, useState } from 'react';
import { Editor } from '@toast-ui/react-editor';
import '@toast-ui/editor/dist/toastui-editor.css';
import './MarkdownEditor.css';
import { uploadImage } from '../../api/imageApi';
import { ImageSizeModal } from './ImageSizeModal';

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

  // IMAGE-001: 이미지 업로드 핸들러 (서버 업로드 후 크기 선택 모달 표시)
  const handleImageUpload = async (
    blob: Blob | File,
    callback: (url: string, altText: string) => void
  ) => {
    try {
      // Blob을 File로 변환
      const file = blob instanceof File
        ? blob
        : new File([blob], 'image.png', { type: blob.type });

      // 서버에 업로드
      const response = await uploadImage(file, nodeId);

      if (response.success && response.data) {
        // 성공: 크기 선택 모달 표시
        setUploadedImageUrl(response.data.url);
        setImageCallback(() => callback);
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

  // IMAGE-001: 이미지 크기 선택 확인 핸들러
  const handleSizeConfirm = (imageMarkdown: string) => {
    if (editorRef.current) {
      const editorInstance = editorRef.current.getInstance();

      // HTML 태그인 경우 Markdown 모드로 전환 필요
      const isHtmlTag = imageMarkdown.trim().startsWith('<');

      if (isHtmlTag) {
        // Markdown 모드로 전환
        const currentMode = editorInstance.isMarkdownMode() ? 'markdown' : 'wysiwyg';
        if (currentMode === 'wysiwyg') {
          editorInstance.changeMode('markdown');
        }

        // 현재 마크다운 가져오기
        const currentMarkdown = editorInstance.getMarkdown();
        // 마크다운 끝에 새 이미지 추가 (줄바꿈 2개)
        const newMarkdown = currentMarkdown + '\n\n' + imageMarkdown;
        editorInstance.setMarkdown(newMarkdown);

        // 원래 모드로 복원
        if (currentMode === 'wysiwyg') {
          editorInstance.changeMode('wysiwyg');
        }
      } else {
        // 일반 마크다운은 그대로 삽입
        editorInstance.insertText(imageMarkdown);
      }
    }
    setIsSizeModalOpen(false);
  };

  // IMAGE-001: 이미지 크기 선택 취소 핸들러
  const handleSizeCancel = () => {
    setIsSizeModalOpen(false);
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
          ['table', 'link', 'image'], // IMAGE-001: 이미지 버튼 추가
          ['code', 'codeblock'],
        ]}
        hooks={{
          // IMAGE-001: 이미지 업로드 시 서버로 전송 후 크기 선택 모달 표시
          addImageBlobHook: handleImageUpload,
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
