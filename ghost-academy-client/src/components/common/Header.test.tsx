// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Header } from './Header';

describe('Header', () => {
  test('Header를 렌더링한다', () => {
    // Given & When: Header 렌더링
    const { container } = render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Then: header 태그 존재
    const header = container.querySelector('header');
    expect(header).toBeInTheDocument();
  });

  test('Home 링크를 표시한다', () => {
    // Given & When: Header 렌더링
    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Then: Home 링크 존재
    const homeLink = screen.getByText('홈');
    expect(homeLink).toBeInTheDocument();
    expect(homeLink.closest('a')).toHaveAttribute('href', '/');
  });

  test('Nodes 링크를 표시한다', () => {
    // Given & When: Header 렌더링
    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Then: Nodes 링크 존재
    const nodesLink = screen.getByText('노드');
    expect(nodesLink).toBeInTheDocument();
    expect(nodesLink.closest('a')).toHaveAttribute('href', '/nodes');
  });

  test('지식 그래프 링크를 표시한다', () => {
    // Given & When: Header 렌더링
    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Then: 지식 그래프 링크 존재
    const graphLink = screen.getByText('지식 그래프');
    expect(graphLink).toBeInTheDocument();
    expect(graphLink.closest('a')).toHaveAttribute('href', '/nodes/graph');
  });

  test('네비게이션 요소를 포함한다', () => {
    // Given & When: Header 렌더링
    const { container } = render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Then: nav 태그 존재
    const nav = container.querySelector('nav');
    expect(nav).toBeInTheDocument();
  });
});
