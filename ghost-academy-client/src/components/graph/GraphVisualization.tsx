// @CODE:GRAPH-001:UI | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: src/components/graph/GraphVisualization.test.tsx
//
// TDD 이력:
// - RED: GraphVisualization.test.tsx 작성 (6개 테스트)
// - GREEN: D3 Force Simulation 기반 그래프 렌더링 구현
// - REFACTOR: React.memo, 접근성, 에러 처리 개선

import React, { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { D3Node, D3Edge } from '../../types/graph';
import './GraphVisualization.css';

interface GraphVisualizationProps {
  nodes: D3Node[];
  edges: D3Edge[];
  width?: number;
  height?: number;
  onNodeClick?: (nodeId: string) => void;
}

/**
 * D3 Force-Directed Graph 시각화 컴포넌트
 *
 * React와 D3의 DOM 조작 충돌을 피하기 위해 useRef + useEffect 패턴 사용
 * Performance: React.memo로 불필요한 리렌더링 방지
 * Accessibility: aria-label, role 속성 추가
 */
const GraphVisualizationComponent: React.FC<GraphVisualizationProps> = ({
  nodes,
  edges,
  width = 800,
  height = 600,
  onNodeClick
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  // Memoize node color mapping (NodeCard.css 배경색과 동일)
  const getNodeBgColor = useCallback((type: D3Node['type']): string => {
    const bgColors: Record<D3Node['type'], string> = {
      concept: '#dbeafe',    // 연한 파란색 (concept)
      practice: '#d1fae5',   // 연한 초록색 (practice)
      quiz: '#e9d5ff',       // 연한 보라색 (quiz)
      project: '#fed7aa'     // 연한 주황색 (project)
    };
    return bgColors[type];
  }, []);

  const getNodeStrokeColor = useCallback((type: D3Node['type']): string => {
    const strokeColors: Record<D3Node['type'], string> = {
      concept: '#3b82f6',    // 진한 파란색
      practice: '#10b981',   // 진한 초록색
      quiz: '#a855f7',       // 진한 보라색
      project: '#f59e0b'     // 진한 주황색
    };
    return strokeColors[type];
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;

    // Empty nodes handling
    if (nodes.length === 0) {
      const svg = d3.select(svgRef.current);
      svg.selectAll('*').remove();
      return;
    }

    // SVG 초기화
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // 기존 요소 제거

    // Directed graph를 위한 화살표 마커 정의
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 28)  // 화살표를 끝 지점에 배치 (노드 반지름 20 + 화살표 길이 8)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 8)
      .attr('markerHeight', 8)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', '#94a3b8')
      .style('stroke', 'none');

    // Force Simulation 설정
    const simulation = d3.forceSimulation(nodes as any)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('link', d3.forceLink(edges as any)
        .id((d: any) => d.id)
        .distance(100))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide(30));

    // 엣지 그리기 (directed graph - 화살표 추가)
    const link = svg.append('g')
      .selectAll('line')
      .data(edges)
      .join('line')
      .attr('class', 'edge')
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.6)
      .attr('marker-end', 'url(#arrowhead)');  // 화살표 마커 적용

    // 노드 그리기
    const node = svg.append('g')
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('class', 'node')
      .attr('r', 20)
      .attr('fill', (d: D3Node) => getNodeBgColor(d.type))
      .attr('stroke', (d: D3Node) => getNodeStrokeColor(d.type))
      .attr('stroke-width', 3)
      .attr('data-type', (d: D3Node) => d.type)
      .attr('cursor', 'pointer')
      .attr('role', 'button')
      .attr('aria-label', (d: D3Node) => `${d.title} (${d.type})`)
      .attr('tabindex', 0)
      .on('click', (event: MouseEvent, d: D3Node) => {
        event.stopPropagation();
        onNodeClick?.(d.id);
      })
      .on('keydown', (event: KeyboardEvent, d: D3Node) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onNodeClick?.(d.id);
        }
      });

    // 노드 레이블 (제목)
    const label = svg.append('g')
      .selectAll('text')
      .data(nodes)
      .join('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', 35)
      .attr('font-size', 12)
      .attr('fill', '#1e293b')
      .text((d: D3Node) => d.title);

    // Simulation tick 이벤트 (위치 업데이트)
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => {
          // 화살표가 노드와 겹치지 않도록 target 노드 반지름만큼 뒤로 이동
          const dx = d.target.x - d.source.x;
          const dy = d.target.y - d.source.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const nodeRadius = 20;
          return d.target.x - (dx / distance) * nodeRadius;
        })
        .attr('y2', (d: any) => {
          const dx = d.target.x - d.source.x;
          const dy = d.target.y - d.source.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const nodeRadius = 20;
          return d.target.y - (dy / distance) * nodeRadius;
        });

      node
        .attr('cx', (d: any) => d.x)
        .attr('cy', (d: any) => d.y);

      label
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => d.y);
    });

    // 드래그 기능
    const drag = d3.drag<SVGCircleElement, D3Node>()
      .on('start', (event: any, d: any) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event: any, d: any) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event: any, d: any) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag as any);

    // Cleanup: Simulation 중단
    return () => {
      simulation.stop();
    };
  }, [nodes, edges, width, height, onNodeClick, getNodeBgColor, getNodeStrokeColor]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      className="graph-visualization"
      role="img"
      aria-label="Knowledge graph visualization"
    />
  );
};

// Export memoized component for performance
export const GraphVisualization = React.memo(GraphVisualizationComponent);
