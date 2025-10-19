// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/components/common/Header.test.tsx
import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/nodes">Nodes</Link>
      </nav>
    </header>
  );
}
