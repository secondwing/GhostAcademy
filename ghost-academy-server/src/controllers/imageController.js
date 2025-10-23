// @CODE:IMAGE-001:CONTROLLER | SPEC: SPEC-IMAGE-001.md | TEST: tests/controllers/imageController.test.js

const { v4: uuidv4 } = require('uuid');
const Image = require('../models/Image');
const { validateImageFile, sanitizeFilename } = require('../utils/imageValidator');
const { LocalFileStorage } = require('../utils/imageStorage');
const path = require('path');

// 저장소 인스턴스 생성
const storage = new LocalFileStorage();

/**
 * 이미지 업로드 컨트롤러
 *
 * POST /api/images/upload
 * Content-Type: multipart/form-data
 * Body: { image: File, nodeId?: string }
 */
async function uploadImage(req, res) {
  try {
    // 1. 파일 존재 확인
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: '파일이 업로드되지 않았습니다.'
        }
      });
    }

    const { buffer, mimetype, originalname, size } = req.file;
    const { nodeId } = req.body;

    // 2. 파일 검증 (MIME 타입, 크기, Magic Number)
    const validation = validateImageFile(buffer, mimetype, size);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    // 3. UUID 생성 및 파일명 생성
    const imageId = uuidv4();
    const extension = path.extname(originalname) || '.jpg';
    const filename = `${imageId}${extension}`;

    // 4. 파일 저장 (Local File Storage)
    await storage.save(buffer, {
      filename,
      mimeType: mimetype
    });

    // 5. 메타데이터 DB 저장
    const imageUrl = `/api/images/${imageId}`;
    const imageDoc = await Image.create({
      id: imageId,
      nodeId: nodeId || null,
      filename,
      originalName: sanitizeFilename(originalname),
      mimeType: mimetype,
      size,
      url: imageUrl
    });

    // 6. 성공 응답
    return res.status(201).json({
      success: true,
      data: {
        imageId,
        url: imageUrl,
        markdown: `![image description](${imageUrl})`,
        filename,
        size,
        mimeType: mimetype
      }
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '이미지 업로드 중 오류가 발생했습니다.'
      }
    });
  }
}

/**
 * 이미지 조회 컨트롤러
 *
 * GET /api/images/:imageId
 * Returns: Image binary data
 */
async function getImage(req, res) {
  try {
    const { imageId } = req.params;

    // 1. DB에서 이미지 메타데이터 조회
    const imageDoc = await Image.findOne({ id: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'IMAGE_NOT_FOUND',
          message: '이미지를 찾을 수 없습니다.'
        }
      });
    }

    // 2. 파일 스토리지에서 이미지 조회
    const imageBuffer = await storage.get(imageDoc.filename);

    // 3. 이미지 반환 (Content-Type 헤더 설정)
    res.setHeader('Content-Type', imageDoc.mimeType);
    res.setHeader('Content-Length', imageBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1년 캐시

    return res.send(imageBuffer);
  } catch (error) {
    console.error('Image retrieval error:', error);

    if (error.message.includes('찾을 수 없습니다')) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'IMAGE_NOT_FOUND',
          message: '이미지를 찾을 수 없습니다.'
        }
      });
    }

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '이미지 조회 중 오류가 발생했습니다.'
      }
    });
  }
}

/**
 * 이미지 삭제 컨트롤러
 *
 * DELETE /api/images/:imageId
 */
async function deleteImage(req, res) {
  try {
    const { imageId } = req.params;

    // 1. DB에서 이미지 메타데이터 조회
    const imageDoc = await Image.findOne({ id: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'IMAGE_NOT_FOUND',
          message: '이미지를 찾을 수 없습니다.'
        }
      });
    }

    // 2. 파일 스토리지에서 삭제
    await storage.delete(imageDoc.filename);

    // 3. DB에서 메타데이터 삭제
    await Image.deleteOne({ id: imageId });

    // 4. 성공 응답
    return res.status(200).json({
      success: true,
      message: '이미지가 삭제되었습니다.'
    });
  } catch (error) {
    console.error('Image deletion error:', error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '이미지 삭제 중 오류가 발생했습니다.'
      }
    });
  }
}

/**
 * imageId로 이미지 삭제 (내부 사용, cascade 삭제용)
 */
async function deleteImageById(imageId) {
  const imageDoc = await Image.findOne({ id: imageId });
  if (imageDoc) {
    await storage.delete(imageDoc.filename);
    await Image.deleteOne({ id: imageId });
  }
}

module.exports = {
  uploadImage,
  getImage,
  deleteImage,
  deleteImageById
};
