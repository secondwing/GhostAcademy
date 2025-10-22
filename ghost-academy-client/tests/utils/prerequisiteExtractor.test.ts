// @TEST:EDITOR-001 | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
import { describe, it, expect } from 'vitest';
import { extractPrerequisites } from '../../src/utils/prerequisiteExtractor';

/**
 * prerequisiteExtractor 유틸리티 테스트
 *
 * SPEC 요구사항:
 * - ER-03: 사용자가 폼을 제출하면, 시스템은 마크다운에서 모든 [[NODE-ID]] 패턴을 추출해야 한다
 * - CR-01: prerequisite 배열 크기가 10개를 초과하면, 시스템은 추가 링크 삽입을 거부해야 한다
 */
describe('extractPrerequisites', () => {
  it('should extract single node ID from markdown', () => {
    const markdown = '이 노드를 이해하려면 [[1]]을 먼저 학습하세요.';
    const result = extractPrerequisites(markdown);

    expect(result).toEqual(['1']);
  });

  it('should extract multiple node IDs from markdown', () => {
    const markdown = '이 노드는 [[1]], [[5]], [[10]]에 의존합니다.';
    const result = extractPrerequisites(markdown);

    expect(result).toEqual(['1', '5', '10']);
  });

  it('should remove duplicates and return unique IDs', () => {
    const markdown = '[[1]]과 [[2]] 그리고 다시 [[1]]을 참조합니다.';
    const result = extractPrerequisites(markdown);

    expect(result).toEqual(['1', '2']);
  });

  it('should return empty array when no node links found', () => {
    const markdown = '링크가 없는 일반 텍스트입니다.';
    const result = extractPrerequisites(markdown);

    expect(result).toEqual([]);
  });

  it('should ignore invalid patterns like [[text]] or [[]]', () => {
    const markdown = '유효한 링크 [[5]]와 무효한 링크 [[text]] [[]]';
    const result = extractPrerequisites(markdown);

    expect(result).toEqual(['5']);
  });

  it('should handle multi-line markdown', () => {
    const markdown = `
# 제목
이 노드는 [[1]]에 의존합니다.

## 섹션
그리고 [[2]]도 필요합니다.
    `;
    const result = extractPrerequisites(markdown);

    expect(result).toEqual(['1', '2']);
  });

  it('should limit to maximum 10 prerequisite IDs', () => {
    // CR-01: prerequisite 배열 크기가 10개를 초과하면 거부
    const markdown = '[[1]] [[2]] [[3]] [[4]] [[5]] [[6]] [[7]] [[8]] [[9]] [[10]] [[11]] [[12]]';
    const result = extractPrerequisites(markdown);

    expect(result.length).toBeLessThanOrEqual(10);
    expect(result).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  });

  it('should handle empty string', () => {
    const result = extractPrerequisites('');
    expect(result).toEqual([]);
  });

  it('should handle markdown with code blocks containing [[]]', () => {
    const markdown = `
유효한 링크 [[5]]

\`\`\`javascript
const pattern = /\\[\\[\\d+\\]\\]/g;
\`\`\`

또 다른 링크 [[10]]
    `;
    const result = extractPrerequisites(markdown);

    // 코드 블록 내부는 제외하고 실제 링크만 추출
    expect(result).toContain('5');
    expect(result).toContain('10');
  });
});
