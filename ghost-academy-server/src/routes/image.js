// @CODE:IMAGE-001:ROUTES | SPEC: SPEC-IMAGE-001.md

import express from 'express';
import multer from 'multer';
import {
  uploadImage,
  getImage,
  deleteImage,
  updateImageMetadata,
  getImageMetadata
} from '../controllers/imageController.mjs';

const router = express.Router();

// Multer 설정 (메모리 스토리지 사용)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1 // 한 번에 1개 파일만
  },
  fileFilter: (req, file, cb) => {
    // MIME 타입 사전 검증
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WebP, SVG allowed.'));
    }
  }
});

// POST /api/images/upload - 이미지 업로드
router.post('/upload', upload.single('image'), uploadImage);

// GET /api/images/:imageId - 이미지 조회
router.get('/:imageId', getImage);

// GET /api/images/:imageId/metadata - 이미지 메타데이터 조회 (IMAGE-001)
router.get('/:imageId/metadata', getImageMetadata);

// PATCH /api/images/:imageId/metadata - 이미지 메타데이터 업데이트 (IMAGE-001)
router.patch('/:imageId/metadata', updateImageMetadata);

// DELETE /api/images/:imageId - 이미지 삭제
router.delete('/:imageId', deleteImage);

export default router;
