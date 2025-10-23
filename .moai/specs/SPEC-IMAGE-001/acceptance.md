# @SPEC:IMAGE-001 인수 기준 (Acceptance Criteria)

## 개요

이미지 업로드 및 관리 시스템(IMAGE-001)의 완료 기준을 정의합니다. 모든 인수 기준은 Given-When-Then 형식으로 작성되며, 자동화된 테스트로 검증됩니다.

---

## AC-01: 이미지 업로드 성공 (5MB 이하 JPEG)

### Given-When-Then

```gherkin
Given 사용자가 Markdown 에디터에서 이미지 업로드 버튼을 클릭하고
And 선택한 파일이 3MB 크기의 JPEG 이미지이고
When 사용자가 업로드를 실행하면
Then 시스템은 이미지를 저장하고
And 고유한 URL을 생성하고
And Markdown 문법을 자동으로 에디터에 삽입한다
```

### 테스트 시나리오

**1. 기본 업로드 성공**
- 입력: 3MB JPEG 파일
- 예상 결과:
  - HTTP 200 OK
  - 응답 본문:
    ```json
    {
      "success": true,
      "data": {
        "imageId": "550e8400-e29b-41d4-a716-446655440000",
        "url": "/api/images/550e8400-e29b-41d4-a716-446655440000.jpg",
        "markdown": "![image](/api/images/550e8400-e29b-41d4-a716-446655440000.jpg)",
        "filename": "550e8400-e29b-41d4-a716-446655440000.jpg",
        "size": 3145728,
        "mimeType": "image/jpeg"
      }
    }
    ```

**2. PNG 파일 업로드**
- 입력: 2MB PNG 파일
- 예상 결과: HTTP 200 OK, `.png` 확장자로 저장

**3. WEBP 파일 업로드**
- 입력: 1MB WEBP 파일
- 예상 결과: HTTP 200 OK, `.webp` 확장자로 저장

### 검증 방법

**Backend 테스트** (`tests/integration/image.routes.test.ts`):
```typescript
describe('POST /api/images/upload', () => {
  it('should upload JPEG image successfully', async () => {
    const response = await request(app)
      .post('/api/images/upload')
      .attach('image', './fixtures/test-image.jpg');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.mimeType).toBe('image/jpeg');
    expect(response.body.data.markdown).toMatch(/!\[.*\]\(\/api\/images\/.*\.jpg\)/);
  });
});
```

**품질 게이트**:
- ✅ 응답 시간 < 2초 (5MB 기준)
- ✅ HTTP 200 OK 반환
- ✅ 파일 시스템에 저장 확인
- ✅ Markdown 문법 자동 생성

---

## AC-02: 파일 크기 초과 (6MB)

### Given-When-Then

```gherkin
Given 사용자가 6MB 크기의 JPEG 이미지를 선택하고
When 업로드를 시도하면
Then 시스템은 업로드를 거부하고
And "파일 크기가 5MB를 초과합니다" 에러 메시지를 표시한다
```

### 테스트 시나리오

**1. 6MB 파일 업로드 시도**
- 입력: 6MB JPEG 파일
- 예상 결과:
  - HTTP 400 Bad Request
  - 응답 본문:
    ```json
    {
      "success": false,
      "error": {
        "code": "FILE_TOO_LARGE",
        "message": "파일 크기가 5MB를 초과합니다."
      }
    }
    ```

**2. 5.1MB 파일 업로드 시도**
- 입력: 5.1MB JPEG 파일
- 예상 결과: HTTP 400 Bad Request

### 검증 방법

**Backend 테스트**:
```typescript
describe('POST /api/images/upload', () => {
  it('should reject file larger than 5MB', async () => {
    const response = await request(app)
      .post('/api/images/upload')
      .attach('image', './fixtures/large-image-6mb.jpg');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('FILE_TOO_LARGE');
  });
});
```

**품질 게이트**:
- ✅ HTTP 400 Bad Request 반환
- ✅ 에러 코드 `FILE_TOO_LARGE` 확인
- ✅ 파일이 저장되지 않음

