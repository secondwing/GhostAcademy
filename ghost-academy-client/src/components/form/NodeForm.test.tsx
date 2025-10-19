// @TEST:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NodeForm } from './NodeForm';
import type { NodeFormData } from '../../schemas/nodeForm';

describe('NodeForm', () => {
  describe('폼 렌더링', () => {
    it('생성 모드에서 빈 폼을 렌더링해야 한다', () => {
      const onSubmit = vi.fn();
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      expect(screen.getByLabelText('노드명 *')).toBeInTheDocument();
      expect(screen.getByLabelText('노드명 *')).toHaveValue('');
      expect(screen.getByLabelText('설명 (선택)')).toBeInTheDocument();
      expect(screen.getByLabelText('설명 (선택)')).toHaveValue('');
      expect(screen.getByRole('button', { name: '생성' })).toBeInTheDocument();
    });

    it('수정 모드에서 초기값을 표시해야 한다', () => {
      const onSubmit = vi.fn();
      const initialData: NodeFormData = {
        name: '기존 노드',
        description: '기존 설명',
      };

      render(
        <NodeForm mode="edit" onSubmit={onSubmit} initialData={initialData} />
      );

      expect(screen.getByLabelText('노드명 *')).toHaveValue('기존 노드');
      expect(screen.getByLabelText('설명 (선택)')).toHaveValue('기존 설명');
      expect(screen.getByRole('button', { name: '수정' })).toBeInTheDocument();
    });
  });

  describe('검증 에러 표시', () => {
    it('노드명이 비어있을 때 에러 메시지를 표시해야 한다', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const submitButton = screen.getByRole('button', { name: '생성' });
      await user.click(submitButton);

      expect(
        await screen.findByText('노드명은 필수입니다')
      ).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('노드명이 100자를 초과할 때 에러 메시지를 표시해야 한다', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const nameInput = screen.getByLabelText('노드명 *');
      const longName = 'a'.repeat(101);
      await user.clear(nameInput);
      await user.paste(longName);
      await user.click(screen.getByRole('button', { name: '생성' }));

      expect(
        await screen.findByText('노드명은 100자 이하여야 합니다')
      ).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('설명이 500자를 초과할 때 에러 메시지를 표시해야 한다', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const nameInput = screen.getByLabelText('노드명 *');
      const descInput = screen.getByLabelText('설명 (선택)');
      const longDesc = 'a'.repeat(501);

      await user.clear(nameInput);
      await user.paste('테스트');
      nameInput.focus();
      descInput.focus();
      await user.paste(longDesc);
      await user.click(screen.getByRole('button', { name: '생성' }));

      expect(
        await screen.findByText('설명은 500자 이하여야 합니다')
      ).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('폼 제출', () => {
    it('유효한 데이터로 제출 시 onSubmit 콜백을 호출해야 한다', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn().mockResolvedValue(undefined);
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const nameInput = screen.getByLabelText('노드명 *');
      const descInput = screen.getByLabelText('설명 (선택)');

      await user.clear(nameInput);
      nameInput.focus();
      await user.paste('테스트 노드');

      await user.clear(descInput);
      descInput.focus();
      await user.paste('테스트 설명');

      await user.click(screen.getByRole('button', { name: '생성' }));

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith({
          name: '테스트 노드',
          description: '테스트 설명',
        });
      });
    });

    it('설명 없이도 제출 가능해야 한다', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn().mockResolvedValue(undefined);
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const nameInput = screen.getByLabelText('노드명 *');
      await user.clear(nameInput);
      nameInput.focus();
      await user.paste('테스트 노드');
      await user.click(screen.getByRole('button', { name: '생성' }));

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith({
          name: '테스트 노드',
          description: '',
        });
      });
    });
  });

  describe('로딩 상태', () => {
    it('제출 중 버튼을 비활성화하고 로딩 텍스트를 표시해야 한다', async () => {
      const user = userEvent.setup();
      let resolveSubmit: (value: unknown) => void;
      const onSubmit = vi.fn(
        () =>
          new Promise((resolve) => {
            resolveSubmit = resolve;
          })
      );

      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const nameInput = screen.getByLabelText('노드명 *');
      await user.clear(nameInput);
      nameInput.focus();
      await user.paste('테스트');
      await user.click(screen.getByRole('button', { name: '생성' }));

      // 로딩 상태 확인
      await waitFor(() => {
        const button = screen.getByRole('button', { name: '저장 중...' });
        expect(button).toBeInTheDocument();
        expect(button).toBeDisabled();
      });

      // 완료 후 상태 복구 확인
      resolveSubmit!(undefined);
      await waitFor(() => {
        expect(
          screen.queryByRole('button', { name: '저장 중...' })
        ).not.toBeInTheDocument();
      });
    });
  });

  describe('접근성', () => {
    it('에러 발생 시 aria-invalid와 aria-describedby를 설정해야 한다', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      await user.click(screen.getByRole('button', { name: '생성' }));

      await waitFor(() => {
        const nameInput = screen.getByLabelText('노드명 *');
        expect(nameInput).toHaveAttribute('aria-invalid', 'true');
        expect(nameInput).toHaveAttribute('aria-describedby');
      });
    });

    it('모든 입력 필드에 명시적 label이 연결되어야 한다', () => {
      const onSubmit = vi.fn();
      render(<NodeForm mode="create" onSubmit={onSubmit} />);

      const nameInput = screen.getByLabelText('노드명 *');
      const descInput = screen.getByLabelText('설명 (선택)');

      expect(nameInput).toBeInTheDocument();
      expect(descInput).toBeInTheDocument();
    });
  });
});
