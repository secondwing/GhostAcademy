// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeEditPage.test.tsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NodeForm } from '../components/form/NodeForm';
import { DeleteConfirmModal } from '../components/form/DeleteConfirmModal';
import { getNode, updateNode, deleteNode } from '../api/nodes';
import type { NodeFormData } from '../schemas/nodeForm';

/**
 * 노드 수정 페이지
 *
 * 기존 노드를 수정하거나 삭제하는 페이지입니다.
 */
export function NodeEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [nodeData, setNodeData] = useState<NodeFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // 노드 데이터 로딩
  useEffect(() => {
    const loadNode = async () => {
      if (!id) {
        setError('노드 ID가 없습니다');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const node = await getNode(Number(id));
        setNodeData({
          name: node.name,
          description: node.description || '',
        });
        setError(null);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : '노드 데이터를 불러올 수 없습니다';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadNode();
  }, [id]);

  const handleSubmit = async (data: NodeFormData) => {
    if (!id) return;

    try {
      setError(null);
      await updateNode(Number(id), data);
      navigate('/nodes');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다';
      setError(errorMessage);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteNode(Number(id));
      navigate('/nodes');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '노드 삭제에 실패했습니다';
      setError(errorMessage);
      setIsDeleteModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error && !nodeData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div
          className="p-4 text-sm text-red-700 bg-red-100 rounded-md"
          role="alert"
        >
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">노드 수정</h1>

      {error && (
        <div
          className="mb-4 p-4 text-sm text-red-700 bg-red-100 rounded-md"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm rounded-lg p-6">
        {nodeData && (
          <NodeForm
            mode="edit"
            onSubmit={handleSubmit}
            initialData={nodeData}
          />
        )}

        <div className="mt-6 flex justify-between">
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            삭제
          </button>
        </div>
      </div>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        nodeName={nodeData?.name || ''}
      />
    </div>
  );
}
