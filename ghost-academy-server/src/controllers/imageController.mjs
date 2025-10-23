// @CODE:IMAGE-001:CONTROLLER | SPEC: SPEC-IMAGE-001.md

import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import Image from '../models/Image.js';
import { createRequire } from 'module';

// imageValidator와 imageStorage는 CommonJS이므로 require 필요
const require = createRequire(import.meta.url);
const { validateImageFile, sanitizeFilename } = require('../utils/imageValidator.js');
const { LocalFileStorage } = require('../utils/imageStorage.js');

const storage = new LocalFileStorage();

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

    const imageUrl = `/api/images/${imageId}`;
    await Image.create({
      id: imageId,
      nodeId: nodeId || null,
      filename,
      originalName: sanitizeFilename(originalname),
      mimeType: mimetype,
      size,
      url: imageUrl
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
    const imageDoc = await Image.findOne({ id: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }

    const imageBuffer = await storage.get(imageDoc.filename);
    res.setHeader('Content-Type', imageDoc.mimeType);
    res.setHeader('Content-Length', imageBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000');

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
    const imageDoc = await Image.findOne({ id: imageId });

    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        error: { code: 'IMAGE_NOT_FOUND', message: '이미지를 찾을 수 없습니다.' }
      });
    }

    await storage.delete(imageDoc.filename);
    await Image.deleteOne({ id: imageId });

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
  const imageDoc = await Image.findOne({ id: imageId });
  if (imageDoc) {
    await storage.delete(imageDoc.filename);
    await Image.deleteOne({ id: imageId });
  }
}
