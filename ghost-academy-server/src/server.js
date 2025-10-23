// @CODE:NODE-001:INFRA | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// @CODE:GRAPH-001:INFRA | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md | TEST: tests/routes/graph.test.js
// Express 서버 진입점

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import connectDatabase from './config/database.js';
import nodeRoutes from './routes/nodes.js';
import graphRoutes from './routes/graph.js';
import imageRoutes from './routes/image.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// 보안 헤더 설정 (CSP 수정: 이미지 로드 허용)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'http://localhost:3000', 'http://localhost:5173'],
      },
    },
  })
);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json()); // JSON 파싱
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1분
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // 100 요청
  message: '요청 횟수 초과. 잠시 후 다시 시도하세요.',
});
app.use('/api/', limiter);

// Routes
app.use('/api/nodes/graph', graphRoutes); // Graph routes must be registered before general node routes
app.use('/api/nodes', nodeRoutes);
app.use('/api/images', imageRoutes); // Image upload and retrieval routes

// Health Check
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
  });
});

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: '요청한 리소스를 찾을 수 없습니다',
  });
});

// Error Handler
app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error('❌ 서버 오류:', err.stack);

  res.status(err.status || 500).json({
    error: err.name || 'Internal Server Error',
    message: err.message || '서버 오류가 발생했습니다',
  });
});

// 서버 시작
if (process.env.NODE_ENV !== 'test') {
  connectDatabase().then(() => {
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`🚀 서버 시작: http://localhost:${PORT}`);
    });
  });
}

export default app;