---

## AC-03: MIME 타입 검증 (PDF 업로드 시도)

### Given-When-Then

```gherkin
Given 사용자가 PDF 파일을 선택하고
When 이미지 업로드를 시도하면
Then 시스템은 업로드를 거부하고
And "허용되지 않은 파일 형식입니다" 에러 메시지를 표시한다
```

### 테스트 시나리오

**1. PDF 파일 업로드 시도**
- 입력: 1MB PDF 파일
- 예상 결과:
  - HTTP 400 Bad Request
  - 응답 본문:
    ```json
    {
      "success": false,
      "error": {
        "code": "INVALID_MIME_TYPE",
        "message": "허용되지 않은 파일 형식입니다. (허용: image/jpeg, image/png, image/webp)"
      }
    }
    ```

**2. 확장자 위조 (fake.jpg는 실제로 PDF)**
- 입력: PDF 파일이지만 확장자가 `.jpg`
- 예상 결과: HTTP 400 Bad Request (Magic Number 검증 실패)

**3. GIF 파일 업로드 시도**
- 입력: 1MB GIF 파일
- 예상 결과: HTTP 400 Bad Request

### 검증 방법

**Backend 테스트**:
```typescript
describe('POST /api/images/upload', () => {
  it('should reject PDF file', async () => {
    const response = await request(app)
      .post('/api/images/upload')
      .attach('image', './fixtures/document.pdf');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_MIME_TYPE');
  });

  it('should reject fake JPEG (PDF with .jpg extension)', async () => {
    const response = await request(app)
      .post('/api/images/upload')
      .attach('image', './fixtures/fake-image.jpg');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_MIME_TYPE');
  });
});
```

**품질 게이트**:
- ✅ HTTP 400 Bad Request 반환
- ✅ 에러 코드 `INVALID_MIME_TYPE` 확인
- ✅ Magic Number 검증 적용 (확장자 위조 방지)

---

## AC-04: 이미지 조회 (노드 페이지 로드 시)

### Given-When-Then

```gherkin
Given 노드 문서에 Markdown 이미지 문법이 포함되어 있고
And 이미지 URL이 "/api/images/{imageId}.jpg"이고
When 사용자가 해당 노드 페이지를 로드하면
Then 시스템은 이미지를 정상적으로 렌더링한다
```

### 테스트 시나리오

**1. 이미지 URL 접근**
- 입력: `GET /api/images/550e8400-e29b-41d4-a716-446655440000.jpg`
- 예상 결과:
  - HTTP 200 OK
  - Content-Type: `image/jpeg`
  - Body: 이미지 바이너리 데이터

**2. 존재하지 않는 이미지 접근**
- 입력: `GET /api/images/nonexistent-id.jpg`
- 예상 결과:
  - HTTP 404 Not Found
  - 응답 본문:
    ```json
    {
      "success": false,
      "error": {
        "code": "IMAGE_NOT_FOUND",
        "message": "이미지를 찾을 수 없습니다."
      }
    }
    ```

### 검증 방법

**Backend 테스트**:
```typescript
describe('GET /api/images/:imageId', () => {
  it('should return image binary data', async () => {
    // 먼저 이미지 업로드
    const uploadRes = await request(app)
      .post('/api/images/upload')
      .attach('image', './fixtures/test-image.jpg');

    const imageId = uploadRes.body.data.imageId;

    // 이미지 조회
    const response = await request(app)
      .get(`/api/images/${imageId}`);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('image/jpeg');
    expect(response.body).toBeInstanceOf(Buffer);
  });

  it('should return 404 for nonexistent image', async () => {
    const response = await request(app)
      .get('/api/images/nonexistent-id.jpg');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('IMAGE_NOT_FOUND');
  });
});
```

**품질 게이트**:
- ✅ HTTP 200 OK 반환
- ✅ Content-Type 헤더 정확함
- ✅ 이미지 데이터 정상 반환
- ✅ 조회 시간 < 100ms

---

## AC-05: Cascade 삭제 (노드 삭제 시)

