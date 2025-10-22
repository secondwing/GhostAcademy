// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/pages/NodeListPage.test.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { nodeApi, type Node } from '../api/nodeApi';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { NodeCard } from '../components/common/NodeCard';
import './NodeListPage.css';

export function NodeListPage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        setLoading(true);
        const response = await nodeApi.getAll();
        setNodes(response.data.data.nodes);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch nodes:', err);
        setError('노드 목록을 불러오는 중 오류가 발생했습니다. Backend 서버가 실행 중인지 확인하세요.');
      } finally {
        setLoading(false);
      }
    };

    fetchNodes();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="node-list-page-container">
        <div className="node-list-header">
          <div className="node-list-header-info">
            <h1>노드 목록</h1>
          </div>
          <Link to="/nodes/create" className="node-list-create-btn">
            <svg className="node-list-create-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            새 노드 만들기
          </Link>
        </div>
        <div className="node-list-error">
          <div className="node-list-error-content">
            <div className="node-list-error-icon-wrapper">
              <svg className="node-list-error-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="node-list-error-message">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!nodes || nodes.length === 0) {
    return (
      <div className="node-list-page-container">
        <div className="node-list-empty">
          <svg
            className="node-list-empty-icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h2>노드가 없습니다</h2>
          <p>
            첫 번째 노드를 만들어 학습 여정을 시작하세요!
          </p>
          <Link to="/nodes/create" className="node-list-empty-btn">
            <svg className="node-list-empty-btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            새 노드 만들기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="node-list-page-container">
      <div className="node-list-header">
        <div className="node-list-header-info">
          <h1>노드 목록</h1>
          <p>총 {nodes.length}개의 노드</p>
        </div>
        <Link to="/nodes/create" className="node-list-create-btn">
          <svg className="node-list-create-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          새 노드 만들기
        </Link>
      </div>
      <div className="node-list-grid">
        {nodes.map((node) => (
          <NodeCard key={node._id} node={node} />
        ))}
      </div>
    </div>
  );
}
