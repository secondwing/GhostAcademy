// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { NodeListPage } from './NodeListPage';
import { nodeApi } from '../api/nodeApi';

// nodeApi.getAll mock
vi.mock('../api/nodeApi', () => ({
  nodeApi: {
    getAll: vi.fn(),
  },
}));

describe('NodeListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('로딩 중 LoadingSpinner를 표시한다', () => {
    // Given: API가 대기 중
    vi.mocked(nodeApi.getAll).mockImplementation(
      () => new Promise(() => {}) // never resolves
    );

    // When: NodeListPage 렌더링
    render(
      <BrowserRouter>
        <NodeListPage />
      </BrowserRouter>
    );

    // Then: 로딩 스피너 표시
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  test('노드 목록을 성공적으로 표시한다', async () => {
    // Given: API가 노드 목록 반환
    const mockNodes = [
      {
        _id: 'node-1',
        title: 'Node 1',
        type: 'concept',
        content: 'Content 1',
        createdAt: new Date('2025-10-19'),
      },
      {
        _id: 'node-2',
        title: 'Node 2',
        type: 'exercise',
        content: 'Content 2',
        createdAt: new Date('2025-10-20'),
      },
    ];
    vi.mocked(nodeApi.getAll).mockResolvedValue({ data: { nodes: mockNodes } });

    // When: NodeListPage 렌더링
    render(
      <BrowserRouter>
        <NodeListPage />
      </BrowserRouter>
    );

    // Then: 노드 목록 표시
    await waitFor(() => {
      expect(screen.getByText('Node 1')).toBeInTheDocument();
      expect(screen.getByText('Node 2')).toBeInTheDocument();
    });
  });

  test('API 실패 시 에러 메시지를 표시한다', async () => {
    // Given: API가 에러 반환
    vi.mocked(nodeApi.getAll).mockRejectedValue(new Error('Network Error'));

    // When: NodeListPage 렌더링
    render(
      <BrowserRouter>
        <NodeListPage />
      </BrowserRouter>
    );

    // Then: 에러 메시지 표시
    await waitFor(() => {
      expect(screen.getByText(/노드 목록을 불러오는 중 오류가 발생했습니다/i)).toBeInTheDocument();
    });
  });

  test('빈 목록일 때 적절한 메시지를 표시한다', async () => {
    // Given: API가 빈 배열 반환
    vi.mocked(nodeApi.getAll).mockResolvedValue({ data: { nodes: [] } });

    // When: NodeListPage 렌더링
    render(
      <BrowserRouter>
        <NodeListPage />
      </BrowserRouter>
    );

    // Then: 빈 목록 메시지 표시
    await waitFor(() => {
      expect(screen.getByText(/노드가 없습니다/i)).toBeInTheDocument();
    });
  });
});
