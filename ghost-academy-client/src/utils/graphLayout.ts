// @CODE:GRAPH-001:DOMAIN | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: src/utils/graphLayout.test.ts

import type { APINode, D3Node, D3Edge } from '../types/graph';

/**
 * Backend API 노드를 D3 Force Simulation 형식으로 변환
 *
 * @param nodes - Backend API에서 받은 노드 배열
 * @returns D3 Force Simulation용 노드 배열
 */
export function convertNodesToD3Format(nodes: APINode[]): D3Node[] {
  return nodes.map(node => ({
    id: node._id,
    title: node.title,
    type: node.type,
    // x, y는 undefined로 시작 (Force Simulation이 계산)
    x: undefined,
    y: undefined,
    fx: null,
    fy: null
  }));
}

/**
 * prerequisite 관계로부터 D3 엣지 배열 생성
 *
 * @param nodes - Backend API에서 받은 노드 배열
 * @returns D3 Force Simulation용 엣지 배열
 */
export function buildEdgesFromPrerequisites(nodes: APINode[]): D3Edge[] {
  const edges: D3Edge[] = [];

  nodes.forEach(node => {
    // prerequisite가 없거나 빈 배열이면 스킵
    const prerequisites = node.prerequisite ?? [];

    prerequisites.forEach(prereqId => {
      edges.push({
        source: prereqId,
        target: node._id
      });
    });
  });

  return edges;
}