### Given-When-Then

```gherkin
Given 노드에 3개의 이미지가 연결되어 있고
When 사용자가 해당 노드를 삭제하면
Then 시스템은 3개의 이미지를 모두 파일 시스템에서 삭제하고
And 데이터베이스에서 이미지 메타데이터를 삭제한다
```

### 테스트 시나리오

**1. 노드 삭제 시 이미지 Cascade 삭제**
- 입력:
  1. 노드 생성
  2. 이미지 3개 업로드 (nodeId 연결)
  3. 노드 삭제
- 예상 결과:
  - 파일 시스템에서 3개 파일 삭제
  - 데이터베이스에서 3개 레코드 삭제
  - 이미지 URL 접근 시 404 반환

**2. 이미지 없는 노드 삭제**
- 입력: 이미지가 없는 노드 삭제
- 예상 결과: 정상 삭제, 에러 없음

### 검증 방법

**Backend 테스트**:
```typescript
describe('Node deletion cascade', () => {
  it('should delete all related images when node is deleted', async () => {
    // 1. 노드 생성
    const node = await Node.create({ title: 'Test Node', content: '' });

    // 2. 이미지 3개 업로드
    const imageIds = [];
    for (let i = 0; i < 3; i++) {
      const res = await request(app)
        .post('/api/images/upload')
        .field('nodeId', node._id)
        .attach('image', `./fixtures/image-${i}.jpg`);
      imageIds.push(res.body.data.imageId);
    }

    // 3. 노드 삭제
    await request(app)
      .delete(`/api/nodes/${node._id}`)
      .expect(200);

    // 4. 이미지 모두 삭제 확인
    for (const imageId of imageIds) {
      const res = await request(app)
        .get(`/api/images/${imageId}`);
      expect(res.status).toBe(404);
    }

    // 5. 데이터베이스에서 삭제 확인
    const images = await Image.find({ nodeId: node._id });
    expect(images.length).toBe(0);
  });
});
```

**품질 게이트**:
- ✅ 파일 시스템에서 이미지 삭제 확인
- ✅ 데이터베이스에서 메타데이터 삭제 확인
- ✅ 삭제된 이미지 URL 접근 시 404 반환
- ✅ Cascade 삭제 시간 < 1초 (3개 기준)

---

## 전체 품질 게이트

### 테스트 커버리지

- **목표**: 85% 이상
- **측정 도구**: Jest coverage report
- **필수 커버**: 모든 비즈니스 로직 함수

### 성능 기준

- **이미지 업로드**: 5MB 기준 2초 이내
- **이미지 조회**: 100ms 이내
- **Cascade 삭제**: 3개 이미지 기준 1초 이내

### 보안 검증

- ✅ MIME 타입 검증 (Magic Number)
- ✅ 파일 크기 제한 (5MB)
- ✅ 파일명 sanitization (UUID)
- ✅ 디렉토리 탐색 공격 방지

### 코드 품질

- ✅ ESLint 통과 (0 errors, 0 warnings)
- ✅ Prettier 적용
- ✅ TypeScript 타입 안정성
- ✅ 모든 함수에 JSDoc 주석

---

## Definition of Done (완료 조건)

### SPEC 완료 기준

1. **모든 AC 통과**:
   - [x] AC-01: 이미지 업로드 성공
   - [x] AC-02: 파일 크기 초과
   - [x] AC-03: MIME 타입 검증
   - [x] AC-04: 이미지 조회
   - [x] AC-05: Cascade 삭제

2. **테스트 커버리지**: ≥ 85%

3. **성능 테스트**: 모든 기준 충족

4. **보안 검토**: 취약점 0건

5. **문서화**:
   - [x] API 문서 작성
   - [x] 사용 가이드 작성
   - [x] 에러 코드 정리

6. **코드 리뷰**: 승인 완료

7. **Living Document 동기화**: `/alfred:3-sync` 실행 완료

---

**작성일**: 2025-10-23
**작성자**: @moon
**리뷰어**: Alfred (MoAI-ADK SuperAgent)
