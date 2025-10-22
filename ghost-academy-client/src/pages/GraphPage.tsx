// @CODE:GRAPH-001:UI | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: GraphPage.test.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { GraphVisualization } from '../components/graph/GraphVisualization';
import { graphApi } from '../api/graphApi';
import { convertNodesToD3Format, buildEdgesFromPrerequisites } from '../utils/graphLayout';
import type { GraphData } from '../types/graph';
import './GraphPage.css';

/**
 * 지식 그래프 시각화 페이지
 *
 * 모든 노드와 prerequisite 관계를 D3 Force 그래프로 시각화합니다.
 */
export function GraphPage() {
  const navigate = useNavigate();
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 그래프 데이터 로드
  useEffect(() => {
    const loadGraphData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await graphApi.getGraphData();
        setGraphData(data);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : '그래프 데이터를 불러올 수 없습니다';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadGraphData();
  }, []);

  // 노드 클릭 핸들러
  const handleNodeClick = (nodeId: string) => {
    navigate(`/nodes/${nodeId}`);
  };

  // 로딩 상태
  if (loading) {
    return (
      <div className="graph-page-container">
        <div className="graph-page-loading">
          <p>로딩 중...</p>
        </div>
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className="graph-page-container">
        <div className="graph-page-error" role="alert">
          {error}
        </div>
      </div>
    );
  }

  // 빈 데이터 상태
  if (!graphData || graphData.nodes.length === 0) {
    return (
      <div className="graph-page-container">
        <div className="graph-page-empty">
          <p>노드가 없습니다. 먼저 노드를 생성해주세요.</p>
        </div>
      </div>
    );
  }

  // 데이터 변환
  const d3Nodes = convertNodesToD3Format(graphData.nodes);
  const d3Edges = buildEdgesFromPrerequisites(graphData.nodes);

  return (
    <div className="graph-page-container">
      <div className="graph-page-header">
        <h1>지식 그래프</h1>
        <p className="graph-page-description">
          노드를 드래그하거나 클릭하여 상세 정보를 확인하세요.
        </p>
      </div>

      <div className="graph-page-content">
        <GraphVisualization
          nodes={d3Nodes}
          edges={d3Edges}
          width={1200}
          height={800}
          onNodeClick={handleNodeClick}
        />
      </div>
    </div>
  );
}
