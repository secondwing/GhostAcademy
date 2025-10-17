# NODE-001 구현 계획서

## 개요

이 문서는 노드 시스템 CRUD 및 Markdown 에디터, 코드 실행 환경 구현을 위한 세부 계획을 정의합니다.

---

## 1. Backend 구현 (ghost-academy-server)

### 1.1 MongoDB 스키마 (src/models/Node.js)

**목표**: 노드 데이터 구조 정의

```javascript
const mongoose = require('mongoose');

const NodeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  type: {
    type: String,
    enum: ['concept', 'practice', 'quiz', 'project'],
    required: true
  },
  content: {
    type: String,
    maxlength: 1048576 // 1MB
  },
  codeBlocks: [{
    language: {
      type: String,
      default: 'javascript'
    },
    code: String
  }],
  tags: [String],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// 인덱스 추가 (검색 성능 향상)
NodeSchema.index({ userId: 1, createdAt: -1 });
NodeSchema.index({ tags: 1 });

module.exports = mongoose.model('Node', NodeSchema);
```

**검증 규칙**:
- 제목 필수, 100자 이하
- 타입은 4가지 enum 중 하나
- 콘텐츠 크기 1MB 이하
- userId 필수 (인증된 사용자만 생성 가능)

---

### 1.2 API 라우터 (src/routes/nodes.js)

**목표**: RESTful API 엔드포인트 정의

```javascript
const express = require('express');
const router = express.Router();
const nodeController = require('../controllers/nodeController');
const authMiddleware = require('../middlewares/auth');

// 모든 라우트에 인증 미들웨어 적용
router.use(authMiddleware);

// CRUD 엔드포인트
router.post('/', nodeController.createNode);
router.get('/:id', nodeController.getNode);
router.put('/:id', nodeController.updateNode);
router.delete('/:id', nodeController.deleteNode);

// 추가 엔드포인트 (선택)
router.get('/', nodeController.listNodes); // 사용자별 노드 목록

module.exports = router;
```

---

### 1.3 컨트롤러 (src/controllers/nodeController.js)

**목표**: 비즈니스 로직 구현

```javascript
const Node = require('../models/Node');

// 노드 생성
exports.createNode = async (req, res) => {
  try {
    const { title, type, content, codeBlocks, tags } = req.body;

    // 입력 검증
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: '제목은 필수입니다' });
    }

    const node = new Node({
      title,
      type,
      content,
      codeBlocks,
      tags,
      userId: req.user._id
    });

    await node.save();
    res.status(201).json({ node });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 노드 조회
exports.getNode = async (req, res) => {
  try {
    const node = await Node.findById(req.params.id);

    if (!node) {
      return res.status(404).json({ error: '노드를 찾을 수 없습니다' });
    }

    // 권한 확인 (본인만 조회 가능)
    if (node.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '접근 권한이 없습니다' });
    }

    res.json({ node });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 노드 수정
exports.updateNode = async (req, res) => {
  try {
    const { title, type, content, codeBlocks, tags } = req.body;

    const node = await Node.findById(req.params.id);

    if (!node) {
      return res.status(404).json({ error: '노드를 찾을 수 없습니다' });
    }

    // 권한 확인
    if (node.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '접근 권한이 없습니다' });
    }

    // 업데이트
    Object.assign(node, { title, type, content, codeBlocks, tags });
    await node.save();

    res.json({ node });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 노드 삭제
exports.deleteNode = async (req, res) => {
  try {
    const node = await Node.findById(req.params.id);

    if (!node) {
      return res.status(404).json({ error: '노드를 찾을 수 없습니다' });
    }

    // 권한 확인
    if (node.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '접근 권한이 없습니다' });
    }

    await node.deleteOne();
    res.json({ message: '노드가 삭제되었습니다' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

---

## 2. Frontend 구현 (ghost-academy-client)

### 2.1 NodeEditor 컴포넌트 (src/components/node/NodeEditor.jsx)

**목표**: Markdown 에디터 + 자동 저장

```jsx
import React, { useState, useEffect } from 'react';
import MonacoEditor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import axios from 'axios';

const NodeEditor = ({ nodeId, initialContent, onSave }) => {
  const [content, setContent] = useState(initialContent || '');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  // 자동 저장 (30초 간격)
  useEffect(() => {
    const timer = setInterval(async () => {
      if (content !== initialContent) {
        setIsSaving(true);
        try {
          await axios.put(`/api/nodes/${nodeId}`, { content });
          setLastSaved(new Date());
          onSave?.();
        } catch (error) {
          console.error('자동 저장 실패:', error);
        } finally {
          setIsSaving(false);
        }
      }
    }, 30000); // 30초

    return () => clearInterval(timer);
  }, [content, nodeId, initialContent, onSave]);

  return (
    <div className="node-editor">
      <div className="editor-header">
        {isSaving && <span>저장 중...</span>}
        {lastSaved && <span>마지막 저장: {lastSaved.toLocaleTimeString()}</span>}
      </div>

      <div className="editor-layout">
        {/* Monaco Editor */}
        <MonacoEditor
          height="600px"
          language="markdown"
          value={content}
          onChange={setContent}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on'
          }}
        />

        {/* Markdown 미리보기 */}
        <div className="preview">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
};

export default NodeEditor;
```

---

### 2.2 CodeBlock 컴포넌트 (src/components/node/CodeBlock.jsx)

**목표**: Web Workers 기반 코드 실행

```jsx
import React, { useState } from 'react';

