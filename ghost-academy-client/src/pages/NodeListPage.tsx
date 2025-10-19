// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/pages/NodeListPage.test.tsx
import { useEffect, useState } from 'react';
import { nodeApi, type Node } from '../api/nodeApi';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { NodeCard } from '../components/common/NodeCard';

export function NodeListPage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        setLoading(true);
        const response = await nodeApi.getAll();
        setNodes(response.data.nodes);
        setError(null);
      } catch (err) {
        setError('노드 목록을 불러오는 중 오류가 발생했습니다.');
        console.error('Failed to fetch nodes:', err);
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
      <div className="error-message">
        <p>{error}</p>
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="empty-message">
        <p>노드가 없습니다. 첫 번째 노드를 만들어보세요!</p>
      </div>
    );
  }

  return (
    <div className="node-list-page">
      <h1>노드 목록</h1>
      <div className="node-list">
        {nodes.map((node) => (
          <NodeCard key={node._id} node={node} />
        ))}
      </div>
    </div>
  );
}
