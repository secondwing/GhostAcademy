// @CODE:GRAPH-001:DATA | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md

/**
 * Backend API에서 반환하는 노드 형식
 */
export interface APINode {
  _id: string;
  title: string;
  type: 'concept' | 'exercise' | 'quiz' | 'project';
  prerequisite: string[];
}

/**
 * D3 Force Simulation용 노드 형식
 */
export interface D3Node {
  id: string;
  title: string;
  type: 'concept' | 'exercise' | 'quiz' | 'project';
  x?: number;  // Force Simulation이 계산
  y?: number;
  fx?: number | null;  // Fixed position (drag 중)
  fy?: number | null;
}

/**
 * D3 Force Simulation용 엣지 형식
 */
export interface D3Edge {
  source: string | D3Node;
  target: string | D3Node;
}

/**
 * Graph API 응답 형식
 */
export interface GraphData {
  nodes: APINode[];
  edges: {
    source: string;
    target: string;
  }[];
}
