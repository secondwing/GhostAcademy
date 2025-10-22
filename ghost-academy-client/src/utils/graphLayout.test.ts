// @TEST:GRAPH-001 | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md

import { describe, it, expect } from 'vitest';
import { convertNodesToD3Format, buildEdgesFromPrerequisites } from './graphLayout';
import type { APINode } from '../types/graph';

describe('graphLayout utilities', () => {
  describe('convertNodesToD3Format', () => {
    it('should convert empty array', () => {
      const result = convertNodesToD3Format([]);
      expect(result).toEqual([]);
    });

    it('should convert single node', () => {
      const apiNode: APINode = {
        _id: 'node1',
        title: 'Test Node',
        type: 'concept',
        prerequisite: []
      };
      const result = convertNodesToD3Format([apiNode]);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'node1',
        title: 'Test Node',
        type: 'concept'
      });
      expect(result[0].x).toBeUndefined();
      expect(result[0].y).toBeUndefined();
    });

    it('should convert multiple nodes', () => {
      const apiNodes: APINode[] = [
        { _id: 'n1', title: 'Node 1', type: 'concept', prerequisite: [] },
        { _id: 'n2', title: 'Node 2', type: 'exercise', prerequisite: ['n1'] }
      ];
      const result = convertNodesToD3Format(apiNodes);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('n1');
      expect(result[1].id).toBe('n2');
    });
  });

  describe('buildEdgesFromPrerequisites', () => {
    it('should return empty array for empty input', () => {
      const result = buildEdgesFromPrerequisites([]);
      expect(result).toEqual([]);
    });

    it('should return empty array when no prerequisites', () => {
      const nodes: APINode[] = [
        { _id: 'n1', title: 'Node 1', type: 'concept', prerequisite: [] }
      ];
      const result = buildEdgesFromPrerequisites(nodes);
      expect(result).toEqual([]);
    });

    it('should build edges from single prerequisite', () => {
      const nodes: APINode[] = [
        { _id: 'n1', title: 'Node 1', type: 'concept', prerequisite: [] },
        { _id: 'n2', title: 'Node 2', type: 'concept', prerequisite: ['n1'] }
      ];
      const result = buildEdgesFromPrerequisites(nodes);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        source: 'n1',
        target: 'n2'
      });
    });

    it('should build edges from multiple prerequisites', () => {
      const nodes: APINode[] = [
        { _id: 'n1', title: 'A', type: 'concept', prerequisite: [] },
        { _id: 'n2', title: 'B', type: 'concept', prerequisite: [] },
        { _id: 'n3', title: 'C', type: 'concept', prerequisite: ['n1', 'n2'] }
      ];
      const result = buildEdgesFromPrerequisites(nodes);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual({ source: 'n1', target: 'n3' });
      expect(result).toContainEqual({ source: 'n2', target: 'n3' });
    });

    it('should handle undefined/null prerequisite arrays', () => {
      const nodes: any[] = [
        { _id: 'n1', title: 'A', type: 'concept', prerequisite: undefined },
        { _id: 'n2', title: 'B', type: 'concept', prerequisite: null }
      ];
      const result = buildEdgesFromPrerequisites(nodes);
      expect(result).toEqual([]);
    });
  });
});
