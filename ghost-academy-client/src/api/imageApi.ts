// @CODE:IMAGE-001:CLIENT | SPEC: SPEC-IMAGE-001.md

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface ImageMetadata {
  imageId: string;
  url: string;
  markdown: string;
  filename: string;
  size: number;
  mimeType: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * 이미지 업로드 API
 *
 * @param file - 업로드할 이미지 파일
 * @param nodeId - 연결할 노드 ID (optional)
 * @returns 업로드된 이미지 메타데이터
 */
export const uploadImage = async (
  file: File,
  nodeId?: string
): Promise<ApiResponse<ImageMetadata>> => {
  const formData = new FormData();
  formData.append('image', file);
  if (nodeId) {
    formData.append('nodeId', nodeId);
  }

  const response = await axios.post<ApiResponse<ImageMetadata>>(
    `${API_URL}/api/images/upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

/**
 * 이미지 URL 생성
 *
 * @param imageId - 이미지 ID
 * @returns 이미지 접근 URL
 */
export const getImageUrl = (imageId: string): string => {
  return `${API_URL}/api/images/${imageId}`;
};

/**
 * 이미지 삭제 API
 *
 * @param imageId - 삭제할 이미지 ID
 */
export const deleteImage = async (imageId: string): Promise<ApiResponse<{ message: string }>> => {
  const response = await axios.delete<ApiResponse<{ message: string }>>(
    `${API_URL}/api/images/${imageId}`
  );

  return response.data;
};

export const imageApi = {
  uploadImage,
  getImageUrl,
  deleteImage,
};

export default imageApi;
