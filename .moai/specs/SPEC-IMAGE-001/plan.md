# @SPEC:IMAGE-001 구현 계획서

## 개요

이미지 업로드 및 관리 시스템(IMAGE-001)의 구현 계획을 정의합니다. TDD 방법론에 따라 RED → GREEN → REFACTOR 순서로 진행합니다.

## 우선순위별 마일스톤

### 1차 목표: Backend 이미지 업로드 API (Core)

**구현 범위**:
- 이미지 업로드 API 엔드포인트
- MIME 타입 및 파일 크기 검증
- 로컬 파일 시스템 저장
- 고유 URL 생성 및 반환

**완료 조건**:
- 5MB 이하 JPEG/PNG/WEBP 파일 업로드 성공
- 파일 크기 초과 시 에러 반환
- MIME 타입 불일치 시 에러 반환
- Markdown 문법 자동 생성

---

### 2차 목표: 이미지 조회 및 Cascade 삭제

**구현 범위**:
- 이미지 조회 API (`GET /api/images/:imageId`)
- 노드 삭제 시 이미지 Cascade 삭제
- 이미지 메타데이터 관리

**완료 조건**:
- 저장된 이미지 HTTP 요청으로 조회 가능
- 노드 삭제 시 연결된 이미지 모두 삭제
- 이미지 메타데이터 데이터베이스 저장

---

### 3차 목표: 보안 강화 및 최적화

**구현 범위**:
- Magic Number 검증 추가
- 파일명 sanitization 강화
- 이미지 리사이징 (sharp 사용)
- 에러 핸들링 개선

**완료 조건**:
- MIME 타입 + Magic Number 이중 검증
- UUID 기반 파일명 생성
- 대용량 이미지 자동 리사이징
- 상세한 에러 메시지 반환

---

## 기술적 접근 방법

### 1. Backend 아키텍처

**레이어 구조**:
```
Controller Layer (image.routes.ts)
    ↓
Service Layer (imageService.ts)
    ↓
Storage Layer (imageStorage.ts)
    ↓
File System / Database
```

**의존성 주입**:
- `ImageStorage` 인터페이스 정의
- `LocalFileStorage` 구현체 (Phase 1)
- 향후 `S3Storage` 추가 가능

### 2. 파일 업로드 처리

**multer 미들웨어 설정**:
```typescript
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid MIME type'));
    }
  }
});
```

**파일 처리 플로우**:
1. multer 미들웨어가 파일 수신
2. MIME 타입 사전 검증
3. Service Layer에서 Magic Number 검증
4. UUID 생성 및 파일명 결정
5. 파일 시스템에 저장
6. 메타데이터 데이터베이스 저장
7. URL 및 Markdown 문법 반환

### 3. 보안 검증

**MIME 타입 검증**:
```typescript
import mime from 'mime-types';

function validateMimeType(buffer: Buffer, mimeType: string): boolean {
  // Magic Number 검증
  const magicNumbers = {
    'image/jpeg': [0xFF, 0xD8, 0xFF],
    'image/png': [0x89, 0x50, 0x4E, 0x47],
    'image/webp': [0x52, 0x49, 0x46, 0x46]
  };

  const expectedMagic = magicNumbers[mimeType];
  if (!expectedMagic) return false;

  for (let i = 0; i < expectedMagic.length; i++) {
    if (buffer[i] !== expectedMagic[i]) return false;
  }

  return true;
}
```

**파일명 Sanitization**:
```typescript
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

function generateSafeFilename(originalName: string, mimeType: string): string {
  const ext = mime.extension(mimeType) || 'jpg';
  const uuid = uuidv4();
  return `${uuid}.${ext}`;
}
```

### 4. 이미지 최적화 (sharp)

**리사이징 로직**:
```typescript
import sharp from 'sharp';

async function optimizeImage(buffer: Buffer, maxWidth: number = 1920): Promise<Buffer> {
  return sharp(buffer)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .jpeg({ quality: 85, progressive: true })
    .toBuffer();
}
```

### 5. Cascade 삭제 구현

**노드 삭제 시 이미지 삭제**:
```typescript
async function deleteNodeImages(nodeId: string): Promise<void> {
  // 1. 노드와 연결된 이미지 목록 조회
  const images = await Image.find({ nodeId });

  // 2. 파일 시스템에서 삭제
  for (const image of images) {
    await imageStorage.delete(image.id);
  }

  // 3. 데이터베이스에서 메타데이터 삭제
  await Image.deleteMany({ nodeId });
}
```

