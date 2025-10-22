// @CODE:GRAPH-001:API | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: tests/routes/graph.test.js
// Graph API Controller - 지식 그래프 데이터 조회

import Node from '../models/Node.js';

/**
 * 그래프 데이터 조회
 * @route GET /api/nodes/graph
 * @description 모든 노드와 선행 조건 관계를 그래프 형식으로 반환
 */
export const getGraphData = async (_req, res) => {
  try {
    // 모든 노드 조회 (필수 필드만 선택)
    const nodes = await Node.find()
      .select('_id title type prerequisite')
      .lean();

    // prerequisite → edges 변환
    const edges = [];
    nodes.forEach((node) => {
      node.prerequisite?.forEach((prereqId) => {
        edges.push({
          source: prereqId,
          target: node._id.toString(),
        });
      });
    });

    res.status(200).json({
      success: true,
      data: {
        nodes,
        edges,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch graph data',
      error: error.message,
    });
  }
};
