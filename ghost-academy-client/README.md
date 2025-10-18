# Ghost Academy Frontend Client

> **@CODE:NODE-001:UI** | SPEC: `.moai/specs/SPEC-NODE-001/spec.md`

Ghost Academy Frontend - React + Vite

---

## 🎯 구현 상태

### ⚠️ 미완료 (템플릿만 제공)

**Phase 2와 Phase 3는 사용자가 계속 구현해야 합니다.**

#### 필요한 컴포넌트

1. **NodeEditor** (`src/components/node/NodeEditor.jsx`)
   - Monaco Editor 통합
   - Markdown 실시간 미리보기
   - 자동 저장 (30초 간격)

2. **CodeBlock** (`src/components/node/CodeBlock.jsx`)
   - Web Workers 기반 코드 실행
   - 5초 타임아웃 처리
   - 실행 결과 표시

3. **NodeCard** (`src/components/node/NodeCard.jsx`)
   - 노드 요약 카드
   - 노드 목록 표시

---

## 🚀 시작하기

### 1. 의존성 설치

```bash
cd ghost-academy-client
npm install
```

### 2. 환경 변수 설정

`.env` 파일 생성:
```bash
VITE_API_URL=http://localhost:3000
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 열기

---

## 📂 프로젝트 구조

```
ghost-academy-client/
├── src/
│   ├── components/
│   │   ├── common/               # 공통 컴포넌트
│   │   ├── node/                 # 노드 관련 컴포넌트
│   │   │   ├── NodeEditor.jsx   # @CODE:NODE-001:UI (Markdown 에디터)
│   │   │   ├── CodeBlock.jsx    # @CODE:NODE-001:UI (코드 실행)
│   │   │   └── NodeCard.jsx     # @CODE:NODE-001:UI (노드 카드)
│   │   ├── graph/                # 그래프 시각화
│   │   └── chat/                 # AI 채팅
│   ├── pages/                    # 페이지 컴포넌트
│   ├── hooks/                    # Custom Hooks
│   ├── utils/                    # 유틸리티 함수
│   ├── api/                      # API 클라이언트
│   └── styles/                   # CSS 파일
├── public/                       # 정적 파일
├── package.json
└── README.md
```

---

## 📝 다음 단계 (사용자 구현 필요)

### 1. NodeEditor 컴포넌트 (AC-3)

**파일**: `src/components/node/NodeEditor.jsx`

**기능**:
- Monaco Editor 통합 (`@monaco-editor/react`)
- Markdown 실시간 미리보기 (`marked` 라이브러리)
- 자동 저장 (30초 간격, Debounce)

**참고 라이브러리**:
```javascript
import Editor from '@monaco-editor/react';
import { marked } from 'marked';
```

### 2. CodeBlock 컴포넌트 (AC-4, AC-5)

**파일**: `src/components/node/CodeBlock.jsx`

**기능**:
- Web Workers 기반 코드 실행
- 5초 타임아웃 처리
- 실행 결과 표시 (stdout, stderr)

**Web Worker 예시**:
```javascript
// public/code-worker.js
self.addEventListener('message', (e) => {
  const { code, timeout } = e.data;

  const timer = setTimeout(() => {
    self.postMessage({ error: '실행 시간 초과 (5초)' });
  }, timeout);

  try {
    // eslint-disable-next-line no-new-func
    const result = new Function(code)();
    clearTimeout(timer);
    self.postMessage({ result });
  } catch (error) {
    clearTimeout(timer);
    self.postMessage({ error: error.message });
  }
});
```

### 3. API 클라이언트 설정

**파일**: `src/api/nodeApi.js`

```javascript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const nodeApi = {
  create: (data) => axios.post(`${API_URL}/api/nodes`, data),
  getById: (id) => axios.get(`${API_URL}/api/nodes/${id}`),
  update: (id, data) => axios.put(`${API_URL}/api/nodes/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/api/nodes/${id}`),
};

export default nodeApi;
```

---

## 🧪 테스트 작성 가이드

**파일**: `src/components/node/NodeEditor.test.jsx`

```javascript
import { render, screen } from '@testing-library/react';
import NodeEditor from './NodeEditor';

describe('NodeEditor Component', () => {
  test('컴포넌트가 렌더링된다', () => {
    render(<NodeEditor />);
    expect(screen.getByTestId('node-editor')).toBeInTheDocument();
  });

  test('Markdown 입력이 미리보기에 반영된다', async () => {
    // TODO: 사용자 구현
  });
});
```

---

## 📚 참고 문서

- [Monaco Editor 공식 문서](https://microsoft.github.io/monaco-editor/)
- [marked.js 가이드](https://marked.js.org/)
- [Web Workers MDN](https://developer.mozilla.org/ko/docs/Web/API/Web_Workers_API)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

---

**라이선스**: MIT
**작성자**: @moon
**버전**: 0.1.0
