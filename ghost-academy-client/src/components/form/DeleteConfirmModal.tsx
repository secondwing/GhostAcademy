// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: DeleteConfirmModal.test.tsx
import { useEffect, useState } from 'react';
import './DeleteConfirmModal.css';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  nodeName: string;
}

/**
 * 삭제 확인 모달 컴포넌트
 *
 * @param isOpen - 모달 열림 상태
 * @param onClose - 모달 닫기 콜백
 * @param onConfirm - 삭제 확정 콜백
 * @param nodeName - 삭제할 노드 이름
 */
export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  nodeName,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  // ESC 키 리스너
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // 배경 스크롤 비활성화
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      data-testid="modal-backdrop"
      className="delete-modal-backdrop"
      onClick={handleBackdropClick}
    >
      <div
        className="delete-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h2 id="modal-title" className="delete-modal-title">
          정말 삭제하시겠습니까?
        </h2>
        <p className="delete-modal-message">
          <span className="node-name">{nodeName}</span>
          {' 노드를 삭제하면 복구할 수 없습니다.'}
        </p>

        <div className="delete-modal-actions">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="btn btn-ghost"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="btn btn-danger"
          >
            {isDeleting ? '삭제 중...' : '삭제'}
          </button>
        </div>
      </div>
    </div>
  );
}
