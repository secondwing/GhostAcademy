// @TEST:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DeleteConfirmModal } from './DeleteConfirmModal';

describe('DeleteConfirmModal', () => {
  describe('모달 렌더링', () => {
    it('isOpen이 true일 때 모달을 표시해야 한다', () => {
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      expect(screen.getByText('정말 삭제하시겠습니까?')).toBeInTheDocument();
      expect(screen.getByText('테스트 노드')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '취소' })).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: '삭제' })
      ).toBeInTheDocument();
    });

    it('isOpen이 false일 때 모달을 숨겨야 한다', () => {
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      render(
        <DeleteConfirmModal
          isOpen={false}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      expect(
        screen.queryByText('정말 삭제하시겠습니까?')
      ).not.toBeInTheDocument();
    });
  });

  describe('모달 닫기', () => {
    it('취소 버튼 클릭 시 onClose를 호출해야 한다', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      await user.click(screen.getByRole('button', { name: '취소' }));

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onConfirm).not.toHaveBeenCalled();
    });

    it('배경 클릭 시 onClose를 호출해야 한다', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      const backdrop = screen.getByTestId('modal-backdrop');
      await user.click(backdrop);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('ESC 키 입력 시 onClose를 호출해야 한다', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      await user.keyboard('{Escape}');

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('삭제 확정', () => {
    it('삭제 버튼 클릭 시 onConfirm을 호출해야 한다', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const onConfirm = vi.fn().mockResolvedValue(undefined);

      render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      await user.click(screen.getByRole('button', { name: '삭제' }));

      await waitFor(() => {
        expect(onConfirm).toHaveBeenCalledTimes(1);
      });
    });

    it('삭제 진행 중 버튼을 비활성화해야 한다', async () => {
      const user = userEvent.setup();
      let resolveConfirm: (value: unknown) => void;
      const onConfirm = vi.fn(
        () =>
          new Promise((resolve) => {
            resolveConfirm = resolve;
          })
      );
      const onClose = vi.fn();

      render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      await user.click(screen.getByRole('button', { name: '삭제' }));

      // 로딩 상태 확인
      await waitFor(() => {
        const deleteButton = screen.getByRole('button', { name: '삭제 중...' });
        expect(deleteButton).toBeDisabled();
      });

      // 완료 후 상태 복구
      resolveConfirm!(undefined);
    });
  });

  describe('접근성', () => {
    it('모달 열림 시 body 스크롤을 비활성화해야 한다', () => {
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      const { rerender } = render(
        <DeleteConfirmModal
          isOpen={false}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      expect(document.body.style.overflow).not.toBe('hidden');

      rerender(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('모달 닫힘 시 body 스크롤을 활성화해야 한다', () => {
      const onClose = vi.fn();
      const onConfirm = vi.fn();

      const { rerender } = render(
        <DeleteConfirmModal
          isOpen={true}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      expect(document.body.style.overflow).toBe('hidden');

      rerender(
        <DeleteConfirmModal
          isOpen={false}
          onClose={onClose}
          onConfirm={onConfirm}
          nodeName="테스트 노드"
        />
      );

      expect(document.body.style.overflow).toBe('');
    });
  });
});