**데이터베이스 스키마**:
```typescript
// Mongoose 스키마
const ImageSchema = new Schema({
  id: { type: String, required: true, unique: true },
  nodeId: { type: String, index: true, default: null },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  url: { type: String, required: true }
}, { timestamps: true });

// 노드 삭제 시 트리거
NodeSchema.pre('remove', async function() {
  await deleteNodeImages(this._id);
});
```

---

## 리스크 및 대응 방안

### 리스크 1: 파일 시스템 용량 부족

**대응 방안**:
- Phase 1: 로컬 저장소 용량 모니터링
- Phase 2: S3 마이그레이션 준비 (추상화 인터페이스)
- 경고: 저장소 80% 사용 시 알림

### 리스크 2: 동시 업로드 처리

**대응 방안**:
- multer 동시 처리 제한 설정
- 요청 큐잉 시스템 (Phase 2)
- 테스트: 동시 10개 업로드 시뮬레이션

### 리스크 3: 악성 파일 업로드

**대응 방안**:
- MIME 타입 + Magic Number 이중 검증
- 파일명 sanitization (UUID)
- 업로드 디렉토리 격리 (`/uploads/images/`)
- 실행 권한 제거 (chmod 644)

### 리스크 4: 이미지 최적화 성능

**대응 방안**:
- sharp 라이브러리 사용 (C++ 네이티브 모듈)
- 비동기 처리로 응답 시간 단축
- 5MB 파일 기준 2초 이내 목표

---

## 테스트 전략

### 단위 테스트

**대상**:
- `imageValidator.ts`: MIME 타입 검증, 파일 크기 검증
- `imageStorage.ts`: 파일 저장/조회/삭제 로직
- `imageService.ts`: 비즈니스 로직

**도구**: Jest

**커버리지 목표**: 85% 이상

### 통합 테스트

**대상**:
- `POST /api/images/upload`: 업로드 성공/실패 시나리오
- `GET /api/images/:imageId`: 이미지 조회
- 노드 삭제 시 Cascade 삭제

**도구**: Supertest

### 성능 테스트

**시나리오**:
- 5MB JPEG 파일 업로드 (목표: 2초 이내)
- 동시 10개 업로드 (목표: 모두 성공)
- 이미지 조회 100회 (목표: 평균 100ms 이내)

**도구**: k6 또는 Apache Bench

---

## 의존성 관리

### Backend 패키지 추가

```json
{
  "dependencies": {
    "multer": "^1.4.5-lts.1",
    "sharp": "^0.33.5",
    "uuid": "^11.0.3",
    "mime-types": "^2.1.35"
  },
  "devDependencies": {
    "@types/multer": "^1.4.12",
    "@types/uuid": "^10.0.0",
    "@types/mime-types": "^2.1.4"
  }
}
```

### 설치 명령어

```bash
cd ghost-academy-server
npm install multer sharp uuid mime-types
npm install --save-dev @types/multer @types/uuid @types/mime-types
```

---

## 구현 순서 (TDD)

### Phase 1: RED (테스트 작성)

1. `tests/unit/imageValidator.test.ts` 작성
2. `tests/unit/imageStorage.test.ts` 작성
3. `tests/integration/image.routes.test.ts` 작성
4. 모든 테스트 실행 → 실패 확인

### Phase 2: GREEN (최소 구현)

1. `src/utils/imageValidator.ts` 구현
2. `src/utils/imageStorage.ts` 구현
3. `src/routes/image.routes.ts` 구현
4. 테스트 통과 확인

### Phase 3: REFACTOR (리팩토링)

1. 코드 품질 개선 (ESLint, Prettier)
2. 에러 핸들링 강화
3. 로깅 추가
4. 문서화 주석 추가

---

## 다음 단계 연결

### Phase 2 확장 계획

1. **S3 저장소 통합**
   - `S3Storage` 구현체 추가
   - 환경 변수로 저장소 선택 가능
   - 마이그레이션 스크립트 작성

2. **CDN 연동**
   - CloudFront 또는 Cloudflare
   - 이미지 URL을 CDN URL로 변환
   - 캐싱 정책 설정

3. **이미지 썸네일 생성**
   - 업로드 시 자동으로 여러 크기 생성
   - `small`, `medium`, `large` 버전
   - Markdown 문법에 크기 옵션 추가

---

**작성일**: 2025-10-23
**작성자**: @moon
**리뷰어**: Alfred (MoAI-ADK SuperAgent)
