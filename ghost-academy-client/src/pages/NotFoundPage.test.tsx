// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { NotFoundPage } from './NotFoundPage';

describe('NotFoundPage', () => {
  test('404 메시지를 표시한다', () => {
    // Given & When: NotFoundPage 렌더링
    render(
      <BrowserRouter>
        <NotFoundPage />
      </BrowserRouter>
    );

    // Then: 404 메시지 표시
    expect(screen.getByText(/페이지를 찾을 수 없습니다/i)).toBeInTheDocument();
  });

  test('홈으로 돌아가는 링크를 제공한다', () => {
    // Given & When: NotFoundPage 렌더링
    render(
      <BrowserRouter>
        <NotFoundPage />
      </BrowserRouter>
    );

    // Then: 홈 링크 존재
    const homeLink = screen.getByRole('link', { name: /홈으로/i });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', '/');
  });
});
