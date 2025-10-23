---
id: IMAGE-001
version: 0.2.0
status: active
created: 2025-10-23
updated: 2025-10-23
author: @moon
priority: high
category: feature
labels:
  - image
  - upload
  - storage
  - markdown
  - metadata
  - resize

depends_on:
  - NODE-001
blocks: []
related_specs:
  - EDITOR-001

scope:
  packages:
    - ghost-academy-server/src/routes
    - ghost-academy-server/src/models
    - ghost-academy-server/src/controllers
    - ghost-academy-client/src/api
    - ghost-academy-client/src/components/editor
  files:
    - ghost-academy-server/src/models/Image.js
    - ghost-academy-server/src/controllers/imageController.mjs
    - ghost-academy-server/src/routes/imageRoutes.mjs
    - ghost-academy-client/src/api/imageApi.ts
    - ghost-academy-client/src/components/editor/ImageSizeModal.tsx
    - ghost-academy-client/src/components/node/MarkdownRenderer.tsx
---

# @SPEC:IMAGE-001: 이미지 업로드 및 메타데이터 관리 시스템

## 개요

Ghost Academy의 노드 시스템에서 이미지 업로드, 크기 조절, 메타데이터 관리 기능을 제공합니다. **이미지 메타데이터는 DB에 저장**하고, Markdown에는 이미지 ID만 참조하여 확장성과 Toast UI Editor 호환성을 보장합니다.

## EARS 요구사항

### Ubiquitous Requirements (기본 기능)

- 시스템은 사용자가 이미지를 업로드할 수 있는 REST API를 제공해야 한다
- 시스템은 업로드된 이미지를 안전하게 저장하고 관리해야 한다
- 시스템은 업로드된 이미지의 메타데이터를 MongoDB에 저장해야 한다
- 시스템은 이미지 메타데이터(크기, 정렬 등)를 업데이트할 수 있는 API를 제공해야 한다
- 시스템은 Markdown 렌더링 시 이미지 메타데이터를 자동으로 적용해야 한다

### Event-driven Requirements (이벤트 기반)

- WHEN 사용자가 이미지 파일을 업로드하면, 시스템은 파일 크기와 MIME 타입을 검증해야 한다
- WHEN 이미지 검증이 성공하면, 시스템은 파일과 메타데이터를 저장하고 이미지 ID를 반환해야 한다
- WHEN 사용자가 이미지 크기를 조절하면, 시스템은 Image 문서의 metadata를 업데이트해야 한다
- WHEN 노드가 삭제되면, 시스템은 해당 노드에 연결된 모든 이미지를 Cascade 삭제해야 한다
- WHEN Markdown을 렌더링하면, 시스템은 ![image](/api/images/{id})에서 ID를 추출하여 메타데이터를 조회하고 적용해야 한다

### State-driven Requirements (상태 기반)

- WHILE Toast UI Editor가 WYSIWYG 모드일 때, 시스템은 이미지를 표준 Markdown 문법으로 표시해야 한다
- WHILE MarkdownRenderer가 렌더링 중일 때, 시스템은 이미지 메타데이터를 DB에서 조회하여 적용해야 한다

### Optional Features (선택적 기능)

- WHERE 사용자가 이미지 자르기를 요청하면, 시스템은 crop 메타데이터를 저장할 수 있다
- WHERE 사용자가 이미지 회전을 요청하면, 시스템은 rotation 메타데이터를 저장할 수 있다
- WHERE 사용자가 이미지 필터를 적용하면, 시스템은 filter 메타데이터를 저장할 수 있다
- WHERE 저장소가 로컬 파일 시스템이면, 시스템은 향후 S3로 마이그레이션할 수 있도록 추상화된 인터페이스를 제공할 수 있다

### Constraints (제약사항)

- IF 업로드되는 파일 크기가 5MB를 초과하면, 시스템은 업로드를 거부하고 에러를 반환해야 한다
- IF 업로드되는 파일의 MIME 타입이 허용된 형식(image/jpeg, image/png, image/webp)이 아니면, 시스템은 업로드를 거부해야 한다
- IF Markdown에 존재하지 않는 이미지 ID가 참조되면, 시스템은 대체 이미지 또는 에러 메시지를 표시해야 한다
- 이미지 메타데이터 조회 시간은 10ms를 초과하지 않아야 한다 (MongoDB 인덱스 최적화)
- Markdown에는 이미지 ID만 저장되어야 하며, 크기/정렬 등의 메타데이터는 DB에만 존재해야 한다

