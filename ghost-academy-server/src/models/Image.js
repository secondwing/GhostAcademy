// @CODE:IMAGE-001:MODEL | SPEC: SPEC-IMAGE-001.md | TEST: tests/models/Image.test.js

/**
 * Image 모델 - 이미지 메타데이터 저장
 *
 * 기능:
 * - 업로드된 이미지의 메타데이터 저장
 * - 노드와의 연결 관리 (cascade 삭제용)
 * - 타임스탬프 자동 관리
 */

import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    // UUID 기반 고유 식별자
    id: {
      type: String,
      required: [true, '이미지 ID는 필수입니다.'],
      unique: true,
      index: true
    },

    // 연결된 노드 ID (cascade 삭제용, optional)
    nodeId: {
      type: String,
      default: null,
      index: true // 노드별 이미지 조회 최적화
    },

    // 저장된 파일명 (UUID 기반, 실제 파일 시스템 파일명)
    filename: {
      type: String,
      required: [true, '파일명은 필수입니다.']
    },

    // 원본 파일명 (사용자가 업로드한 파일명, 메타데이터용)
    originalName: {
      type: String,
      required: false,
      default: ''
    },

    // MIME 타입 (image/jpeg, image/png, image/webp, image/svg+xml)
    mimeType: {
      type: String,
      required: [true, 'MIME 타입은 필수입니다.'],
      enum: {
        values: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
        message: '허용된 MIME 타입이 아닙니다. (jpeg, png, webp, svg만 허용)'
      }
    },

    // 파일 크기 (bytes)
    size: {
      type: Number,
      required: [true, '파일 크기는 필수입니다.'],
      min: [0, '파일 크기는 0 이상이어야 합니다.'],
      max: [5 * 1024 * 1024, '파일 크기는 5MB를 초과할 수 없습니다.']
    },

    // 접근 URL (/api/images/:imageId)
    url: {
      type: String,
      required: [true, 'URL은 필수입니다.']
    }
  },
  {
    // 타임스탬프 자동 관리
    timestamps: true,

    // JSON 변환 시 _id, __v 제외
    toJSON: {
      transform: (doc, ret) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// 인덱스 설정 (성능 최적화)
imageSchema.index({ createdAt: -1 }); // 최신 이미지 조회
imageSchema.index({ nodeId: 1, createdAt: -1 }); // 노드별 최신 이미지 조회 (복합 인덱스)

const Image = mongoose.model('Image', imageSchema);

export default Image;
