# NODE-001 인수 기준 (Acceptance Criteria)

## 개요

이 문서는 노드 시스템 CRUD 및 Markdown 에디터, 코드 실행 환경의 완료 조건을 정의합니다.

---

## AC-1: 노드 생성

### Given
- 사용자가 로그인한 상태
- 사용자가 노드 생성 페이지에 접근

### When
- "새 노드 생성" 버튼을 클릭
- 제목: "React 기초"
- 타입: "개념(concept)"
- Markdown 콘텐츠: "# React란?\n\nReact는 사용자 인터페이스를 구축하기 위한 JavaScript 라이브러리입니다."
- "저장" 버튼 클릭

### Then
- **Backend**:
  - MongoDB에 새 노드가 저장됨
  - HTTP 상태 코드 201 (Created) 반환
  - 응답 본문에 생성된 노드 객체 포함
- **Frontend**:
  - 노드 목록에 "React 기초" 노드가 표시됨
  - 자동으로 노드 상세 페이지로 이동
  - 성공 알림 표시: "노드가 생성되었습니다"

### 검증 방법
```javascript
// API 테스트
const response = await request(app)
  .post('/api/nodes')
  .set('Authorization', `Bearer ${token}`)
  .send({
    title: 'React 기초',
    type: 'concept',
    content: '# React란?\n\nReact는...'
  });

expect(response.status).toBe(201);
expect(response.body.node.title).toBe('React 기초');
expect(response.body.node.type).toBe('concept');
```

---

## AC-2: 노드 읽기

### Given
- 기존 노드 "React 기초" (ID: 123)가 MongoDB에 존재
- 사용자가 로그인한 상태 (노드 소유자)

### When
- 노드 목록에서 "React 기초" 카드 클릭
- 또는 URL `/nodes/123` 직접 접근

### Then
- **Backend**:
  - HTTP 상태 코드 200 (OK) 반환
  - 노드 객체 (title, type, content, codeBlocks, tags) 반환
- **Frontend**:
  - 노드 상세 페이지로 이동
  - 제목 "React 기초" 표시
  - 타입 아이콘 📚 표시
  - Markdown 콘텐츠가 HTML로 렌더링됨
  - 편집/삭제 버튼 표시

### 검증 방법
```javascript
// API 테스트
const response = await request(app)
  .get('/api/nodes/123')
  .set('Authorization', `Bearer ${token}`);

expect(response.status).toBe(200);
expect(response.body.node.title).toBe('React 기초');
```

---

## AC-3: Markdown 편집 및 자동 저장

### Given
- 노드 "React 기초"가 편집 모드로 열림
- 사용자가 편집 권한을 보유

### When
- Markdown 에디터에서 다음 내용 입력:
  ```markdown
  # React란?

  React는 사용자 인터페이스를 구축하기 위한 JavaScript 라이브러리입니다.

  ## 주요 특징
  - 컴포넌트 기반
  - Virtual DOM
  - JSX 문법
  ```
- 30초 대기 (자동 저장 트리거)

### Then
- **Frontend**:
  - 실시간 미리보기에 "React란?" 제목과 "주요 특징" 목록이 렌더링됨
  - 30초 후 "저장 중..." 상태 표시
  - 저장 완료 후 "마지막 저장: 14:35:42" 표시
- **Backend**:
  - PUT `/api/nodes/123` 요청 수신
  - MongoDB에서 content 필드 업데이트
  - updatedAt 타임스탬프 갱신

### 검증 방법
```javascript
// React 컴포넌트 테스트
jest.useFakeTimers();
render(<NodeEditor nodeId="123" initialContent="# React란?" />);

fireEvent.change(screen.getByRole('textbox'), {
  target: { value: '# React란?\n\n새 내용...' }
});

jest.advanceTimersByTime(30000);

await waitFor(() => {
  expect(axios.put).toHaveBeenCalledWith('/api/nodes/123', {
    content: '# React란?\n\n새 내용...'
  });
});
```

---

## AC-4: 코드 실행 (JavaScript)

### Given
- 노드에 JavaScript 코드 블록 존재:
  ```javascript
  const greeting = "Hello World";
  console.log(greeting);
  return greeting;
  ```

### When
- 코드 블록 옆 "▶ 실행" 버튼 클릭

### Then
- **Frontend**:
  - 실행 버튼이 "실행 중..." 상태로 변경 (비활성화)
  - Web Worker에서 코드 실행
  - 출력 영역에 "Hello World" 표시
  - 실행 시간 < 1초
  - 실행 완료 후 버튼 다시 활성화
- **보안**:
  - 코드가 메인 스레드가 아닌 Web Worker에서 실행됨
  - DOM 접근 불가능 (샌드박스 격리)

### 검증 방법
```javascript
// React 컴포넌트 테스트
const code = 'const msg = "Hello World"; return msg;';
render(<CodeBlock language="javascript" code={code} />);

fireEvent.click(screen.getByText('▶ 실행'));

await waitFor(() => {
  expect(screen.getByText('출력:')).toBeInTheDocument();
  expect(screen.getByText('Hello World')).toBeInTheDocument();
});
```

---

## AC-5: 코드 실행 타임아웃

### Given
- 노드에 무한 루프 코드 블록 존재:
  ```javascript
  while (true) {
    // 무한 루프
  }
  ```

### When
- "▶ 실행" 버튼 클릭

### Then
- **Frontend**:
  - 실행 버튼이 "실행 중..." 상태로 변경
  - 5초 경과 후 Web Worker 강제 종료
  - 에러 영역에 "실행 시간 초과 (5초)" 메시지 표시
  - 실행 버튼 다시 활성화
