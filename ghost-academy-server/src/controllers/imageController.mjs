// @CODE:IMAGE-001:CONTROLLER | SPEC: SPEC-IMAGE-001.md

import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import sharp from 'sharp';
import Image from '../models/Image.js';
import { validateImageFile, sanitizeFilename } from '../utils/imageValidator.js';
import { LocalFileStorage } from '../utils/imageStorage.js';

const storage = new LocalFileStorage();

// 서버 URL 설정 (환경 변수 또는 기본값)
const getServerUrl = () => {
  const host = process.env.SERVER_HOST || 'localhost';
  const port = process.env.PORT || 3000;
  const protocol = process.env.SERVER_PROTOCOL || 'http';
  return `${protocol}://${host}:${port}`;
};

export async function uploadImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_FILE', message: '파일이 업로드되지 않았습니다.' }
      });
    }

    const { buffer, mimetype, originalname, size } = req.file;
    const { nodeId } = req.body;

    const validation = validateImageFile(buffer, mimetype, size);
    if (!validation.isValid) {
      return res.status(400).json({ success: false, error: validation.error });
    }

    const imageId = uuidv4();
    const extension = path.extname(originalname) || '.jpg';
    const filename = `${imageId}${extension}`;

    await storage.save(buffer, { filename, mimeType: mimetype });

    // 상대 URL 사용 (Vite 프록시 또는 같은 도메인에서 작동)
    const imageUrl = `/api/images/${imageId}`;
    await Image.create({
      imageId: imageId,
      nodeId: nodeId || null,
      filename,
      originalName: sanitizeFilename(originalname),
      mimeType: mimetype,
      size,
      url: imageUrl,
      metadata: {} // 기본 빈 메타데이터
    });

    return res.status(201).json({
      success: true,
      data: { imageId, url: imageUrl, markdown: `![image description](${imageUrl})`, filename, size, mimeType: mimetype }
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '이미지 업로드 중 오류가 발생했습니다.' }
    });
  }
}

export async function getImage(req, res) {
  try {
    const { imageId } = req.params;
    const { width, height } = req.query;

    const imageDoc = await Image.findOne({ imageId: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }

    let imageBuffer = await storage.get(imageDoc.filename);

    // IMAGE-001: 쿼리 파라미터로 리사이징 요청 시 sharp 사용
    if (width || height) {
      const widthNum = width ? parseInt(width, 10) : null;
      const heightNum = height ? parseInt(height, 10) : null;

      console.log(`[getImage] Resizing ${imageId}: width=${widthNum}, height=${heightNum}`);

      imageBuffer = await sharp(imageBuffer)
        .resize(widthNum, heightNum, {
          fit: 'inside', // 비율 유지하며 지정된 크기 안에 맞춤
          withoutEnlargement: true, // 원본보다 크게 확대하지 않음
        })
        .toBuffer();
    }

    res.setHeader('Content-Type', imageDoc.mimeType);
    res.setHeader('Content-Length', imageBuffer.length);
    // 캐시 컨트롤: 쿼리 파라미터별로 다른 캐시
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Vary', 'Accept-Encoding');

    return res.send(imageBuffer);
  } catch (error) {
    console.error('Image retrieval error:', error);
    if (error.message.includes('찾을 수 없습니다')) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '이미지 조회 중 오류가 발생했습니다.' }
    });
  }
}

export async function deleteImage(req, res) {
  try {
    const { imageId } = req.params;
    const imageDoc = await Image.findOne({ imageId: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }

    await storage.delete(imageDoc.filename);
    await Image.deleteOne({ imageId: imageId });

    return res.status(200).json({ success: true, message: '이미지가 삭제되었습니다.' });
  } catch (error) {
    console.error('Image deletion error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '이미지 삭제 중 오류가 발생했습니다.' }
    });
  }
}

export async function deleteImageById(imageId) {
  const imageDoc = await Image.findOne({ imageId: imageId });
  if (imageDoc) {
    await storage.delete(imageDoc.filename);
    await Image.deleteOne({ imageId: imageId });
  }
}

// IMAGE-001: 이미지 메타데이터 업데이트 (PATCH /api/images/:imageId/metadata)
export async function updateImageMetadata(req, res) {
  try {
    const { imageId } = req.params;
    const metadata = req.body;

    // 이미지 문서 조회
    const imageDoc = await Image.findOne({ imageId: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }

    // 메타데이터 부분 업데이트 (Partial update)
    const updatedMetadata = { ...imageDoc.metadata, ...metadata };

    // null 값은 제거 (사용자가 명시적으로 null 전달 시)
    Object.keys(updatedMetadata).forEach(key => {
      if (updatedMetadata[key] === null) {
        delete updatedMetadata[key];
      }
    });

    imageDoc.metadata = updatedMetadata;
    await imageDoc.save();

    return res.status(200).json({
      success: true,
      data: {
        imageId: imageDoc.imageId,
        metadata: imageDoc.metadata
      }
    });
  } catch (error) {
    console.error('Image metadata update error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '메타데이터 업데이트 중 오류가 발생했습니다.' }
    });
  }
}

// IMAGE-001: 이미지 메타데이터 조회 (GET /api/images/:imageId/metadata)
export async function getImageMetadata(req, res) {
  try {
    const { imageId } = req.params;
    const imageDoc = await Image.findOne({ imageId: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        imageId: imageDoc.imageId,
        metadata: imageDoc.metadata || {}
      }
    });
  } catch (error) {
    console.error('Image metadata retrieval error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '메타데이터 조회 중 오류가 발생했습니다.' }
    });
  }
}
