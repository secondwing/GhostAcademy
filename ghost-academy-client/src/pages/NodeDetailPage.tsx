// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/pages/NodeDetailPage.test.tsx
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { nodeApi, type Node } from '../api/nodeApi';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { MarkdownRenderer } from '../components/node/MarkdownRenderer';
import { DeleteConfirmModal } from '../components/form/DeleteConfirmModal';
import './NodeDetailPage.css';

export function NodeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [node, setNode] = useState<Node | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    const fetchNode = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const response = await nodeApi.getById(id);
        setNode(response.data.data);
        setError(null);
        setNotFound(false);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError('노드를 불러오는 중 오류가 발생했습니다.');
          console.error('Failed to fetch node:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchNode();
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;

    try {
      await nodeApi.delete(id);
      navigate('/nodes');
    } catch (err) {
      console.error('Failed to delete node:', err);
      setError('노드 삭제 중 오류가 발생했습니다.');
      setIsDeleteModalOpen(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (notFound) {
    return (
      <div className="not-found-message">
        <h2>노드를 찾을 수 없습니다</h2>
        <p>요청하신 노드가 존재하지 않습니다.</p>
        <Link to="/nodes">목록으로 돌아가기</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-message">
        <p>{error}</p>
        <Link to="/nodes">목록으로 돌아가기</Link>
      </div>
    );
  }

  if (!node) {
    return null;
  }

  return (
    <div className="node-detail-page">
      <div className="page-header">
        <Link to="/nodes" className="back-link">
          ← 목록으로
        </Link>
        <h1>{node.title}</h1>
        <div className="node-meta">
          <span className="node-type">Type: {node.type}</span>
          {node.createdAt && (
            <span className="node-date">
              Created: {new Date(node.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
        <div className="action-buttons">
          <Link to={`/nodes/${id}/edit`} className="btn btn-secondary btn-sm">
            수정
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setIsDeleteModalOpen(true)}
          >
            삭제
          </button>
        </div>
      </div>
      <div className="node-content">
        <MarkdownRenderer content={node.content || ''} />
      </div>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        nodeName={node.title}
      />
    </div>
  );
}