const CodeBlock = ({ language, code, onExecute }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const executeCode = () => {
    setIsRunning(true);
    setOutput('');
    setError('');

    // Web Worker 생성
    const worker = new Worker('/code-worker.js');

    // 5초 타임아웃
    const timeout = setTimeout(() => {
      worker.terminate();
      setError('실행 시간 초과 (5초)');
      setIsRunning(false);
    }, 5000);

    worker.postMessage({ code, language });

    worker.onmessage = (e) => {
      clearTimeout(timeout);
      const { success, output: result, error: err } = e.data;

      if (success) {
        setOutput(result);
      } else {
        setError(err);
      }

      worker.terminate();
      setIsRunning(false);
      onExecute?.(e.data);
    };
  };

  return (
    <div className="code-block">
      <pre className="code">
        <code>{code}</code>
      </pre>

      <button
        onClick={executeCode}
        disabled={isRunning}
        className="run-button"
      >
        {isRunning ? '실행 중...' : '▶ 실행'}
      </button>

      {output && (
        <div className="output">
          <strong>출력:</strong>
          <pre>{output}</pre>
        </div>
      )}

      {error && (
        <div className="error">
          <strong>에러:</strong>
          <pre>{error}</pre>
        </div>
      )}
    </div>
  );
};

export default CodeBlock;
```

---

### 2.3 NodeCard 컴포넌트 (src/components/node/NodeCard.jsx)

**목표**: 노드 요약 표시

```jsx
import React from 'react';

const NODE_ICONS = {
  concept: '📚',
  practice: '💻',
  quiz: '❓',
  project: '🚀'
};

const NodeCard = ({ node, onEdit, onDelete }) => {
  const handleDelete = () => {
    if (window.confirm(`"${node.title}" 노드를 삭제하시겠습니까?`)) {
      onDelete(node._id);
    }
  };

  return (
    <div className="node-card">
      <div className="card-header">
        <span className="icon">{NODE_ICONS[node.type]}</span>
        <h3>{node.title}</h3>
      </div>

      <div className="card-body">
        <span className="type">{node.type}</span>
        {node.tags && (
          <div className="tags">
            {node.tags.map(tag => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="card-footer">
        <button onClick={() => onEdit(node._id)}>편집</button>
        <button onClick={handleDelete} className="delete">삭제</button>
      </div>
    </div>
  );
};

export default NodeCard;
```

---

## 3. TDD 전략

### 3.1 RED (테스트 작성)

#### tests/node/api.test.js
```javascript
describe('Node API', () => {
  test('POST /api/nodes - 노드 생성', async () => {
    const response = await request(app)
      .post('/api/nodes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'React 기초',
        type: 'concept',
        content: '# React란?'
      });

    expect(response.status).toBe(201);
    expect(response.body.node.title).toBe('React 기초');
  });

  // 추가 테스트...
});
```

#### tests/node/editor.test.jsx
```javascript
describe('NodeEditor', () => {
  test('자동 저장 - 30초 간격', async () => {
    jest.useFakeTimers();
    render(<NodeEditor nodeId="123" />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# 새 내용' }
    });

    jest.advanceTimersByTime(30000);

    await waitFor(() => {
      expect(axios.put).toHaveBeenCalledWith('/api/nodes/123', {
        content: '# 새 내용'
      });
    });
  });
});
```

---

### 3.2 GREEN (최소 구현)

- Backend: Express 라우터 + Mongoose 모델 + 컨트롤러
- Frontend: React 컴포넌트 기본 기능 구현
- Web Worker: code-worker.js 기본 실행 환경

---

### 3.3 REFACTOR (품질 개선)

#### 코드 품질 체크리스트
- [ ] ESLint 통과
- [ ] 함수 ≤50 LOC
- [ ] 복잡도 ≤10
- [ ] @TAG 주석 추가
- [ ] 에러 처리 개선
- [ ] 성능 최적화 (React.memo, useMemo)

---

## 4. 마일스톤

### 1차 목표: Backend API 완성
- MongoDB 스키마 정의
- CRUD 엔드포인트 구현
- 인증 미들웨어 통합
- API 테스트 통과

### 2차 목표: Frontend 기본 UI
- NodeEditor 컴포넌트 구현
- CodeBlock 컴포넌트 구현
- NodeCard 컴포넌트 구현
- 컴포넌트 테스트 통과

### 3차 목표: 통합 및 품질 개선
- Web Worker 코드 실행
- 자동 저장 기능
- TAG 주석 추가
- TRUST 5원칙 준수 확인

---

## 5. 리스크 및 대응

| 리스크 | 영향도 | 대응 방안 |
|--------|--------|-----------|
| Monaco Editor 번들 크기 | 중 | 코드 스플리팅 적용 |
| Web Workers 브라우저 호환성 | 중 | Polyfill 또는 대체 실행 환경 |
| 코드 실행 보안 문제 | 높음 | 샌드박스 강화, 위험 함수 차단 |
| 자동 저장 네트워크 부하 | 중 | Debounce 추가, 변경 감지 최적화 |

---

## 6. 아키텍처 설계

### 시스템 구성도
```
[React App]
   ├─ NodeEditor (Monaco Editor)
   ├─ CodeBlock (Web Workers)
   └─ NodeCard
         ↓
   [Express API]
         ↓
   [MongoDB]
```

### 데이터 흐름
1. 사용자 → NodeEditor 입력 → 30초 후 자동 저장
2. 사용자 → CodeBlock 실행 버튼 → Web Worker 실행 → 결과 표시
3. 사용자 → NodeCard 삭제 → 확인 다이얼로그 → DELETE 요청

---

**작성일**: 2025-10-17
**작성자**: spec-builder 에이전트
