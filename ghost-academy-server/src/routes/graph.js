// @CODE:GRAPH-001:API | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: tests/routes/graph.test.js
// Graph API Routes

import express from 'express';
import { getGraphData } from '../controllers/graphController.js';

const router = express.Router();

// GET /api/nodes/graph - 그래프 데이터 조회
router.get('/', getGraphData);

export default router;
