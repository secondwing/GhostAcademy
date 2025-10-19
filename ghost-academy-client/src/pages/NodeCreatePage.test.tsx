// @TEST:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router';
import { NodeCreatePage } from './NodeCreatePage';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock API
const mockCreateNode = vi.fn();
vi.mock('../api/nodes', () => ({
  createNode: (...args: unknown[]) => mockCreateNode(...args),
}));

describe('NodeCreatePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('페이지 제목과 NodeForm을 렌더링해야 한다', () => {
    render(
      <BrowserRouter>
        <NodeCreatePage />
      </BrowserRouter>
    );

    expect(screen.getByText('새 노드 만들기')).toBeInTheDocument();
    expect(screen.getByLabelText('노드명 *')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '생성' })).toBeInTheDocument();
  });

  it('유효한 폼 제출 시 API를 호출하고 목록 페이지로 이동해야 한다', async () => {
    const user = userEvent.setup();
    mockCreateNode.mockResolvedValue({ id: 1, name: '테스트 노드' });

    render(
      <BrowserRouter>
        <NodeCreatePage />
      </BrowserRouter>
    );

    const nameInput = screen.getByLabelText('노드명 *');
    await user.clear(nameInput);
    nameInput.focus();
    await user.paste('테스트 노드');

    await user.click(screen.getByRole('button', { name: '생성' }));

    await waitFor(() => {
      expect(mockCreateNode).toHaveBeenCalledWith({
        name: '테스트 노드',
        description: '',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/nodes');
    });
  });

  it('API 에러 발생 시 에러 메시지를 표시하고 페이지를 유지해야 한다', async () => {
    const user = userEvent.setup();
    mockCreateNode.mockRejectedValue(new Error('네트워크 에러'));

    render(
      <BrowserRouter>
        <NodeCreatePage />
      </BrowserRouter>
    );

    const nameInput = screen.getByLabelText('노드명 *');
    await user.clear(nameInput);
    nameInput.focus();
    await user.paste('테스트 노드');

    await user.click(screen.getByRole('button', { name: '생성' }));

    await waitFor(() => {
      expect(screen.getByText(/네트워크 에러/)).toBeInTheDocument();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('취소 버튼 클릭 시 목록 페이지로 이동해야 한다', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <NodeCreatePage />
      </BrowserRouter>
    );

    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(mockNavigate).toHaveBeenCalledWith('/nodes');
  });
});