## 기능 상세

### 1. 이미지 업로드 API

**엔드포인트**: `POST /api/images/upload`

**요청**:
- Content-Type: `multipart/form-data`
- 필드:
  - `image`: 업로드할 이미지 파일
  - `nodeId`: 이미지가 속한 노드 ID (optional, cascade 삭제 용도)

**응답** (성공 시):
```json
{
  "success": true,
  "data": {
    "imageId": "550e8400-e29b-41d4-a716-446655440000",
    "url": "/api/images/550e8400-e29b-41d4-a716-446655440000.jpg",
    "markdown": "![image description](/api/images/550e8400-e29b-41d4-a716-446655440000.jpg)",
    "filename": "550e8400-e29b-41d4-a716-446655440000.jpg",
    "size": 1024000,
    "mimeType": "image/jpeg"
  }
}
```

**응답** (실패 시):
```json
{
  "success": false,
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "파일 크기가 5MB를 초과합니다."
  }
}
```

### 2. 이미지 조회 API

**엔드포인트**: `GET /api/images/:imageId`

**응답**:
- Content-Type: `image/jpeg` | `image/png` | `image/webp`
- Body: 이미지 바이너리 데이터

### 3. 이미지 삭제 (Cascade)

**트리거**: 노드 삭제 시 자동 실행

**로직**:
1. 삭제되는 노드의 `content` 필드에서 이미지 URL 추출
2. 추출된 이미지 ID를 사용하여 파일 시스템에서 삭제
3. 데이터베이스에서 이미지 메타데이터 삭제

### 4. 보안 검증

#### MIME 타입 검증
- 허용 타입: `image/jpeg`, `image/png`, `image/webp`
- 파일 확장자와 Magic Number 모두 검증

#### 파일명 Sanitization
- 허용 문자: 영문자, 숫자, 하이픈, 언더스코어
- UUID 기반 고유 파일명 생성
- 원본 파일명은 메타데이터로만 보관

#### 파일 크기 제한
- 최대 크기: 5MB (5 * 1024 * 1024 bytes)
- multer 미들웨어에서 사전 검증

### 5. 저장소 추상화

**인터페이스 설계**:
```typescript
interface ImageStorage {
  save(file: Buffer, metadata: ImageMetadata): Promise<string>;
  get(imageId: string): Promise<Buffer>;
  delete(imageId: string): Promise<void>;
}
```

**구현체**:
- `LocalFileStorage`: 로컬 파일 시스템 (Phase 1)
- `S3Storage`: AWS S3 (Phase 2 예정)

## 기술 스택

### Backend
- **multer**: v1.4.5-lts.1 (파일 업로드 미들웨어)
- **sharp**: v0.33.5 (이미지 처리 및 최적화)
- **uuid**: v11.0.3 (고유 ID 생성)
- **mime-types**: v2.1.35 (MIME 타입 검증)

### 저장소
- **Phase 1**: 로컬 파일 시스템 (`/uploads/images/`)
- **Phase 2**: AWS S3 (향후 확장)

### 데이터베이스 스키마

**Image 모델** (MongoDB):
```typescript
interface Image {
  _id: ObjectId;
  imageId: string;         // UUID (URL 식별용)
  nodeId: string | null;   // 연결된 노드 ID (cascade 삭제용)
  filename: string;        // 저장된 파일명 (UUID 기반)
  originalName: string;    // 원본 파일명
  mimeType: string;        // MIME 타입
  size: number;            // 파일 크기 (bytes)
  url: string;             // 접근 URL: /api/images/:imageId

  // 메타데이터 (Phase 1: 크기 조절)
  metadata: {
    width?: number;        // 표시 너비 (px)
    height?: number;       // 표시 높이 (px)
    align?: 'left' | 'center' | 'right';  // 정렬 (Phase 2)
    crop?: {               // 자르기 (Phase 3)
      x: number;
      y: number;
      width: number;
      height: number;
    };
    rotation?: number;     // 회전 각도 (Phase 3)
    filter?: string;       // 필터 이름 (Phase 3)
  };

  createdAt: Date;
  updatedAt: Date;
}
```

