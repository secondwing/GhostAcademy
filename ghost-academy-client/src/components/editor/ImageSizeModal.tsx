// @CODE:IMAGE-001:UI | SPEC: .moai/specs/SPEC-IMAGE-001/spec.md
import { useState } from 'react';
import './ImageSizeModal.css';

interface ImageSizeModalProps {
  isOpen: boolean;
  imageUrl: string;
  onConfirm: (imageUrl: string) => void; // URL만 반환
  onCancel: () => void;
}

type SizePreset = 'small' | 'medium' | 'large' | 'original' | 'custom';

const SIZE_PRESETS: Record<SizePreset, { label: string; width: number | null }> = {
  small: { label: '작게 (300px)', width: 300 },
  medium: { label: '중간 (600px)', width: 600 },
  large: { label: '크게 (900px)', width: 900 },
  original: { label: '원본 크기', width: null },
  custom: { label: '직접 입력', width: null },
};

/**
 * 이미지 크기 선택 모달
 *
 * 이미지 업로드 후 크기를 선택할 수 있는 모달 컴포넌트
 */
export function ImageSizeModal({ isOpen, imageUrl, onConfirm, onCancel }: ImageSizeModalProps) {
  const [selectedSize, setSelectedSize] = useState<SizePreset>('medium');
  const [customWidth, setCustomWidth] = useState<string>('');
  const [customHeight, setCustomHeight] = useState<string>('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    console.log('[ImageSizeModal] handleConfirm called');
    console.log('[ImageSizeModal] selectedSize:', selectedSize);
    console.log('[ImageSizeModal] imageUrl:', imageUrl);

    // IMAGE-001: imageUrl에서 기본 URL 추출 (쿼리 파라미터 제거)
    // 형식: /api/images/{imageId} 또는 http://localhost:3000/api/images/{imageId}?width=300
    const baseUrlMatch = imageUrl.match(/^([^?]+)/);
    const baseUrl = baseUrlMatch ? baseUrlMatch[1] : imageUrl;

    let finalUrl = baseUrl;

    if (selectedSize === 'original') {
      // 원본 크기: 쿼리 파라미터 없음
      finalUrl = baseUrl;
    } else if (selectedSize === 'custom') {
      // 커스텀 크기: 쿼리 파라미터 추가
      const params = new URLSearchParams();
      if (customWidth) params.append('width', customWidth);
      if (customHeight) params.append('height', customHeight);
      finalUrl = `${baseUrl}?${params.toString()}`;
    } else {
      // 프리셋 크기: width 쿼리 파라미터 추가
      const width = SIZE_PRESETS[selectedSize].width;
      if (width) {
        finalUrl = `${baseUrl}?width=${width}`;
      }
    }

    console.log('[ImageSizeModal] Generated URL with query params:', finalUrl);

    onConfirm(finalUrl);
    resetState();
  };

  const handleCancel = () => {
    onCancel();
    resetState();
  };

  const resetState = () => {
    setSelectedSize('medium');
    setCustomWidth('');
    setCustomHeight('');
  };

  return (
    <div className="image-size-modal-overlay" onClick={handleCancel}>
      <div className="image-size-modal" onClick={(e) => e.stopPropagation()}>
        <div className="image-size-modal-header">
          <h3>이미지 크기 선택</h3>
          <button
            type="button"
            className="image-size-modal-close"
            onClick={handleCancel}
            aria-label="닫기"
          >
            ×
          </button>
        </div>

        <div className="image-size-modal-body">
          {/* 미리보기 */}
          <div className="image-size-preview">
            <img src={imageUrl} alt="preview" />
          </div>

          {/* 크기 선택 */}
          <div className="image-size-options">
            <label className="image-size-label">크기 선택</label>

            {(Object.keys(SIZE_PRESETS) as SizePreset[]).map((preset) => (
              <label key={preset} className="image-size-option">
                <input
                  type="radio"
                  name="size"
                  value={preset}
                  checked={selectedSize === preset}
                  onChange={() => setSelectedSize(preset)}
                />
                <span>{SIZE_PRESETS[preset].label}</span>
              </label>
            ))}

            {/* 커스텀 크기 입력 */}
            {selectedSize === 'custom' && (
              <div className="image-size-custom">
                <div className="image-size-input-group">
                  <label htmlFor="custom-width">너비 (px)</label>
                  <input
                    id="custom-width"
                    type="number"
                    placeholder="예: 500"
                    value={customWidth}
                    onChange={(e) => setCustomWidth(e.target.value)}
                  />
                </div>
                <div className="image-size-input-group">
                  <label htmlFor="custom-height">높이 (px, 선택)</label>
                  <input
                    id="custom-height"
                    type="number"
                    placeholder="비율 유지"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="image-size-modal-footer">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleCancel}
          >
            취소
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleConfirm}
          >
            삽입
          </button>
        </div>
      </div>
    </div>
  );
}
