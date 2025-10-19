// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/pages/HomePage.test.tsx
import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="home-page">
      <h1>Ghost Academy</h1>
      <p>학습 노드 시스템으로 지식을 체계적으로 관리하세요</p>
      <Link to="/nodes" className="primary-button">
        노드 목록 보기
      </Link>
    </div>
  );
}
