// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeForm.test.tsx
// @CODE:EDITOR-001:UI | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { nodeFormSchema, type NodeFormData, NODE_TYPES } from '../../schemas/nodeForm';
import { MarkdownEditor } from '../editor/MarkdownEditor';
import { NodeLinkModal } from '../editor/NodeLinkModal';
import { extractPrerequisites } from '../../utils/prerequisiteExtractor';
import { detectCircularReference } from '../../utils/circularRefDetector';
import { nodeApi, type Node } from '../../api/nodeApi';
import './NodeForm.css';

interface NodeFormProps {
  mode: 'create' | 'edit';
  onSubmit: (data: NodeFormData) => Promise<void>;
  initialData?: NodeFormData & { _id?: string }; // EDITOR-001: _id 필드 추가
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [availableNodes, setAvailableNodes] = useState<Node[]>([]);
  const [circularRefError, setCircularRefError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NodeFormData>({
    resolver: zodResolver(nodeFormSchema),
    defaultValues: initialData || { title: '', content: '', type: 'concept', prerequisite: [] },
  });

  const contentValue = watch('content');

  // EDITOR-001: 노드 목록 로드
  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const response = await nodeApi.getAll();
        if (response.data.success) {
          setAvailableNodes(response.data.data.nodes);
        }
      } catch (error) {
        console.error('Failed to fetch nodes:', error);
      }
    };
    fetchNodes();
  }, []);

  // EDITOR-001: 노드 링크 삽입 핸들러
  const handleNodeLinkInsert = () => {
    setIsModalOpen(true);
  };

  // EDITOR-001: 노드 선택 시 [[NODE-ID]] 형식으로 삽입
  const handleNodeSelect = (nodeId: string) => {
    const currentContent = contentValue || '';
    const newContent = currentContent + `[[${nodeId}]]`;
    setValue('content', newContent);
    setIsModalOpen(false);
  };

  // EDITOR-001: 폼 제출 시 prerequisite 추출 및 순환 참조 검증
  const submitHandler = async (data: NodeFormData) => {
    // ER-03: 마크다운에서 [[NODE-ID]] 패턴 추출
    const extractedPrerequisites = extractPrerequisites(data.content || '');

    // ER-04: 순환 참조 검증
    const currentNodeId = initialData?._id || '0';
    const circularError = detectCircularReference(currentNodeId, extractedPrerequisites, availableNodes);

    if (circularError) {
      setCircularRefError(circularError);
      return; // CR-02: 순환 참조 시 저장 중단
    }

    // prerequisite 필드 설정
    const formDataWithPrerequisite = {
      ...data,
      prerequisite: extractedPrerequisites,
    };

    setCircularRefError(null);
    await onSubmit(formDataWithPrerequisite);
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

      {/* 내용 입력 필드 - MarkdownEditor 통합 (EDITOR-001) */}
      <div className="node-form-field">
        <label htmlFor="content" className="node-form-label">
          내용 (선택)
        </label>
        <Controller
          name="content"
          control={control}
          render={({ field }) => (
            <MarkdownEditor
              value={field.value || ''}
              onChange={field.onChange}
              onNodeLinkInsert={handleNodeLinkInsert}
              nodeId={initialData?._id} // IMAGE-001: 이미지 업로드 시 노드 연결
            />
          )}
        />
        {errors.content && (
          <p id="content-error" className="node-form-error-message">
            {errors.content.message}
          </p>
        )}
      </div>

      {/* 타입 선택 필드 */}
      <div className="node-form-field">
        <label htmlFor="type" className="node-form-label">
          타입 *
        </label>
        <select
          id="type"
          {...register('type')}
          aria-invalid={errors.type ? 'true' : 'false'}
          aria-describedby={errors.type ? 'type-error' : undefined}
          className={`node-form-input ${errors.type ? 'node-form-input-error' : ''}`}
        >
          <option value="concept">개념 (Concept)</option>
          <option value="practice">연습 (Practice)</option>
          <option value="quiz">퀴즈 (Quiz)</option>
          <option value="project">프로젝트 (Project)</option>
        </select>
        {errors.type && (
          <p id="type-error" className="node-form-error-message">
            {errors.type.message}
          </p>
        )}
      </div>

      {/* 순환 참조 에러 메시지 (EDITOR-001: CR-02) */}
      {circularRefError && (
        <div className="node-form-error-message node-form-circular-error">
          {circularRefError}
        </div>
      )}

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

      {/* 노드 링크 삽입 모달 (EDITOR-001) */}
      <NodeLinkModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleNodeSelect}
        nodes={availableNodes}
      />
    </form>
  );
}
