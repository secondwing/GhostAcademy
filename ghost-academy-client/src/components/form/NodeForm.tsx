// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeForm.test.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { nodeFormSchema, type NodeFormData } from '../../schemas/nodeForm';
import './NodeForm.css';

interface NodeFormProps {
  mode: 'create' | 'edit';
  onSubmit: (data: NodeFormData) => Promise<void>;
  initialData?: NodeFormData;
  onCancel?: () => void;
}

/**
 * 노드 생성/수정 폼 컴포넌트
 *
 * @param mode - 'create' (생성) 또는 'edit' (수정)
 * @param onSubmit - 폼 제출 시 호출되는 콜백
 * @param initialData - 초기 데이터 (수정 모드에서 사용)
 * @param onCancel - 취소 버튼 클릭 시 호출되는 콜백 (선택)
 */
export function NodeForm({ mode, onSubmit, initialData, onCancel }: NodeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NodeFormData>({
    resolver: zodResolver(nodeFormSchema),
    defaultValues: initialData || { title: '', content: '', type: 'concept' },
  });

  const submitHandler = async (data: NodeFormData) => {
    await onSubmit(data);
  };

  const buttonText = mode === 'create' ? '생성' : '수정';
  const loadingText = '저장 중...';

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="node-form">
      {/* 제목 입력 필드 */}
      <div className="node-form-field">
        <label htmlFor="title" className="node-form-label">
          제목 *
        </label>
        <input
          id="title"
          type="text"
          {...register('title')}
          aria-invalid={errors.title ? 'true' : 'false'}
          aria-describedby={errors.title ? 'title-error' : undefined}
          className={`node-form-input ${errors.title ? 'node-form-input-error' : ''}`}
        />
        {errors.title && (
          <p id="title-error" className="node-form-error-message">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* 내용 입력 필드 */}
      <div className="node-form-field">
        <label htmlFor="content" className="node-form-label">
          내용 (선택)
        </label>
        <textarea
          id="content"
          rows={5}
          {...register('content')}
          aria-invalid={errors.content ? 'true' : 'false'}
          aria-describedby={errors.content ? 'content-error' : undefined}
          className={`node-form-textarea ${errors.content ? 'node-form-textarea-error' : ''}`}
        />
        {errors.content && (
          <p id="content-error" className="node-form-error-message">
            {errors.content.message}
          </p>
        )}
      </div>

      {/* 타입 숨김 필드 */}
      <input type="hidden" {...register('type')} />

      {/* 제출 버튼 */}
      <div className="node-form-actions">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost"
          >
            취소
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary"
        >
          {isSubmitting ? loadingText : buttonText}
        </button>
      </div>
    </form>
  );
}
