// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from './LoadingSpinner';

describe('LoadingSpinner', () => {
  test('로딩 스피너를 렌더링한다', () => {
    // Given & When: LoadingSpinner 렌더링
    render(<LoadingSpinner />);

    // Then: 로딩 텍스트 표시
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  test('spinner 클래스를 가진다', () => {
    // Given & When: LoadingSpinner 렌더링
    const { container } = render(<LoadingSpinner />);

    // Then: spinner 클래스 확인
    const spinner = container.querySelector('.spinner');
    expect(spinner).toBeInTheDocument();
  });
});
