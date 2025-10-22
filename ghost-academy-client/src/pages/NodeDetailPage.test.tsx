// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { NodeDetailPage } from './NodeDetailPage';
import { nodeApi } from '../api/nodeApi';

// nodeApi mock
vi.mock('../api/nodeApi', () => ({
  nodeApi: {
    getById: vi.fn(),
  },
}));

// MarkdownRenderer mock (렌더링 전용 컴포넌트)
vi.mock('../components/node/MarkdownRenderer', () => ({
  MarkdownRenderer: ({ content }: { content: string }) => (
    <div className="markdown-renderer">{content}</div>
  ),
}));

describe('NodeDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('로딩 중 LoadingSpinner를 표시한다', () => {
    // Given: API가 대기 중
    vi.mocked(nodeApi.getById).mockImplementation(
      () => new Promise(() => {}) // never resolves
    );

    // When: NodeDetailPage 렌더링
    render(
      <MemoryRouter initialEntries={['/nodes/test-id']}>
        <Routes>
          <Route path="/nodes/:id" element={<NodeDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Then: 로딩 스피너 표시
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  test('노드 상세 정보를 성공적으로 표시한다', async () => {
    // Given: API가 노드 반환
    const mockNode = {
      _id: 'test-node-123',
      title: 'Test Node',
      type: 'concept',
      content: 'Test content for node',
      createdAt: new Date('2025-10-19'),
    };
    vi.mocked(nodeApi.getById).mockResolvedValue({ data: { data: mockNode } });

    // When: NodeDetailPage 렌더링
    render(
      <MemoryRouter initialEntries={['/nodes/test-node-123']}>
        <Routes>
          <Route path="/nodes/:id" element={<NodeDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Then: 노드 제목 및 렌더링된 콘텐츠 표시
    await waitFor(() => {
      expect(screen.getByText('Test Node')).toBeInTheDocument();
      const markdownRenderer = document.querySelector('.markdown-renderer');
      expect(markdownRenderer).toBeInTheDocument();
    });
  });

  test('노드를 찾을 수 없을 때 404 메시지를 표시한다', async () => {
    // Given: API가 404 에러 반환
    vi.mocked(nodeApi.getById).mockRejectedValue({ response: { status: 404 } });

    // When: NodeDetailPage 렌더링
    render(
      <MemoryRouter initialEntries={['/nodes/invalid-id']}>
        <Routes>
          <Route path="/nodes/:id" element={<NodeDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Then: 404 메시지 표시
    await waitFor(() => {
      expect(screen.getByText(/노드를 찾을 수 없습니다/i)).toBeInTheDocument();
    });
  });

  test('API 실패 시 에러 메시지를 표시한다', async () => {
    // Given: API가 일반 에러 반환
    vi.mocked(nodeApi.getById).mockRejectedValue(new Error('Network Error'));

    // When: NodeDetailPage 렌더링
    render(
      <MemoryRouter initialEntries={['/nodes/test-id']}>
        <Routes>
          <Route path="/nodes/:id" element={<NodeDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Then: 에러 메시지 표시
    await waitFor(() => {
      expect(screen.getByText(/노드를 불러오는 중 오류가 발생했습니다/i)).toBeInTheDocument();
    });
  });

  test('뒤로가기 링크를 제공한다', async () => {
    // Given: API가 노드 반환
    const mockNode = {
      _id: 'test-node-123',
      title: 'Test Node',
      type: 'concept',
      content: 'Test content',
      createdAt: new Date('2025-10-19'),
    };
    vi.mocked(nodeApi.getById).mockResolvedValue({ data: { data: mockNode } });

    // When: NodeDetailPage 렌더링
    render(
      <MemoryRouter initialEntries={['/nodes/test-node-123']}>
        <Routes>
          <Route path="/nodes/:id" element={<NodeDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Then: 뒤로가기 링크 존재
    await waitFor(() => {
      const backLink = screen.getByRole('link', { name: /목록으로/i });
      expect(backLink).toBeInTheDocument();
      expect(backLink).toHaveAttribute('href', '/nodes');
    });
  });
});
