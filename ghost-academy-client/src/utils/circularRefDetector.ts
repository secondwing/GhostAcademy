// @CODE:EDITOR-001:DOMAIN | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md | TEST: tests/utils/circularRefDetector.test.ts
import type { Node } from '../api/nodeApi';

/**
 * 순환 참조 감지 유틸리티
 *
 * SPEC 요구사항:
 * - ER-04: prerequisite 추출 시 순환 참조가 감지되면 에러 메시지 표시
 * - CR-02: "순환 참조 감지: A → B → A" 형식의 에러 메시지
 *
 * TDD History:
 * - RED: 9개 테스트 케이스 작성 (직접/간접/자기참조/복잡한그래프)
 * - GREEN: DFS 알고리즘 구현, 경로 추적, 에러 메시지 포맷
 * - REFACTOR: 재귀 로직 최적화, 주석 강화
 */

/**
 * DFS(깊이 우선 탐색)를 사용하여 순환 참조 검증
 *
 * @param nodeId - 현재 노드 ID (문자열, MongoDB _id)
 * @param prerequisite - 새로 추가할 prerequisite 배열
 * @param allNodes - 전체 노드 목록
 * @returns 순환 참조가 있으면 에러 메시지, 없으면 null
 *
 * @example
 * // 순환 참조: 1 → 2 → 1
 * detectCircularReference('1', ['2'], allNodes)
 * // returns "순환 참조 감지: 1 → 2 → 1"
 */
export function detectCircularReference(
  nodeId: string,
  prerequisite: string[],
  allNodes: Node[]
): string | null {
  // prerequisite가 비어있으면 순환 없음
  if (!prerequisite || prerequisite.length === 0) {
    return null;
  }

  // 자기 참조 체크 (A → A)
  if (prerequisite.includes(nodeId)) {
    return `순환 참조 감지: ${nodeId} → ${nodeId}`;
  }

  // DFS를 위한 방문 추적 및 경로 기록
  const visited = new Set<string>();
  const path: string[] = [];

  /**
   * DFS 재귀 함수
   * @param currentId - 현재 탐색 중인 노드 ID
   * @returns 순환이 발견되면 true, 아니면 false
   */
  function dfs(currentId: string): boolean {
    // 이미 현재 경로에 있는 노드를 다시 방문 → 순환
    if (path.includes(currentId)) {
      path.push(currentId); // 순환 완성을 위해 추가
      return true;
    }

    // 이미 방문한 노드 (다른 경로에서) → 순환 아님
    if (visited.has(currentId)) {
      return false;
    }

    // 방문 표시 및 경로에 추가
    visited.add(currentId);
    path.push(currentId);

    // 현재 노드 찾기 (_id를 문자열로 비교)
    const currentNode = allNodes.find((n) => n._id === currentId);

    // 노드가 없으면 순환 아님 (존재하지 않는 노드)
    if (!currentNode || !currentNode.prerequisite) {
      path.pop();
      return false;
    }

    // prerequisite를 재귀적으로 탐색
    for (const prereqId of currentNode.prerequisite) {
      if (dfs(prereqId)) {
        return true; // 순환 발견
      }
    }

    // 경로에서 제거 (백트래킹)
    path.pop();
    return false;
  }

  // 모든 prerequisite에 대해 DFS 수행
  for (const prereqId of prerequisite) {
    path.length = 0; // 경로 초기화
    path.push(nodeId); // 시작 노드 추가

    if (dfs(prereqId)) {
      // CR-02: "순환 참조 감지: A → B → A" 형식
      return `순환 참조 감지: ${path.join(' → ')}`;
    }
  }

  return null; // 순환 없음
}
