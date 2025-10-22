// @TEST:EDITOR-001 | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { NodeLinkModal } from '../../../src/components/editor/NodeLinkModal';
import userEvent from '@testing-library/user-event';
import type { Node } from '../../../src/api/nodeApi';

/**
 * NodeLinkModal 컴포넌트 테스트
 *
 * SPEC 요구사항:
 * - ER-01: "노드 링크 삽입" 버튼을 클릭하면, 시스템은 노드 검색 모달을 표시해야 한다
 * - ER-02: 사용자가 모달에서 노드를 선택하면, 시스템은 [[NODE-ID]] 형식의 링크를 삽입해야 한다
 * - SR-03: 노드 링크 모달이 열려 있을 때, 시스템은 검색어로 노드를 필터링해야 한다
 */
describe('NodeLinkModal', () => {
  const mockNodes: Node[] = [
    { _id: '1', title: 'JavaScript 기초', content: '', type: 'concept' },
    { _id: '2', title: 'React 입문', content: '', type: 'concept' },
    { _id: '3', title: 'TypeScript 고급', content: '', type: 'concept' },
    { _id: '5', title: 'Jest 테스팅', content: '', type: 'practice' },
  ];

  it('should render modal when isOpen is true', () => {
    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    // ER-01: 노드 검색 모달을 표시해야 한다
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('노드 링크 삽입')).toBeInTheDocument();
  });

  it('should not render modal when isOpen is false', () => {
    render(
      <NodeLinkModal
        isOpen={false}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should display all nodes initially', () => {
    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    expect(screen.getByText('JavaScript 기초')).toBeInTheDocument();
    expect(screen.getByText('React 입문')).toBeInTheDocument();
    expect(screen.getByText('TypeScript 고급')).toBeInTheDocument();
    expect(screen.getByText('Jest 테스팅')).toBeInTheDocument();
  });

  it('should filter nodes by search query', async () => {
    const user = userEvent.setup();

    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    // SR-03: 검색어로 노드를 필터링해야 한다
    const searchInput = screen.getByPlaceholderText(/검색/i);
    await user.type(searchInput, 'React');

    await waitFor(() => {
      expect(screen.getByText('React 입문')).toBeInTheDocument();
      expect(screen.queryByText('JavaScript 기초')).not.toBeInTheDocument();
      expect(screen.queryByText('Jest 테스팅')).not.toBeInTheDocument();
    });
  });

  it('should call onSelect with node ID when node is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={onSelect}
        nodes={mockNodes}
      />
    );

    const node = screen.getByText('React 입문');
    await user.click(node);

    // ER-02: 노드를 선택하면 [[NODE-ID]] 형식의 링크를 삽입해야 한다
    expect(onSelect).toHaveBeenCalledWith('2');
  });

  it('should call onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <NodeLinkModal
        isOpen={true}
        onClose={onClose}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    const closeButton = screen.getByRole('button', { name: /닫기|취소/i });
    await user.click(closeButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('should display message when no nodes match search query', async () => {
    const user = userEvent.setup();

    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    const searchInput = screen.getByPlaceholderText(/검색/i);
    await user.type(searchInput, 'NonExistentNode');

    await waitFor(() => {
      expect(screen.getByText(/검색 결과가 없습니다/i)).toBeInTheDocument();
    });
  });

  it('should display message when nodes array is empty', () => {
    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={[]}
      />
    );

    expect(screen.getByText(/노드가 없습니다/i)).toBeInTheDocument();
  });

  it('should clear search query when modal is reopened', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    const searchInput = screen.getByPlaceholderText(/검색/i);
    await user.type(searchInput, 'React');

    // 모달 닫기
    rerender(
      <NodeLinkModal
        isOpen={false}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    // 모달 다시 열기
    rerender(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    // 검색어가 초기화되어야 함
    const newSearchInput = screen.getByPlaceholderText(/검색/i);
    expect(newSearchInput).toHaveValue('');
  });

  it('should show node type badge', () => {
    render(
      <NodeLinkModal
        isOpen={true}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    // 노드 타입 배지 표시
    expect(screen.getAllByText(/concept|practice/i).length).toBeGreaterThan(0);
  });

  it('should support keyboard navigation (Escape key)', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <NodeLinkModal
        isOpen={true}
        onClose={onClose}
        onSelect={vi.fn()}
        nodes={mockNodes}
      />
    );

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
