// @TEST:EDITOR-001 | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
import { describe, it, expect } from 'vitest';
import { detectCircularReference } from '../../src/utils/circularRefDetector';
import type { Node } from '../../src/api/nodeApi';

/**
 * circularRefDetector 유틸리티 테스트
 *
 * SPEC 요구사항:
 * - ER-04: prerequisite 추출 시 순환 참조가 감지되면, 시스템은 에러 메시지를 표시하고 저장을 중단해야 한다
 * - CR-02: 순환 참조가 발생하면, 시스템은 "순환 참조 감지: A → B → A" 형식의 에러 메시지를 표시해야 한다
 */
describe('detectCircularReference', () => {
  it('should return null when there is no circular reference', () => {
    // 노드 구조: 1 → 2 → 3 (순환 없음)
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: ['2'] },
      { _id: '2', title: 'Node 2', content: '', type: 'concept', prerequisite: ['3'] },
      { _id: '3', title: 'Node 3', content: '', type: 'concept', prerequisite: [] },
    ];

    const result = detectCircularReference('1', ['2'], allNodes);
    expect(result).toBeNull();
  });

  it('should detect direct circular reference (A → B → A)', () => {
    // 노드 구조: 1 → 2 → 1 (직접 순환)
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: ['2'] },
      { _id: '2', title: 'Node 2', content: '', type: 'concept', prerequisite: ['1'] },
    ];

    const result = detectCircularReference('1', ['2'], allNodes);
    expect(result).toContain('순환 참조 감지');
    expect(result).toContain('1');
    expect(result).toContain('2');
  });

  it('should detect indirect circular reference (A → B → C → A)', () => {
    // 노드 구조: 1 → 2 → 3 → 1 (간접 순환)
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: ['2'] },
      { _id: '2', title: 'Node 2', content: '', type: 'concept', prerequisite: ['3'] },
      { _id: '3', title: 'Node 3', content: '', type: 'concept', prerequisite: ['1'] },
    ];

    const result = detectCircularReference('1', ['2'], allNodes);
    expect(result).toContain('순환 참조 감지');
  });

  it('should detect self-reference (A → A)', () => {
    // 노드 구조: 1 → 1 (자기 참조)
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: [] },
    ];

    const result = detectCircularReference('1', ['1'], allNodes);
    expect(result).toContain('순환 참조 감지');
  });

  it('should handle multiple prerequisites without circular reference', () => {
    // 노드 구조:
    //   1 → [2, 3]
    //   2 → [4]
    //   3 → [4]
    //   4 → []
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: ['2', '3'] },
      { _id: '2', title: 'Node 2', content: '', type: 'concept', prerequisite: ['4'] },
      { _id: '3', title: 'Node 3', content: '', type: 'concept', prerequisite: ['4'] },
      { _id: '4', title: 'Node 4', content: '', type: 'concept', prerequisite: [] },
    ];

    const result = detectCircularReference('1', ['2', '3'], allNodes);
    expect(result).toBeNull();
  });

  it('should handle empty prerequisite array', () => {
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: [] },
    ];

    const result = detectCircularReference('1', [], allNodes);
    expect(result).toBeNull();
  });

  it('should return error message with path format (A → B → C → A)', () => {
    // CR-02: "순환 참조 감지: A → B → A" 형식
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: ['2'] },
      { _id: '2', title: 'Node 2', content: '', type: 'concept', prerequisite: ['3'] },
      { _id: '3', title: 'Node 3', content: '', type: 'concept', prerequisite: ['1'] },
    ];

    const result = detectCircularReference('1', ['2'], allNodes);
    expect(result).toMatch(/순환 참조 감지:/);
    expect(result).toMatch(/→/);
  });

  it('should handle complex graph without circular reference', () => {
    // 노드 구조:
    //   1 → [2, 3, 4]
    //   2 → [5]
    //   3 → [5, 6]
    //   4 → [6]
    //   5 → []
    //   6 → []
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: ['2', '3', '4'] },
      { _id: '2', title: 'Node 2', content: '', type: 'concept', prerequisite: ['5'] },
      { _id: '3', title: 'Node 3', content: '', type: 'concept', prerequisite: ['5', '6'] },
      { _id: '4', title: 'Node 4', content: '', type: 'concept', prerequisite: ['6'] },
      { _id: '5', title: 'Node 5', content: '', type: 'concept', prerequisite: [] },
      { _id: '6', title: 'Node 6', content: '', type: 'concept', prerequisite: [] },
    ];

    const result = detectCircularReference('1', ['2', '3', '4'], allNodes);
    expect(result).toBeNull();
  });

  it('should handle node not found in allNodes array', () => {
    const allNodes: Node[] = [
      { _id: '1', title: 'Node 1', content: '', type: 'concept', prerequisite: [] },
    ];

    // 노드 2는 존재하지 않음
    const result = detectCircularReference('1', ['2'], allNodes);
    expect(result).toBeNull(); // 존재하지 않는 노드는 순환으로 간주하지 않음
  });
});
