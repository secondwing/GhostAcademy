// @CODE:EDITOR-001:UI | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md | TEST: tests/components/editor/NodeLinkModal.test.tsx
import { useState, useEffect } from 'react';
import Modal from 'react-modal';
import type { Node } from '../../api/nodeApi';
import './NodeLinkModal.css';

/**
 * NodeLinkModal Props
 */
interface NodeLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (nodeId: string) => void;
  nodes: Node[];
}

/**
 * 노드 링크 삽입 모달 컴포넌트
 *
 * SPEC 요구사항:
 * - ER-01: "노드 링크 삽입" 버튼 클릭 시 노드 검색 모달 표시
 * - ER-02: 노드 선택 시 [[NODE-ID]] 형식의 링크 삽입
 * - SR-03: 모달이 열려 있을 때 검색어로 노드 필터링
 *
 * @param isOpen - 모달 열림 상태
 * @param onClose - 모달 닫기 콜백
 * @param onSelect - 노드 선택 시 호출되는 콜백 (nodeId 전달)
 * @param nodes - 표시할 노드 목록
 */
export function NodeLinkModal({ isOpen, onClose, onSelect, nodes }: NodeLinkModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNodes, setFilteredNodes] = useState<Node[]>(nodes);

  // SR-03: 검색어로 노드 필터링
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredNodes(nodes);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = nodes.filter((node) =>
        node.title.toLowerCase().includes(query)
      );
      setFilteredNodes(filtered);
    }
  }, [searchQuery, nodes]);

  // 모달이 열릴 때마다 검색어 초기화
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  // 노드 선택 핸들러
  const handleNodeSelect = (nodeId: string) => {
    onSelect(nodeId);
    onClose();
  };

  // ESC 키 핸들러
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      contentLabel="노드 링크 삽입"
      className="node-link-modal"
      overlayClassName="node-link-modal-overlay"
      ariaHideApp={false}
    >
      <div className="node-link-modal-content" onKeyDown={handleKeyDown}>
        {/* 모달 헤더 */}
        <div className="node-link-modal-header">
          <h2 className="node-link-modal-title">노드 링크 삽입</h2>
          <button
            type="button"
            onClick={onClose}
            className="node-link-modal-close-btn"
            aria-label="닫기"
          >
            ✕
          </button>
        </div>

        {/* 검색 입력 */}
        <div className="node-link-modal-search">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="노드 제목으로 검색..."
            className="node-link-modal-search-input"
            autoFocus
          />
        </div>

        {/* 노드 목록 */}
        <div className="node-link-modal-list">
          {nodes.length === 0 ? (
            <div className="node-link-modal-empty">노드가 없습니다</div>
          ) : filteredNodes.length === 0 ? (
            <div className="node-link-modal-empty">검색 결과가 없습니다</div>
          ) : (
            filteredNodes.map((node) => (
              <div
                key={node._id}
                className="node-link-modal-item"
                onClick={() => handleNodeSelect(node._id!)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleNodeSelect(node._id!);
                  }
                }}
              >
                <div className="node-link-modal-item-title">{node.title}</div>
                <div className="node-link-modal-item-meta">
                  <span className="node-link-modal-item-type">{node.type}</span>
                  <span className="node-link-modal-item-id">ID: {node._id}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 모달 푸터 */}
        <div className="node-link-modal-footer">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            취소
          </button>
        </div>
      </div>
    </Modal>
  );
}
