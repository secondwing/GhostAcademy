// @TEST:ROUTE-001 | SPEC: .moai/specs/SPEC-ROUTE-001/spec.md
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { NodeCard } from './NodeCard';
import type { Node } from '../../api/nodeApi';

describe('NodeCard', () => {
  const mockNode: Node = {
    _id: 'test-node-123',
    title: 'Test Node Title',
    type: 'concept',
    content: 'Test content',
    createdAt: new Date('2025-10-19'),
  };

  test('노드 제목을 표시한다', () => {
    // Given: mockNode 데이터
    // When: NodeCard 렌더링
    render(
      <BrowserRouter>
        <NodeCard node={mockNode} />
      </BrowserRouter>
    );

    // Then: 노드 제목 표시
    expect(screen.getByText('Test Node Title')).toBeInTheDocument();
  });

  test('노드 타입을 표시한다', () => {
    // Given: mockNode 데이터
    // When: NodeCard 렌더링
    render(
      <BrowserRouter>
        <NodeCard node={mockNode} />
      </BrowserRouter>
    );

    // Then: 노드 타입 표시
    expect(screen.getByText(/Type:/i)).toBeInTheDocument();
    expect(screen.getByText(/concept/i)).toBeInTheDocument();
  });

  test('생성일을 표시한다', () => {
    // Given: mockNode 데이터
    // When: NodeCard 렌더링
    render(
      <BrowserRouter>
        <NodeCard node={mockNode} />
      </BrowserRouter>
    );

    // Then: 생성일 표시
    expect(screen.getByText(/Created:/i)).toBeInTheDocument();
  });

  test('클릭 가능한 링크로 렌더링한다', () => {
    // Given: mockNode 데이터
    // When: NodeCard 렌더링
    const { container } = render(
      <BrowserRouter>
        <NodeCard node={mockNode} />
      </BrowserRouter>
    );

    // Then: /nodes/:id 경로로 링크
    const link = container.querySelector('a[href="/nodes/test-node-123"]');
    expect(link).toBeInTheDocument();
  });

  test('node-card 클래스를 가진다', () => {
    // Given: mockNode 데이터
    // When: NodeCard 렌더링
    const { container } = render(
      <BrowserRouter>
        <NodeCard node={mockNode} />
      </BrowserRouter>
    );

    // Then: node-card 클래스 확인
    const card = container.querySelector('.node-card');
    expect(card).toBeInTheDocument();
  });
});
