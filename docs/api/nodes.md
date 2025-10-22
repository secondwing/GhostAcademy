# 노드 API 문서

> @DOC:EDITOR-001:API | SPEC: .moai/specs/SPEC-EDITOR-001/spec.md
>
> 마크다운 에디터 기반 노드 CRUD API 엔드포인트 명세

## 개요

Ghost Academy 노드 시스템은 마크다운 기반의 지식 그래프를 구성합니다. 이 문서는 REST API 엔드포인트와 prerequisite 필드의 구조를 설명합니다.

### 핵심 기능

- **WYSIWYG 마크다운 편집**: Toast UI Editor 기반의 고급 편집 경험
- **노드 간 링크**: [[NODE-ID]] 형식으로 노드 간 의존성 표현
- **자동 추출**: 마크다운 내용에서 prerequisite 자동 추출
- **순환 참조 방지**: DFS 알고리즘으로 순환 참조 감지 및 차단

---

## API 엔드포인트

### 1. 노드 목록 조회

**요청**:
```http
GET /api/nodes
```

**응답** (200 OK):
```json
{
  "success": true,
  "data": {
    "nodes": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "title": "JavaScript 기초",
        "content": "# JavaScript 기초\n\n이 노드를 이해하려면 [[507f1f77bcf86cd799439012]] 선행 학습이 필요합니다.",
        "type": "concept",
        "tags": ["javascript", "basics"],
        "prerequisite": ["507f1f77bcf86cd799439012"],
        "createdAt": "2025-10-22T10:00:00Z",
        "updatedAt": "2025-10-22T10:00:00Z"
      }
    ],
    "count": 1
  }
}
```

---

### 2. 노드 생성

**요청**:
```http
POST /api/nodes
Content-Type: application/json

{
  "title": "Python 기초",
  "content": "# Python 기초\n\n파이썬 프로그래밍의 기본 개념을 다룹니다.",
  "type": "concept",
  "tags": ["python", "basics"]
}
```

**응답** (201 Created):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "title": "Python 기초",
    "content": "# Python 기초\n\n파이썬 프로그래밍의 기본 개념을 다룹니다.",
    "type": "concept",
    "tags": ["python", "basics"],
    "prerequisite": [],
    "createdAt": "2025-10-22T10:05:00Z",
    "updatedAt": "2025-10-22T10:05:00Z"
  }
}
```

#### 요청 필드

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `title` | string | O | 노드 제목 (1-200자) |
| `content` | string | O | 마크다운 형식의 노드 내용 |
| `type` | string | O | 노드 타입 (concept, practice, project 등) |
| `tags` | string[] | X | 분류 태그 배열 |

#### 자동 생성 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `_id` | string | MongoDB ObjectId (자동 생성) |
| `prerequisite` | string[] | 마크다운에서 추출된 노드 의존성 배열 |
| `createdAt` | Date | 생성 일시 (자동 설정) |
| `updatedAt` | Date | 수정 일시 (자동 설정) |

---

### 3. 노드 조회

**요청**:
```http
GET /api/nodes/:id
```

**응답** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "JavaScript 기초",
    "content": "# JavaScript 기초\n\n이 노드를 이해하려면 [[507f1f77bcf86cd799439012]] 선행 학습이 필요합니다.",
    "type": "concept",
    "tags": ["javascript", "basics"],
    "prerequisite": ["507f1f77bcf86cd799439012"],
    "createdAt": "2025-10-22T10:00:00Z",
    "updatedAt": "2025-10-22T10:00:00Z"
  }
}
```

**에러** (404 Not Found):
```json
{
  "success": false,
  "error": "노드를 찾을 수 없습니다"
}
```

---

### 4. 노드 수정

**요청**:
```http
PUT /api/nodes/:id
Content-Type: application/json

{
  "title": "Advanced JavaScript",
  "content": "# Advanced JavaScript\n\n비동기 프로그래밍, 클로저, 프로토타입을 다룹니다.\n\n[[507f1f77bcf86cd799439011]]를 먼저 학습하세요.",
  "tags": ["javascript", "advanced", "async"]
}
```

