// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeForm.test.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { nodeFormSchema, type NodeFormData } from '../../schemas/nodeForm';

interface NodeFormProps {
  mode: 'create' | 'edit';
  onSubmit: (data: NodeFormData) => Promise<void>;
  initialData?: NodeFormData;
}

/**
 * 노드 생성/수정 폼 컴포넌트
 *
 * @param mode - 'create' (생성) 또는 'edit' (수정)
 * @param onSubmit - 폼 제출 시 호출되는 콜백
 * @param initialData - 초기 데이터 (수정 모드에서 사용)
 */
export function NodeForm({ mode, onSubmit, initialData }: NodeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NodeFormData>({
    resolver: zodResolver(nodeFormSchema),
    defaultValues: initialData || { name: '', description: '' },
  });

  const submitHandler = async (data: NodeFormData) => {
    await onSubmit(data);
  };

  const buttonText = mode === 'create' ? '생성' : '수정';
  const loadingText = '저장 중...';

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-6">
      {/* 노드명 입력 필드 */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          노드명 *
        </label>
        <input
          id="name"
          type="text"
          {...register('name')}
          aria-invalid={errors.name ? 'true' : 'false'}
          aria-describedby={errors.name ? 'name-error' : undefined}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.name && (
          <p id="name-error" className="mt-1 text-sm text-red-600">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* 설명 입력 필드 */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          설명 (선택)
        </label>
        <textarea
          id="description"
          rows={3}
          {...register('description')}
          aria-invalid={errors.description ? 'true' : 'false'}
          aria-describedby={errors.description ? 'description-error' : undefined}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.description && (
          <p id="description-error" className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* 제출 버튼 */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? loadingText : buttonText}
        </button>
      </div>
    </form>
  );
}
