// @TEST:GRAPH-001 | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { graphApi } from './graphApi';

// Mock fetch
global.fetch = vi.fn();

describe('graphApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getGraphData', () => {
    it('should fetch graph data successfully', async () => {
      const mockData = {
        success: true,
        data: {
          nodes: [
            { _id: 'n1', title: 'Node 1', type: 'concept', prerequisite: [] }
          ],
          edges: []
        }
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData
      });

      const result = await graphApi.getGraphData();

      expect(result).toEqual(mockData.data);
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:3000/api/nodes/graph');
    });

    it('should throw error when API fails', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500
      });

      await expect(graphApi.getGraphData()).rejects.toThrow('Failed to fetch graph data');
    });

    it('should throw error on network failure', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      await expect(graphApi.getGraphData()).rejects.toThrow();
    });
  });
});
