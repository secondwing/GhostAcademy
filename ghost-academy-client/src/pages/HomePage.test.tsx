// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  test('Ghost Academy 타이틀을 표시한다', () => {
    // Given & When: HomePage 렌더링
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // Then: 프로젝트 타이틀 표시
    expect(screen.getByText(/Ghost Academy/i)).toBeInTheDocument();
  });

  test('프로젝트 설명을 표시한다', () => {
    // Given & When: HomePage 렌더링
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // Then: 프로젝트 설명 표시
    expect(screen.getByText(/노드 시스템/i)).toBeInTheDocument();
  });

  test('노드 목록으로 이동하는 링크를 제공한다', () => {
    // Given & When: HomePage 렌더링
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // Then: /nodes로 이동하는 링크 존재
    const link = screen.getByRole('link', { name: /노드 목록/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/nodes');
  });
});
