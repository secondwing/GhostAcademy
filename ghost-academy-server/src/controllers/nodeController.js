// @CODE:NODE-001:DOMAIN | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: tests/routes/nodes.test.js
// Node CRUD 비즈니스 로직

import Node from '../models/Node.js';

/**
 * 새 노드 생성
 * @route POST /api/nodes
 */
export const createNode = async (req, res) => {
  try {
    const { title, content, type, tags } = req.body;

    // 입력 검증
    if (!title || title.trim() === '') {
      return res.status(400).json({
        error: 'ValidationError',
        message: '노드 제목은 필수 항목입니다',
      });
    }

    const node = new Node({
      title: title.trim(),
      content: content || '',
      type: type || 'concept',
      tags: tags || [],
    });

    await node.save();

    res.status(201).json({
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
      message: '노드 생성 중 오류가 발생했습니다',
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
    const { title, content, type, tags } = req.body;

    const node = await Node.findByIdAndUpdate(
      req.params.id,
      { title, content, type, tags },
      { new: true, runValidators: true }
    );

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
    const node = await Node.findByIdAndDelete(req.params.id);

    if (!node) {
      return res.status(404).json({
        error: 'NotFound',
        message: '노드를 찾을 수 없습니다',
      });
    }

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
