---
id: IMAGE-001
version: 0.0.1
status: draft
created: 2025-10-23
updated: 2025-10-23
author: @moon
priority: medium
category: feature
labels:
  - image
  - upload
  - storage
  - markdown

depends_on:
  - NODE-001
blocks: []
related_specs: []

scope:
  packages:
    - ghost-academy-server/src/routes
    - ghost-academy-server/src/utils
    - ghost-academy-client/src/api
  files:
    - ghost-academy-server/src/routes/image.routes.ts
    - ghost-academy-server/src/utils/imageStorage.ts
    - ghost-academy-server/src/utils/imageValidator.ts
    - ghost-academy-client/src/api/imageApi.ts
---

# @SPEC:IMAGE-001: 이미지 업로드 및 관리 시스템

## 개요

Ghost Academy의 노드 시스템에서 이미지 삽입 기능을 제공하기 위한 이미지 업로드 및 관리 시스템입니다. 사용자는 Markdown 에디터에서 이미지를 업로드하고, 안전하게 저장되며, Markdown 문법을 통해 문서에 삽입할 수 있습니다.

## EARS 요구사항

### Ubiquitous Requirements (기본 기능)

- 시스템은 사용자가 이미지를 업로드할 수 있는 REST API를 제공해야 한다
- 시스템은 업로드된 이미지를 안전하게 저장하고 관리해야 한다
- 시스템은 업로드된 이미지에 접근할 수 있는 URL을 반환해야 한다
- 시스템은 저장된 이미지를 HTTP 요청을 통해 제공해야 한다

### Event-driven Requirements (이벤트 기반)

- WHEN 사용자가 이미지 파일을 업로드하면, 시스템은 파일 크기와 MIME 타입을 검증해야 한다
- WHEN 이미지 검증이 성공하면, 시스템은 파일을 저장하고 고유한 URL을 반환해야 한다
- WHEN 이미지 업로드가 성공하면, 시스템은 Markdown 이미지 문법을 자동으로 생성해야 한다
- WHEN 노드가 삭제되면, 시스템은 해당 노드에 연결된 모든 이미지를 Cascade 삭제해야 한다
- WHEN 이미지 조회 요청이 들어오면, 시스템은 저장된 이미지 파일을 반환해야 한다

### State-driven Requirements (상태 기반)

- WHILE 이미지 업로드 중일 때, 시스템은 업로드 진행 상태를 표시해야 한다
- WHILE 이미지 검증 중일 때, 시스템은 처리 상태를 사용자에게 알려야 한다

### Optional Features (선택적 기능)

- WHERE 사용자가 이미지 최적화를 요청하면, 시스템은 이미지를 자동으로 리사이징할 수 있다
- WHERE 저장소가 로컬 파일 시스템이면, 시스템은 향후 S3로 마이그레이션할 수 있도록 추상화된 인터페이스를 제공할 수 있다

### Constraints (제약사항)

- IF 업로드되는 파일 크기가 5MB를 초과하면, 시스템은 업로드를 거부하고 에러를 반환해야 한다
- IF 업로드되는 파일의 MIME 타입이 허용된 형식(image/jpeg, image/png, image/webp)이 아니면, 시스템은 업로드를 거부해야 한다
- IF 파일명에 위험한 문자가 포함되면, 시스템은 파일명을 sanitize해야 한다
- 이미지 업로드 응답 시간은 5MB 파일 기준 2초를 초과하지 않아야 한다
- 이미지 저장 경로는 외부에서 추측할 수 없는 고유 식별자를 포함해야 한다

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

**Image 모델**:
```typescript
interface Image {
  id: string;              // UUID
  nodeId: string | null;   // 연결된 노드 ID (cascade 삭제용)
  filename: string;        // 저장된 파일명 (UUID 기반)
  originalName: string;    // 원본 파일명
  mimeType: string;        // MIME 타입
  size: number;            // 파일 크기 (bytes)
  url: string;             // 접근 URL
  createdAt: Date;
  updatedAt: Date;
}
```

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

## HISTORY

### v0.0.1 (2025-10-23)
- **INITIAL**: 이미지 업로드 및 관리 시스템 초기 명세 작성
- **AUTHOR**: @moon
- **REVIEW**: Alfred (MoAI-ADK SuperAgent)
- **SCOPE**: Backend 이미지 업로드 API, 저장소 관리, 보안 검증
- **DEPENDENCIES**: NODE-001 완료 필요
- **PRIORITY**: Medium (Phase 1 완료 전 구현 필요)
