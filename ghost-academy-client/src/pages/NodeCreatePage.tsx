// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: NodeCreatePage.test.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { NodeForm } from '../components/form/NodeForm';
import { nodeApi } from '../api/nodeApi';
import type { NodeFormData } from '../schemas/nodeForm';
import './NodeCreatePage.css';

/**
 * 노드 생성 페이지
 *
 * 새로운 노드를 생성하는 폼을 표시합니다.
 */
export function NodeCreatePage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: NodeFormData) => {
    try {
      setError(null);
      await nodeApi.create(data);
      navigate('/nodes');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다';
      setError(errorMessage);
    }
  };

  const handleCancel = () => {
    navigate('/nodes');
  };

  return (
    <div className="node-create-page-container">
      {/* Header */}
      <div className="node-create-header">
        <Link to="/nodes" className="node-create-back-link">
          <svg className="node-create-back-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          목록으로 돌아가기
        </Link>
        <h1>새 노드 만들기</h1>
        <p>학습 노드를 생성하여 지식을 체계적으로 관리하세요</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="node-create-error" role="alert">
          <div className="node-create-error-content">
            <div className="node-create-error-icon-wrapper">
              <svg className="node-create-error-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="node-create-error-message">
              <p>{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form Card */}
      <div className="node-create-form-card">
        <div className="node-create-form-content">
          <NodeForm mode="create" onSubmit={handleSubmit} />

          <div className="node-create-form-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="btn btn-ghost"
            >
              취소
            </button>
          </div>
        </div>
      </div>

      {/* Help Text */}
      <div className="node-create-help">
        <p>Tip: 제목은 필수이며, 내용은 선택사항입니다.</p>
      </div>
    </div>
  );
}
