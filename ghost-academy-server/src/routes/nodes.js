// @CODE:NODE-001:API | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: tests/routes/nodes.test.js
// Node CRUD API 라우트

import express from 'express';
import {
  getAllNodes,
  createNode,
  getNodeById,
  updateNode,
  deleteNode,
} from '../controllers/nodeController.js';

const router = express.Router();

// GET /api/nodes - 노드 목록 조회
router.get('/', getAllNodes);

// POST /api/nodes - 노드 생성
router.post('/', createNode);

// GET /api/nodes/:id - 노드 조회
router.get('/:id', getNodeById);

// PUT /api/nodes/:id - 노드 수정
router.put('/:id', updateNode);

// DELETE /api/nodes/:id - 노드 삭제
router.delete('/:id', deleteNode);

export default router;
