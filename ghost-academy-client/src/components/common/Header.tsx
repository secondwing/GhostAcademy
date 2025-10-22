// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/components/common/Header.test.tsx
// @CODE:GRAPH-001:UI | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

export function Header() {
  const location = useLocation();

  const isActive = (path: string) => {
    // 홈은 정확히 일치해야 함
    if (path === '/') {
      return location.pathname === '/';
    }

    // /nodes/graph는 별도로 처리 (지식 그래프)
    if (path === '/nodes/graph') {
      return location.pathname === '/nodes/graph';
    }

    // /nodes는 /nodes/graph를 제외한 /nodes 하위 경로들만
    if (path === '/nodes') {
      return location.pathname === '/nodes' ||
             (location.pathname.startsWith('/nodes/') && !location.pathname.startsWith('/nodes/graph'));
    }

    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="header-logo">
            <svg
              className="header-logo-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              width="32"
              height="32"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <span className="header-logo-text">
              Ghost Academy
            </span>
          </Link>

          {/* Navigation */}
          <nav className="header-nav">
            <Link
              to="/"
              className={`header-nav-link ${
                isActive('/') ? 'header-nav-link-active' : 'header-nav-link-default'
              }`}
            >
              홈
            </Link>
            <Link
              to="/nodes"
              className={`header-nav-link ${
                isActive('/nodes') ? 'header-nav-link-active' : 'header-nav-link-default'
              }`}
            >
              노드
            </Link>
            <Link
              to="/nodes/graph"
              className={`header-nav-link ${
                isActive('/nodes/graph') ? 'header-nav-link-active' : 'header-nav-link-default'
              }`}
            >
              지식 그래프
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
