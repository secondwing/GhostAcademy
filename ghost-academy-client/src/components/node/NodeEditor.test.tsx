// @TEST:NODE-001 | SPEC: .moai/specs/SPEC-NODE-001/spec.md
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import NodeEditor from './NodeEditor';

describe('NodeEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Markdown 입력이 미리보기에 실시간 반영된다', async () => {
    // Given: NodeEditor 렌더링
    render(<NodeEditor />);

    // When: Markdown 입력 (Monaco Editor는 textarea로 mocking)
    const editor = screen.getByRole('textbox', { name: /markdown editor/i });
    fireEvent.change(editor, { target: { value: '# Hello World' } });

    // Then: 미리보기에 HTML 반영
    await waitFor(() => {
      const preview = screen.getByTestId('markdown-preview');
      expect(preview.innerHTML).toContain('Hello World');
    });
  });

  test('초기 값이 에디터에 로드된다', () => {
    // Given: 초기 값과 함께 NodeEditor 렌더링
    const initialValue = '# Initial Content';
    render(<NodeEditor initialValue={initialValue} />);

    // Then: 에디터에 초기 값 표시
    const editor = screen.getByRole('textbox', { name: /markdown editor/i });
    expect(editor).toHaveValue(initialValue);
  });

  test('onSave 콜백이 제공되면 저장 시 호출된다', async () => {
    // Given: onSave 콜백과 함께 NodeEditor 렌더링
    const mockOnSave = vi.fn();
    render(<NodeEditor onSave={mockOnSave} />);

    // When: 내용 수정
    const editor = screen.getByRole('textbox', { name: /markdown editor/i });
    fireEvent.change(editor, { target: { value: '# New Content' } });

    // When: 저장 버튼 클릭 (수동 저장)
    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);

    // Then: onSave 콜백 호출
    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith('# New Content');
    });
  });

  test('에디터와 미리보기가 렌더링된다', () => {
    // Given: NodeEditor 렌더링
    render(<NodeEditor />);

    // Then: 에디터와 미리보기 영역 존재
    expect(screen.getByRole('textbox', { name: /markdown editor/i })).toBeInTheDocument();
    expect(screen.getByTestId('markdown-preview')).toBeInTheDocument();
  });

  test('빈 Markdown은 빈 미리보기를 생성한다', () => {
    // Given: 빈 값으로 NodeEditor 렌더링
    render(<NodeEditor initialValue="" />);

    // Then: 미리보기가 비어있음
    const preview = screen.getByTestId('markdown-preview');
    expect(preview.innerHTML.trim()).toBe('');
  });
});
