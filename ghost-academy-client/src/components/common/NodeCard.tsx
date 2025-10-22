// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/components/common/NodeCard.test.tsx
import { Link } from 'react-router-dom';
import type { Node } from '../../api/nodeApi';
import './NodeCard.css';

interface NodeCardProps {
  node: Node;
}

const typeBadgeClasses: Record<string, string> = {
  concept: 'node-card-badge-concept',
  practice: 'node-card-badge-practice',
  quiz: 'node-card-badge-quiz',
  project: 'node-card-badge-project',
};

const typeLabels: Record<string, string> = {
  concept: '개념',
  practice: '실습',
  quiz: '퀴즈',
  project: '프로젝트',
};

export function NodeCard({ node }: NodeCardProps) {
  const badgeClass = typeBadgeClasses[node.type] || 'node-card-badge-concept';
  const typeLabel = typeLabels[node.type] || node.type;

  return (
    <Link
      to={`/nodes/${node._id}`}
      className="node-card"
    >
      <div className="node-card-content">
        <div className="node-card-main">
          <h3 className="node-card-title">
            {node.title}
          </h3>
          {node.content && (
            <p className="node-card-description">
              {node.content}
            </p>
          )}
        </div>
        <svg
          className="node-card-arrow"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>

      <div className="node-card-meta">
        <span className={`node-card-badge ${badgeClass}`}>
          {typeLabel}
        </span>
        {node.createdAt && (
          <span className="node-card-date">
            <svg className="node-card-date-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(node.createdAt).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        )}
      </div>
    </Link>
  );
}