**Markdown 저장 형식**:
```markdown
![image](/api/images/{imageId})
```
→ 메타데이터는 DB에 저장, Markdown에는 ID만 참조

**노드-이미지 관계**:
- 노드는 여러 이미지를 가질 수 있음 (1:N)
- 노드 삭제 시 연결된 이미지 자동 삭제 (ON DELETE CASCADE)

## 비기능 요구사항

### 성능
- 이미지 업로드 시간: 5MB 기준 2초 이내
- 이미지 조회 시간: 100ms 이내
- 동시 업로드 처리: 최소 10개

### 보안
- MIME 타입 검증 (Magic Number + 확장자)
- 파일명 sanitization (UUID 사용)
- 파일 크기 제한 (5MB)
- 디렉토리 탐색 공격 방지

### 확장성
- 저장소 추상화 인터페이스로 S3 전환 가능
- 이미지 메타데이터는 데이터베이스에 저장
- CDN 연동 가능한 URL 구조

### 2. 이미지 메타데이터 업데이트 API (NEW)

**엔드포인트**: `PATCH /api/images/:imageId/metadata`

**요청**:
```json
{
  "width": 300,
  "height": null,
  "align": "center"
}
```

**응답** (성공 시):
```json
{
  "success": true,
  "data": {
    "imageId": "550e8400-e29b-41d4-a716-446655440000",
    "metadata": {
      "width": 300,
      "align": "center"
    }
  }
}
```

**핵심 로직**:
1. imageId로 Image 문서 조회
2. metadata 필드 업데이트 (Partial update)
3. updatedAt 자동 갱신
4. MarkdownRenderer는 렌더링 시 자동으로 최신 메타데이터 적용

## HISTORY

### v0.2.0 (2025-10-23)
- **CHANGED**: 쿼리 파라미터 방식으로 이미지 리사이징 아키텍처 전환
- **REASON**: Toast UI Editor WYSIWYG 일관성 보장, DB 메타데이터 방식의 에디터 호환성 문제 해결
- **CHANGED**: Markdown 저장 형식 `![image](/api/images/id)` → `![image](/api/images/id?width=300)`
- **ADDED**: 서버 sharp 기반 온디맨드 이미지 리사이징 (width, height 쿼리 파라미터)
- **ADDED**: 이미지 크기 변경 버튼 (쿼리 파라미터 교체 로직)
- **REMOVED**: 클라이언트 DB 메타데이터 조회 로직 (~70 LOC 삭제, MarkdownRenderer 단순화)
- **BREAKING**: DB metadata 필드는 남아있으나 사용하지 않음 (향후 다른 용도로 활용 가능)
- **BENEFIT**: 브라우저 캐싱 지원, 에디터-상세페이지 렌더링 일관성, 코드 단순화
- **AUTHOR**: @Alfred + @moon

### v0.1.0 (2025-10-23)
- **CHANGED**: 이미지 메타데이터를 DB에 저장하도록 아키텍처 개선
- **ADDED**: Image 모델에 metadata 필드 추가
- **ADDED**: 메타데이터 업데이트 API (`PATCH /api/images/:id/metadata`)
- **CHANGED**: Markdown 저장 형식을 `![image](url "width:300")` → `![image](/api/images/{id})`로 변경
- **REASON**: Toast UI Editor WYSIWYG 모드 호환성 보장, 확장성 향상
- **AUTHOR**: @Alfred + @moon
- **REVIEW**: 분석 기반 설계 결정
- **BREAKING**: 기존 HTML/title 방식은 deprecated, 마이그레이션 필요

### v0.0.1 (2025-10-23)
- **INITIAL**: 이미지 업로드 및 관리 시스템 초기 명세 작성
- **AUTHOR**: @moon
- **SCOPE**: Backend 이미지 업로드 API, 저장소 관리, 보안 검증