- **보안**:
  - 브라우저가 멈추지 않음 (Worker 격리)

### 검증 방법
```javascript
// React 컴포넌트 테스트
jest.useFakeTimers();
const infiniteLoopCode = 'while(true) {}';
render(<CodeBlock language="javascript" code={infiniteLoopCode} />);

fireEvent.click(screen.getByText('▶ 실행'));

jest.advanceTimersByTime(5000);

await waitFor(() => {
  expect(screen.getByText('실행 시간 초과 (5초)')).toBeInTheDocument();
});
```

---

## AC-6: 노드 수정

### Given
- 노드 "React 기초" (ID: 123)가 편집 모드로 열림
- 사용자가 소유자

### When
- 제목을 "React 기초 - 컴포넌트"로 변경
- 타입을 "practice"로 변경
- "저장" 버튼 클릭

### Then
- **Backend**:
  - PUT `/api/nodes/123` 요청 수신
  - MongoDB에서 title, type 필드 업데이트
  - HTTP 상태 코드 200 반환
- **Frontend**:
  - 성공 알림 표시: "노드가 수정되었습니다"
  - 노드 카드에 새 제목과 타입 아이콘 💻 표시

### 검증 방법
```javascript
// API 테스트
const response = await request(app)
  .put('/api/nodes/123')
  .set('Authorization', `Bearer ${token}`)
  .send({
    title: 'React 기초 - 컴포넌트',
    type: 'practice'
  });

expect(response.status).toBe(200);
expect(response.body.node.title).toBe('React 기초 - 컴포넌트');
```

---

## AC-7: 노드 삭제

### Given
- 노드 "React 기초" (ID: 123)가 노드 목록에 표시됨
- 사용자가 소유자

### When
- NodeCard의 "삭제" 버튼 클릭
- 확인 다이얼로그에서 "확인" 선택

### Then
- **Frontend**:
  - 확인 다이얼로그 표시: "React 기초 노드를 삭제하시겠습니까?"
  - "확인" 클릭 시 DELETE 요청 전송
- **Backend**:
  - DELETE `/api/nodes/123` 요청 수신
  - MongoDB에서 노드 삭제
  - HTTP 상태 코드 200 반환
- **Frontend**:
  - 노드 목록에서 해당 카드 제거
  - 성공 알림 표시: "노드가 삭제되었습니다"

### 검증 방법
```javascript
// React 컴포넌트 테스트
const onDelete = jest.fn();
render(<NodeCard node={{ _id: '123', title: 'React 기초' }} onDelete={onDelete} />);

window.confirm = jest.fn(() => true);
fireEvent.click(screen.getByText('삭제'));

expect(window.confirm).toHaveBeenCalledWith('"React 기초" 노드를 삭제하시겠습니까?');
expect(onDelete).toHaveBeenCalledWith('123');
```

---

## AC-8: 입력 검증 - 빈 제목

### Given
- 사용자가 노드 생성 폼에 접근

### When
- 제목 필드를 비워둠
- 타입: "concept"
- "저장" 버튼 클릭

### Then
- **Backend**:
  - HTTP 상태 코드 400 (Bad Request) 반환
  - 에러 메시지: "제목은 필수입니다"
- **Frontend**:
  - 에러 메시지 표시
  - 저장 작업 중단

### 검증 방법
```javascript
// API 테스트
const response = await request(app)
  .post('/api/nodes')
  .set('Authorization', `Bearer ${token}`)
  .send({
    title: '',
    type: 'concept'
  });

expect(response.status).toBe(400);
expect(response.body.error).toBe('제목은 필수입니다');
```

---

## AC-9: 제약사항 - 제목 길이 초과

### Given
- 사용자가 노드 생성 폼에 접근

### When
- 제목에 101자 입력 (제약: 100자)
- "저장" 버튼 클릭

### Then
- **Backend**:
  - Mongoose 검증 실패
  - HTTP 상태 코드 400 반환
- **Frontend**:
  - 에러 메시지 표시: "제목은 100자를 초과할 수 없습니다"

---

## AC-10: 권한 검증 - 타인 노드 수정 차단

### Given
- 노드 "React 기초" (ID: 123, 소유자: user_A)
- 사용자 user_B가 로그인

### When
- user_B가 PUT `/api/nodes/123` 요청 전송

### Then
- **Backend**:
  - 권한 확인 실패
  - HTTP 상태 코드 403 (Forbidden) 반환
  - 에러 메시지: "접근 권한이 없습니다"

---

## 품질 게이트 (Definition of Done)

### 기능 완료 조건
- [ ] AC-1 ~ AC-10 모두 통과
- [ ] API 테스트 커버리지 ≥ 85%
- [ ] React 컴포넌트 테스트 커버리지 ≥ 80%

### TRUST 5원칙
- [ ] **Test First**: 모든 기능에 TDD 적용
- [ ] **Readable**: ESLint 통과, 코드 복잡도 ≤ 10
- [ ] **Unified**: TypeScript 타입 또는 PropTypes 적용
- [ ] **Secured**: 인증 미들웨어, 권한 검증, 샌드박스 실행
- [ ] **Trackable**: @TAG 주석 추가 (@CODE:NODE-001)

### 문서화
- [ ] API 문서 (docs/api/nodes.md) 작성
- [ ] TAG 체인 검증 (@SPEC → @TEST → @CODE → @DOC)

---

**작성일**: 2025-10-17
**작성자**: spec-builder 에이전트
