// @CODE:EDITOR-001:DOMAIN | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md | TEST: tests/utils/prerequisiteExtractor.test.ts
/**
 * prerequisite 추출 유틸리티
 *
 * SPEC 요구사항:
 * - ER-03: 마크다운에서 모든 [[NODE-ID]] 패턴을 추출
 * - CR-01: prerequisite 배열 크기가 10개를 초과하면 거부
 *
 * TDD History:
 * - RED: 9개 테스트 케이스 작성 (단일/다중/중복/빈값/코드블록 처리)
 * - GREEN: 정규표현식 기반 구현, Set으로 중복 제거, 최대 10개 제한
 * - REFACTOR: 타입 안전성 강화, JSDoc 추가
 */

/**
 * 마크다운 텍스트에서 [[NODE-ID]] 패턴을 추출하여 문자열 배열로 반환
 *
 * @param markdown - 마크다운 텍스트
 * @returns 추출된 노드 ID 배열 (중복 제거, 최대 10개)
 *
 * @example
 * extractPrerequisites('이 노드는 [[1]]과 [[2]]에 의존합니다.')
 * // returns ['1', '2']
 */
export function extractPrerequisites(markdown: string): string[] {
  if (!markdown || markdown.trim() === '') {
    return [];
  }

  // [[숫자]] 패턴을 찾는 정규표현식 (숫자 ID 또는 MongoDB ObjectId)
  const pattern = /\[\[(\d+|[a-f0-9]{24})\]\]/g;
  const matches = markdown.matchAll(pattern);

  // 추출된 ID를 Set으로 중복 제거
  const uniqueIds = new Set<string>();

  for (const match of matches) {
    const id = match[1];
    if (id) {
      uniqueIds.add(id);
    }
  }

  // CR-01: 최대 10개로 제한
  const result = Array.from(uniqueIds).slice(0, 10);

  return result;
}
