// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md
/**
 * Node API Client
 *
 * Backend API와 통신하기 위한 HTTP 클라이언트
 */
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface Node {
  _id?: string;
  title: string;
  content: string;
  type: string;
  tags?: string[];
  prerequisite?: string[]; // @CODE:EDITOR-001:DATA | 노드 간 의존성 (최대 10개, MongoDB _id)
  createdAt?: Date;
  updatedAt?: Date;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface NodesData {
  nodes: Node[];
  count: number;
}

export const nodeApi = {
  /**
   * 노드 목록 조회
   */
  getAll: () => axios.get<ApiResponse<NodesData>>(`${API_URL}/api/nodes`),

  /**
   * 노드 생성
   */
  create: (data: Omit<Node, '_id' | 'createdAt' | 'updatedAt'>) =>
    axios.post<ApiResponse<Node>>(`${API_URL}/api/nodes`, data),

  /**
   * 노드 조회
   */
  getById: (id: string) => axios.get<ApiResponse<Node>>(`${API_URL}/api/nodes/${id}`),

  /**
   * 노드 수정
   */
  update: (id: string, data: Partial<Omit<Node, '_id' | 'createdAt' | 'updatedAt'>>) =>
    axios.put<ApiResponse<Node>>(`${API_URL}/api/nodes/${id}`, data),

  /**
   * 노드 삭제
   */
  delete: (id: string) => axios.delete<ApiResponse<{ message: string; data: Node }>>(`${API_URL}/api/nodes/${id}`),
};