**응답** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "title": "Advanced JavaScript",
    "content": "# Advanced JavaScript\n\n비동기 프로그래밍, 클로저, 프로토타입을 다룹니다.\n\n[[507f1f77bcf86cd799439011]]를 먼저 학습하세요.",
    "type": "concept",
    "tags": ["javascript", "advanced", "async"],
    "prerequisite": ["507f1f77bcf86cd799439011"],
    "createdAt": "2025-10-22T10:05:00Z",
    "updatedAt": "2025-10-22T10:15:00Z"
  }
}
```

#### 순환 참조 감지

노드 수정 시 순환 참조가 감지되면 다음과 같이 응답합니다:

**에러** (400 Bad Request):
```json
{
  "success": false,
  "error": "순환 참조 감지: 507f1f77bcf86cd799439011 → 507f1f77bcf86cd799439015 → 507f1f77bcf86cd799439011"
}
```

---

### 5. 노드 삭제

**요청**:
```http
DELETE /api/nodes/:id
```

**응답** (200 OK):
```json
{
  "success": true,
  "data": {
    "message": "노드가 삭제되었습니다",
    "data": {
      "_id": "507f1f77bcf86cd799439015",
      "title": "Deleted Node",
      "content": "..."
    }
  }
}
```

---

## prerequisite 필드 명세

### 개요

`prerequisite`는 노드 간의 학습 순서 의존성을 나타내는 배열입니다. 마크다운 콘텐츠에서 `[[NODE-ID]]` 패턴으로 표현된 노드 링크가 자동으로 추출됩니다.

### 형식

- **타입**: `string[]`
- **최대 크기**: 10개 (SPEC 제약: CR-01)
- **요소**: MongoDB ObjectId 또는 숫자 ID (예: "507f1f77bcf86cd799439011")

### 예시

**마크다운 콘텐츠**:
```markdown
# JavaScript 고급 개념

이 노드를 학습하기 전에 다음을 먼저 학습하세요:
- [[507f1f77bcf86cd799439011]]: JavaScript 기초
- [[507f1f77bcf86cd799439012]]: ES6 스펙

## 비동기 프로그래밍

[[507f1f77bcf86cd799439013]]에서 배운 콜백 함수 개념을 바탕으로 합니다.
```

**추출된 prerequisite**:
```json
{
  "prerequisite": [
    "507f1f77bcf86cd799439011",
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013"
  ]
}
```

### 자동 추출 로직

마크다운 엔진은 `[[...]]` 패턴을 감지하여 자동으로 추출합니다:

- **패턴**: `\[\[(\d+|[a-f0-9]{24})\]\]`
- **중복 제거**: Set으로 중복 ID 제거
- **정렬**: 마크다운에 나타나는 순서 유지
- **제한**: 최대 10개까지만 저장 (초과 시 경고)

### 제약사항

| 제약 | 설명 | 에러 메시지 |
|------|------|-------------|
| 최대 10개 | prerequisite 배열 크기는 10개를 초과할 수 없음 | "최대 10개까지만 링크할 수 있습니다" |
| 순환 참조 불가 | A → B → A 형태의 순환 참조는 차단됨 | "순환 참조 감지: A → B → A" |
| 존재하지 않는 노드 | 경고만 표시, 저장은 허용 | "노드 XXXX를 찾을 수 없습니다 (경고)" |

---

## 프론트엔드 통합

### Node API 클라이언트

```typescript
import { nodeApi } from '@/api/nodeApi';

// 노드 생성
const response = await nodeApi.create({
  title: 'New Node',
  content: '# New Node\n\nThis is a new node.',
  type: 'concept',
  tags: ['new']
});

// prerequisite은 자동 추출됨
console.log(response.data.data.prerequisite); // ['...', '...']
```

### MarkdownEditor 통합

```typescript
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';

function NodeForm() {
  const [description, setDescription] = useState('');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  const handleNodeLinkInsert = () => {
    setIsLinkModalOpen(true);
  };

  const handleInsertLink = (nodeId: string) => {
    // [[nodeId]] 형식으로 마크다운에 삽입
    setDescription(prev => `${prev}\n[[${nodeId}]]`);
    setIsLinkModalOpen(false);
  };

  return (
    <>
      <MarkdownEditor
        value={description}
        onChange={setDescription}
        onNodeLinkInsert={handleNodeLinkInsert}
      />
      <NodeLinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSelect={handleInsertLink}
      />
    </>
  );
}
```

---

## 오류 처리

### 일반 오류 응답

```json
{
  "success": false,
  "error": "에러 메시지",
  "details": {
    "field": "description",
    "message": "입력 검증 실패"
  }
}
```

### 자주 발생하는 오류

| 상태 | 오류 | 원인 |
|------|------|------|
| 400 | "제목은 필수 필드입니다" | title 필드 누락 |
| 400 | "최대 10개까지만 링크할 수 있습니다" | prerequisite 초과 |
| 400 | "순환 참조 감지: ..." | 순환 의존성 발견 |
| 404 | "노드를 찾을 수 없습니다" | ID가 존재하지 않음 |
| 500 | "서버 오류가 발생했습니다" | 데이터베이스 오류 |

---

## 성능 요구사항

- **응답 시간**: < 500ms (평균)
- **노드 목록 조회**: < 200ms (1,000개 노드 기준)
- **prerequisite 추출**: < 50ms
- **순환 참조 검증**: < 100ms (복잡한 그래프)

---

## 버전 정보

- **API 버전**: 1.0.0
- **마지막 업데이트**: 2025-10-22
- **SPEC**: EDITOR-001 v0.1.0
