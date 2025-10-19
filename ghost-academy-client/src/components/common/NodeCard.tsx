// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/components/common/NodeCard.test.tsx
import { Link } from 'react-router-dom';
import type { Node } from '../../api/nodeApi';

interface NodeCardProps {
  node: Node;
}

export function NodeCard({ node }: NodeCardProps) {
  return (
    <Link to={`/nodes/${node._id}`} className="node-card">
      <h3>{node.title}</h3>
      <p>Type: {node.type}</p>
      {node.createdAt && (
        <p>Created: {new Date(node.createdAt).toLocaleDateString()}</p>
      )}
    </Link>
  );
}
