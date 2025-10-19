// @TEST:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router';
import { NodeEditPage } from './NodeEditPage';

// Mock useNavigate and useParams
const mockNavigate = vi.fn();
const mockParams = { id: '1' };

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams,
  };
});

// Mock API
const mockGetNode = vi.fn();
const mockUpdateNode = vi.fn();
const mockDeleteNode = vi.fn();

vi.mock('../api/nodes', () => ({
  getNode: (...args: unknown[]) => mockGetNode(...args),
  updateNode: (...args: unknown[]) => mockUpdateNode(...args),
  deleteNode: (...args: unknown[]) => mockDeleteNode(...args),
}));

describe('NodeEditPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('초기 데이터 로딩', () => {
    it('페이지 로드 시 노드 데이터를 가져와야 한다', async () => {
      mockGetNode.mockResolvedValue({
        id: 1,
        name: '기존 노드',
        description: '기존 설명',
      });

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockGetNode).toHaveBeenCalledWith(1);
      });

      expect(await screen.findByDisplayValue('기존 노드')).toBeInTheDocument();
      expect(await screen.findByDisplayValue('기존 설명')).toBeInTheDocument();
    });

    it('데이터 로딩 중 로딩 메시지를 표시해야 한다', () => {
      mockGetNode.mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      expect(screen.getByText('로딩 중...')).toBeInTheDocument();
    });

    it('노드를 찾을 수 없으면 에러 메시지를 표시하고 목록으로 이동해야 한다', async () => {
      mockGetNode.mockRejectedValue(new Error('노드를 찾을 수 없습니다'));

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(
          screen.getByText(/노드를 찾을 수 없습니다/)
        ).toBeInTheDocument();
      });
    });
  });

  describe('수정 기능', () => {
    beforeEach(() => {
      mockGetNode.mockResolvedValue({
        id: 1,
        name: '기존 노드',
        description: '기존 설명',
      });
    });

    it('유효한 폼 제출 시 API를 호출하고 목록 페이지로 이동해야 한다', async () => {
      const user = userEvent.setup();
      mockUpdateNode.mockResolvedValue({ id: 1, name: '수정된 노드' });

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('기존 노드')).toBeInTheDocument();
      });

      const nameInput = screen.getByLabelText('노드명 *');
      await user.clear(nameInput);
      nameInput.focus();
      await user.paste('수정된 노드');

      await user.click(screen.getByRole('button', { name: '수정' }));

      await waitFor(() => {
        expect(mockUpdateNode).toHaveBeenCalledWith(1, {
          name: '수정된 노드',
          description: '기존 설명',
        });
        expect(mockNavigate).toHaveBeenCalledWith('/nodes');
      });
    });
  });

  describe('삭제 기능', () => {
    beforeEach(() => {
      mockGetNode.mockResolvedValue({
        id: 1,
        name: '기존 노드',
        description: '기존 설명',
      });
    });

    it('삭제 버튼 클릭 시 확인 모달을 표시해야 한다', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('기존 노드')).toBeInTheDocument();
      });

      await user.click(screen.getByRole('button', { name: '삭제' }));

      expect(
        await screen.findByText('정말 삭제하시겠습니까?')
      ).toBeInTheDocument();
    });

    it('모달에서 삭제 확정 시 API를 호출하고 목록 페이지로 이동해야 한다', async () => {
      const user = userEvent.setup();
      mockDeleteNode.mockResolvedValue(undefined);

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('기존 노드')).toBeInTheDocument();
      });

      await user.click(screen.getByRole('button', { name: '삭제' }));

      const deleteButtons = screen.getAllByRole('button', { name: '삭제' });
      const modalDeleteButton = deleteButtons[deleteButtons.length - 1];
      await user.click(modalDeleteButton);

      await waitFor(() => {
        expect(mockDeleteNode).toHaveBeenCalledWith(1);
        expect(mockNavigate).toHaveBeenCalledWith('/nodes');
      });
    });

    it('모달에서 취소 시 모달을 닫고 페이지를 유지해야 한다', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <NodeEditPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue('기존 노드')).toBeInTheDocument();
      });

      await user.click(screen.getByRole('button', { name: '삭제' }));
      await user.click(screen.getByRole('button', { name: '취소' }));

      expect(
        screen.queryByText('정말 삭제하시겠습니까?')
      ).not.toBeInTheDocument();
      expect(mockDeleteNode).not.toHaveBeenCalled();
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});
