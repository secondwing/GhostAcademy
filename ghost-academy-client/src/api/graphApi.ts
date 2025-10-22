// @CODE:GRAPH-001:API | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: src/api/graphApi.test.ts

import type { GraphData } from '../types/graph';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Graph API 클라이언트
 */
export const graphApi = {
  /**
   * 전체 지식 그래프 데이터 가져오기
   *
   * @returns 노드와 엣지 데이터
   * @throws Error API 요청 실패 시
   */
  async getGraphData(): Promise<GraphData> {
    const response = await fetch(`${API_BASE_URL}/api/nodes/graph`);

    if (!response.ok) {
      throw new Error(`Failed to fetch graph data: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || 'Failed to fetch graph data');
    }

    return result.data;
  }
};
