// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/pages/NotFoundPage.test.tsx
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <h2>페이지를 찾을 수 없습니다</h2>
      <p>요청하신 페이지가 존재하지 않습니다.</p>
      <Link to="/" className="primary-button">
        홈으로 돌아가기
      </Link>
    </div>
  );
}
