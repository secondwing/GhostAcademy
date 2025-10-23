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

// IMAGE-001: 이미지 메타데이터 타입 (DB 저장용)
export interface ImageMetadataType {
  width?: number;
  height?: number;
  align?: 'left' | 'center' | 'right';
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  rotation?: number;
  filter?: string;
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

/**
 * IMAGE-001: 이미지 메타데이터 업데이트 API
 *
 * @param imageId - 이미지 ID
 * @param metadata - 업데이트할 메타데이터 (부분 업데이트)
 * @returns 업데이트된 메타데이터
 */
export const updateImageMetadata = async (
  imageId: string,
  metadata: Partial<ImageMetadataType>
): Promise<ApiResponse<{ imageId: string; metadata: ImageMetadataType }>> => {
  const response = await axios.patch<ApiResponse<{ imageId: string; metadata: ImageMetadataType }>>(
    `${API_URL}/api/images/${imageId}/metadata`,
    metadata
  );

  return response.data;
};

/**
 * IMAGE-001: 이미지 메타데이터 조회 API
 *
 * @param imageId - 이미지 ID
 * @returns 이미지 메타데이터
 */
export const getImageMetadata = async (
  imageId: string
): Promise<ApiResponse<{ imageId: string; metadata: ImageMetadataType }>> => {
  const response = await axios.get<ApiResponse<{ imageId: string; metadata: ImageMetadataType }>>(
    `${API_URL}/api/images/${imageId}/metadata`
  );

  return response.data;
};

export const imageApi = {
  uploadImage,
  getImageUrl,
  deleteImage,
  updateImageMetadata,
  getImageMetadata,
};

export default imageApi;
