// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md
import type { NodeFormData } from '../schemas/nodeForm';

/**
 * 노드 API 클라이언트
 *
 * NOTE: 실제 Backend API 미구현 상태로 Mock 인터페이스만 정의
 */

export interface NodeResponse {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 노드 생성
 */
export async function createNode(data: NodeFormData): Promise<NodeResponse> {
  const response = await fetch('/api/nodes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('노드 생성에 실패했습니다');
  }

  return response.json();
}

/**
 * 노드 조회
 */
export async function getNode(id: number): Promise<NodeResponse> {
  const response = await fetch(`/api/nodes/${id}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('노드를 찾을 수 없습니다');
    }
    throw new Error('노드 조회에 실패했습니다');
  }

  return response.json();
}

/**
 * 노드 수정
 */
export async function updateNode(
  id: number,
  data: NodeFormData
): Promise<NodeResponse> {
  const response = await fetch(`/api/nodes/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('노드 수정에 실패했습니다');
  }

  return response.json();
}

/**
 * 노드 삭제
 */
export async function deleteNode(id: number): Promise<void> {
  const response = await fetch(`/api/nodes/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('노드 삭제에 실패했습니다');
  }
}
