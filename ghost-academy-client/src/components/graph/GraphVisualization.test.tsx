// @TEST:GRAPH-001 | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GraphVisualization } from './GraphVisualization';
import type { D3Node, D3Edge } from '../../types/graph';

describe('GraphVisualization', () => {
  const mockNodes: D3Node[] = [
    { id: 'n1', title: 'Node 1', type: 'concept', x: 100, y: 100 },
    { id: 'n2', title: 'Node 2', type: 'exercise', x: 200, y: 200 }
  ];

  const mockEdges: D3Edge[] = [
    { source: 'n1', target: 'n2' }
  ];

  it('should render SVG element', () => {
    render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
    const svg = document.querySelector('svg');
    expect(svg).toBeTruthy();
  });

  it('should render correct number of nodes', () => {
    render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
    const circles = document.querySelectorAll('circle.node');
    expect(circles.length).toBe(2);
  });

  it('should render correct number of edges', () => {
    render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
    const lines = document.querySelectorAll('line.edge');
    expect(lines.length).toBe(1);
  });

  it('should apply different colors for node types', () => {
    render(<GraphVisualization nodes={mockNodes} edges={mockEdges} />);
    const circles = document.querySelectorAll('circle.node');

    // concept 노드는 파란색
    const conceptNode = Array.from(circles).find(c =>
      c.getAttribute('data-type') === 'concept'
    );
    expect(conceptNode?.getAttribute('fill')).toContain('#3b82f6');

    // exercise 노드는 초록색
    const exerciseNode = Array.from(circles).find(c =>
      c.getAttribute('data-type') === 'exercise'
    );
    expect(exerciseNode?.getAttribute('fill')).toContain('#10b981');
  });

  it('should handle empty nodes gracefully', () => {
    render(<GraphVisualization nodes={[]} edges={[]} />);
    const svg = document.querySelector('svg');
    expect(svg).toBeTruthy();
  });

  it('should call onNodeClick when node is clicked', () => {
    const onNodeClick = vi.fn();
    render(
      <GraphVisualization
        nodes={mockNodes}
        edges={mockEdges}
        onNodeClick={onNodeClick}
      />
    );

    const firstNode = document.querySelector('circle.node');
    firstNode?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(onNodeClick).toHaveBeenCalledWith('n1');
  });
});
