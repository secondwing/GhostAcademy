// @CODE:ROUTE-001:UI | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md | TEST: src/components/common/LoadingSpinner.test.tsx
import './LoadingSpinner.css';

export function LoadingSpinner() {
  return (
    <div className="loading-spinner-container">
      <div className="loading-spinner-wrapper">
        {/* Spinning circle */}
        <div className="loading-spinner-circle"></div>

        {/* Inner circle */}
        <div className="loading-spinner-inner">
          <div className="loading-spinner-dot"></div>
        </div>
      </div>

      <p className="loading-spinner-text">
        Loading...
      </p>
    </div>
  );
}
