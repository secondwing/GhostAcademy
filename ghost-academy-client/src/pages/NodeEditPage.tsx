// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeEditPage.test.tsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NodeForm } from '../components/form/NodeForm';
import { nodeApi } from '../api/nodeApi';
import type { NodeFormData } from '../schemas/nodeForm';
import './NodeEditPage.css';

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
        const response = await nodeApi.getById(id);
        const node = response.data.data;
        setNodeData({
          _id: node._id,
          title: node.title,
          content: node.content || '',
          type: node.type || 'note',
          prerequisite: node.prerequisite || [],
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
      console.log('[NodeEditPage] Submitting data:', {
        title: data.title,
        contentLength: data.content?.length,
        contentPreview: data.content?.substring(0, 200)
      });
      await nodeApi.update(id, data);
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

  if (isLoading) {
    return (
      <div className="node-edit-page-container">
        <div className="node-edit-loading">
          <p>로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error && !nodeData) {
    return (
      <div className="node-edit-error-container">
        <div className="node-edit-error-alert" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="node-edit-page-container">
      <div className="node-edit-header">
        <h1>노드 수정</h1>
      </div>

      {error && (
        <div className="node-edit-error-message" role="alert">
          {error}
        </div>
      )}

      <div className="node-edit-card">
        {nodeData && (
          <NodeForm
            mode="edit"
            onSubmit={handleSubmit}
            initialData={nodeData}
            onCancel={handleCancel}
          />
        )}
      </div>
    </div>
  );
}
