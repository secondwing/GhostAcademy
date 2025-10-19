// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeCreatePage.test.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { NodeForm } from '../components/form/NodeForm';
import { createNode } from '../api/nodes';
import type { NodeFormData } from '../schemas/nodeForm';

/**
 * 노드 생성 페이지
 *
 * 새로운 노드를 생성하는 폼을 표시합니다.
 */
export function NodeCreatePage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: NodeFormData) => {
    try {
      setError(null);
      await createNode(data);
      navigate('/nodes');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다';
      setError(errorMessage);
    }
  };

  const handleCancel = () => {
    navigate('/nodes');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        새 노드 만들기
      </h1>

      {error && (
        <div
          className="mb-4 p-4 text-sm text-red-700 bg-red-100 rounded-md"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm rounded-lg p-6">
        <NodeForm mode="create" onSubmit={handleSubmit} />

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
