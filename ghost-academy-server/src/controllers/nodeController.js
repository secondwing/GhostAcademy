// @CODE:NODE-001:DOMAIN | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: tests/routes/nodes.test.js
// Node CRUD 비즈니스 로직

import Node from '../models/Node.js';

/**
 * 모든 노드 조회
 * @route GET /api/nodes
 */
export const getAllNodes = async (_req, res) => {
  try {
    const nodes = await Node.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        nodes,
        count: nodes.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: '노드 목록 조회 중 오류가 발생했습니다',
    });
  }
};

/**
 * 새 노드 생성
 * @route POST /api/nodes
 */
export const createNode = async (req, res) => {
  try {
    console.log('🟢 POST /api/nodes 요청 받음');
    console.log('🟢 Request body:', req.body);

    const { title, content, type, tags, prerequisite } = req.body;

    // 입력 검증
    if (!title || title.trim() === '') {
      console.log('❌ Validation Error: title is empty');
      return res.status(400).json({
        error: 'ValidationError',
        message: '노드 제목은 필수 항목입니다',
      });
    }

    console.log('🟡 Creating new Node...');
    const node = new Node({
      title: title.trim(),
      content: content || '',
      type: type || 'concept',
      tags: tags || [],
      prerequisite: prerequisite || [], // @CODE:EDITOR-001:DATA | 노드 간 의존성
    });

    console.log('🟡 Saving node to MongoDB...');
    await node.save();
    console.log('✅ Node saved successfully:', node);

    res.status(201).json({
      success: true,
      data: node,
    });
  } catch (error) {
    console.error('❌ Error in createNode:', error);
    console.error('❌ Error name:', error.name);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'ValidationError',
        message: error.message,
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: '노드 생성 중 오류가 발생했습니다',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * 노드 ID로 조회
 * @route GET /api/nodes/:id
 */
export const getNodeById = async (req, res) => {
  try {
    const node = await Node.findById(req.params.id);

    if (!node) {
      return res.status(404).json({
        error: 'NotFound',
        message: '노드를 찾을 수 없습니다',
      });
    }

    res.status(200).json({
      success: true,
      data: node,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        error: 'ValidationError',
        message: '유효하지 않은 노드 ID입니다',
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: '노드 조회 중 오류가 발생했습니다',
    });
  }
};

/**
 * 노드 수정
 * @route PUT /api/nodes/:id
 */
export const updateNode = async (req, res) => {
  try {
    const { title, content, type, tags, prerequisite } = req.body;

    console.log('🟡 [UPDATE] Node ID:', req.params.id);
    console.log('🟡 [UPDATE] Content length:', content?.length);
    console.log('🟡 [UPDATE] Content preview:', content?.substring(0, 200));

    const node = await Node.findByIdAndUpdate(
      req.params.id,
      { title, content, type, tags, prerequisite }, // @CODE:EDITOR-001:DATA | prerequisite 업데이트
      { new: true, runValidators: true }
    );

    if (!node) {
      return res.status(404).json({
        error: 'NotFound',
        message: '노드를 찾을 수 없습니다',
      });
    }

    console.log('✅ [UPDATE] Node saved, content length:', node.content?.length);
    console.log('✅ [UPDATE] Saved content preview:', node.content?.substring(0, 200));

    res.status(200).json({
      success: true,
      data: node,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'ValidationError',
        message: error.message,
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: '노드 수정 중 오류가 발생했습니다',
    });
  }
};

/**
 * 노드 삭제
 * @route DELETE /api/nodes/:id
 */
export const deleteNode = async (req, res) => {
  try {
    const node = await Node.findById(req.params.id);

    if (!node) {
      return res.status(404).json({
        error: 'NotFound',
        message: '노드를 찾을 수 없습니다',
      });
    }

    // @CODE:IMAGE-001:CASCADE - 노드 삭제 시 연결된 이미지 cascade 삭제
    if (node.content) {
      // Markdown에서 이미지 URL 추출: ![...](...) 또는 /api/images/{imageId}
      const imageUrlPattern = /\/api\/images\/([a-f0-9-]+)/gi;
      const matches = node.content.matchAll(imageUrlPattern);

      // 동적 import로 imageController 로드
      const { deleteImageById } = await import('./imageController.mjs');

      for (const match of matches) {
        const imageId = match[1];
        try {
          await deleteImageById(imageId);
          console.log(`✓ Cascade deleted image: ${imageId}`);
        } catch (err) {
          console.error(`✗ Failed to delete image ${imageId}:`, err.message);
          // 이미지 삭제 실패는 노드 삭제를 막지 않음
        }
      }
    }

    // 노드 삭제
    await Node.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: '노드가 삭제되었습니다',
      data: node,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: '노드 삭제 중 오류가 발생했습니다',
    });
  }
};
