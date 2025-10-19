# SPEC-FORM-001 수락 기준

> **노드 생성/수정/삭제 폼 컴포넌트 검증 시나리오**
>
> Given-When-Then 형식의 상세 테스트 케이스

---

## 품질 게이트 기준

### 필수 조건 (Must Have)
- [ ] 모든 테스트 케이스 통과 (단위 + 통합)
- [ ] 테스트 커버리지 ≥ 85%
- [ ] 검증 에러 메시지 한국어로 표시
- [ ] API 에러 시 사용자 친화적 메시지 표시
- [ ] 로딩 상태 UI 표시

### 성능 기준
- [ ] 폼 렌더링 시간 < 100ms
- [ ] API 요청 타임아웃 5초
- [ ] 검증 에러 표시 지연 < 50ms

### 접근성 기준
- [ ] 모든 입력 필드에 label 연결
- [ ] 에러 메시지 스크린 리더 지원 (aria-describedby)
- [ ] 키보드 네비게이션 지원 (Tab, Enter, ESC)
- [ ] 모달 포커스 트랩 구현

---

## 생성 기능 (Create)

### AC-1: 노드 생성 페이지 접근

**Given**: 사용자가 노드 목록 페이지에 있고
**When**: "새 노드 만들기" 버튼을 클릭하면
**Then**:
- 노드 생성 페이지(`/nodes/create`)로 이동한다
- 빈 폼이 표시된다
- 페이지 제목이 "새 노드 만들기"로 표시된다

**검증 방법**:
```typescript
test('노드 생성 페이지 접근', async () => {
  render(<NodeListPage />);
  const createButton = screen.getByText('새 노드 만들기');
  await userEvent.click(createButton);

  expect(screen.getByText('새 노드 만들기')).toBeInTheDocument();
  expect(screen.getByLabelText('노드명 *')).toHaveValue('');
});
```

---

### AC-2: 유효한 노드 생성

**Given**: 사용자가 노드 생성 페이지에 있고
**When**: 유효한 노드명 "테스트 노드"를 입력하고 "생성" 버튼을 클릭하면
**Then**:
- Backend API에 POST 요청이 전송된다
- 성공 토스트 메시지 "노드가 생성되었습니다"가 표시된다
- 노드 목록 페이지(`/nodes`)로 이동한다

**검증 방법**:
```typescript
test('유효한 노드 생성', async () => {
  const mockCreate = vi.fn().mockResolvedValue({ id: 1, name: '테스트 노드' });
  render(<NodeCreatePage />, { apiMock: { create: mockCreate } });

  await userEvent.type(screen.getByLabelText('노드명 *'), '테스트 노드');
  await userEvent.click(screen.getByText('생성'));

  expect(mockCreate).toHaveBeenCalledWith({ name: '테스트 노드' });
  expect(screen.getByText('노드가 생성되었습니다')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/nodes');
});
```

---

### AC-3: 노드명 필수 검증

**Given**: 사용자가 노드 생성 페이지에 있고
**When**: 노드명을 입력하지 않고 "생성" 버튼을 클릭하면
**Then**:
- "노드명은 필수입니다" 에러 메시지가 표시된다
- 노드명 입력 필드 테두리가 빨간색으로 표시된다
- API 요청이 전송되지 않는다
- "생성" 버튼이 비활성화된다

**검증 방법**:
```typescript
test('노드명 필수 검증', async () => {
  const mockCreate = vi.fn();
  render(<NodeCreatePage />, { apiMock: { create: mockCreate } });

  await userEvent.click(screen.getByText('생성'));

  expect(screen.getByText('노드명은 필수입니다')).toBeInTheDocument();
  expect(mockCreate).not.toHaveBeenCalled();
  expect(screen.getByText('생성')).toBeDisabled();
});
```

---

### AC-4: 노드명 길이 제한

**Given**: 사용자가 노드 생성 페이지에 있고
**When**: 101자의 노드명을 입력하면
**Then**:
- "노드명은 100자 이하여야 합니다" 에러 메시지가 표시된다
- "생성" 버튼이 비활성화된다

**검증 방법**:
```typescript
test('노드명 길이 제한', async () => {
  render(<NodeCreatePage />);
  const longName = 'a'.repeat(101);

  await userEvent.type(screen.getByLabelText('노드명 *'), longName);

  expect(screen.getByText('노드명은 100자 이하여야 합니다')).toBeInTheDocument();
  expect(screen.getByText('생성')).toBeDisabled();
});
```

---

### AC-5: 설명 선택적 입력

**Given**: 사용자가 노드 생성 페이지에 있고
**When**: 노드명만 입력하고 설명은 비워두고 "생성" 버튼을 클릭하면
**Then**:
- API 요청이 정상적으로 전송된다
- description 필드가 undefined 또는 빈 문자열로 전송된다

**검증 방법**:
```typescript
test('설명 선택적 입력', async () => {
  const mockCreate = vi.fn().mockResolvedValue({ id: 1 });
  render(<NodeCreatePage />, { apiMock: { create: mockCreate } });

  await userEvent.type(screen.getByLabelText('노드명 *'), '테스트');
  await userEvent.click(screen.getByText('생성'));

  expect(mockCreate).toHaveBeenCalledWith({
    name: '테스트',
    description: undefined
  });
});
```

---

## 수정 기능 (Edit)

### AC-6: 노드 수정 페이지 초기 데이터 로딩

**Given**: 노드 ID 1번이 존재하고
**When**: 노드 수정 페이지(`/nodes/1/edit`)에 접근하면
**Then**:
- Backend API에서 노드 데이터를 가져온다
- 폼에 기존 노드명과 설명이 자동 입력된다
- 페이지 제목이 "노드 수정"으로 표시된다

**검증 방법**:
```typescript
test('노드 수정 페이지 초기 데이터 로딩', async () => {
  const mockGet = vi.fn().mockResolvedValue({
    id: 1,
    name: '기존 노드',
    description: '기존 설명'
  });
  render(<NodeEditPage nodeId={1} />, { apiMock: { get: mockGet } });

  await waitFor(() => {
    expect(screen.getByLabelText('노드명 *')).toHaveValue('기존 노드');
    expect(screen.getByLabelText('설명 (선택)')).toHaveValue('기존 설명');
  });
});
```

---

### AC-7: 노드 정보 수정

**Given**: 사용자가 노드 수정 페이지에 있고
**When**: 노드명을 "수정된 노드"로 변경하고 "수정" 버튼을 클릭하면
**Then**:
- Backend API에 PUT 요청이 전송된다
- 성공 토스트 메시지 "노드가 수정되었습니다"가 표시된다
- 노드 목록 페이지로 이동한다

**검증 방법**:
```typescript
test('노드 정보 수정', async () => {
  const mockUpdate = vi.fn().mockResolvedValue({ id: 1, name: '수정된 노드' });
  render(<NodeEditPage nodeId={1} />, { apiMock: { update: mockUpdate } });

  const nameInput = screen.getByLabelText('노드명 *');
  await userEvent.clear(nameInput);
  await userEvent.type(nameInput, '수정된 노드');
  await userEvent.click(screen.getByText('수정'));

  expect(mockUpdate).toHaveBeenCalledWith(1, { name: '수정된 노드' });
  expect(screen.getByText('노드가 수정되었습니다')).toBeInTheDocument();
});
```

---

## 삭제 기능 (Delete)

### AC-8: 삭제 확인 모달 표시

**Given**: 사용자가 노드 수정 페이지에 있고
**When**: "삭제" 버튼을 클릭하면
**Then**:
- 삭제 확인 모달이 표시된다
- 모달 내용에 "정말 삭제하시겠습니까?" 메시지가 표시된다
- 노드명이 모달에 표시된다
- 배경 스크롤이 비활성화된다

**검증 방법**:
```typescript
test('삭제 확인 모달 표시', async () => {
  render(<NodeEditPage nodeId={1} />);

  await userEvent.click(screen.getByText('삭제'));

  expect(screen.getByText('정말 삭제하시겠습니까?')).toBeInTheDocument();
  expect(document.body).toHaveStyle('overflow: hidden');
});
```

---

### AC-9: 삭제 확정

**Given**: 삭제 확인 모달이 열려 있고
**When**: "삭제" 버튼을 클릭하면
**Then**:
- Backend API에 DELETE 요청이 전송된다
- 성공 토스트 메시지 "노드가 삭제되었습니다"가 표시된다
- 노드 목록 페이지로 이동한다

**검증 방법**:
```typescript
test('삭제 확정', async () => {
  const mockDelete = vi.fn().mockResolvedValue(undefined);
  render(<NodeEditPage nodeId={1} />, { apiMock: { delete: mockDelete } });

  await userEvent.click(screen.getByText('삭제'));
  await userEvent.click(screen.getByRole('button', { name: '삭제' }));

  expect(mockDelete).toHaveBeenCalledWith(1);
  expect(screen.getByText('노드가 삭제되었습니다')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/nodes');
});
```

---

### AC-10: 삭제 취소

**Given**: 삭제 확인 모달이 열려 있고
**When**: "취소" 버튼을 클릭하거나 ESC 키를 누르면
**Then**:
- 모달이 닫힌다
- 배경 스크롤이 다시 활성화된다
- API 요청이 전송되지 않는다

**검증 방법**:
```typescript
test('삭제 취소', async () => {
  const mockDelete = vi.fn();
  render(<NodeEditPage nodeId={1} />, { apiMock: { delete: mockDelete } });

  await userEvent.click(screen.getByText('삭제'));
  await userEvent.keyboard('{Escape}');

  expect(screen.queryByText('정말 삭제하시겠습니까?')).not.toBeInTheDocument();
  expect(mockDelete).not.toHaveBeenCalled();
  expect(document.body).not.toHaveStyle('overflow: hidden');
});
```

---

## 에러 처리

### AC-11: API 에러 처리 (400 Bad Request)

**Given**: 사용자가 유효한 폼을 제출했고
**When**: Backend API가 400 에러를 반환하면
**Then**:
- 에러 메시지 "입력값을 확인하세요"가 표시된다
- 폼이 유지된다 (페이지 이동 없음)
- 제출 버튼이 다시 활성화된다

**검증 방법**:
```typescript
test('API 에러 처리 (400)', async () => {
  const mockCreate = vi.fn().mockRejectedValue(new Error('입력값을 확인하세요'));
  render(<NodeCreatePage />, { apiMock: { create: mockCreate } });

  await userEvent.type(screen.getByLabelText('노드명 *'), '테스트');
  await userEvent.click(screen.getByText('생성'));

  await waitFor(() => {
    expect(screen.getByText('입력값을 확인하세요')).toBeInTheDocument();
    expect(screen.getByText('생성')).not.toBeDisabled();
  });
});
```

---

### AC-12: 네트워크 에러 처리

**Given**: 사용자가 유효한 폼을 제출했고
**When**: 네트워크 에러가 발생하면
**Then**:
- 에러 메시지 "네트워크 연결을 확인하세요"가 표시된다
- 폼이 유지된다
- 사용자가 다시 제출할 수 있다

**검증 방법**:
```typescript
test('네트워크 에러 처리', async () => {
  const mockCreate = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
  render(<NodeCreatePage />, { apiMock: { create: mockCreate } });

  await userEvent.type(screen.getByLabelText('노드명 *'), '테스트');
  await userEvent.click(screen.getByText('생성'));

  await waitFor(() => {
    expect(screen.getByText('네트워크 연결을 확인하세요')).toBeInTheDocument();
  });
});
```

---

## 로딩 상태

### AC-13: 제출 중 로딩 상태

**Given**: 사용자가 유효한 폼을 제출했고
**When**: API 요청이 진행 중일 때
**Then**:
- 제출 버튼이 비활성화된다
- 버튼 텍스트가 "저장 중..."으로 변경된다
- 버튼 내부에 로딩 스피너가 표시된다

**검증 방법**:
```typescript
test('제출 중 로딩 상태', async () => {
  let resolveCreate: any;
  const mockCreate = vi.fn(() => new Promise(resolve => { resolveCreate = resolve; }));
  render(<NodeCreatePage />, { apiMock: { create: mockCreate } });

  await userEvent.type(screen.getByLabelText('노드명 *'), '테스트');
  await userEvent.click(screen.getByText('생성'));

  expect(screen.getByText('저장 중...')).toBeInTheDocument();
  expect(screen.getByText('저장 중...')).toBeDisabled();

  resolveCreate({ id: 1 });
});
```

---

## 접근성 (a11y)

### AC-14: 키보드 네비게이션

**Given**: 사용자가 키보드만 사용하고
**When**: Tab 키로 폼 필드 간 이동하고 Enter 키로 제출하면
**Then**:
- 모든 입력 필드와 버튼에 포커스가 이동한다
- Enter 키로 폼이 제출된다

**검증 방법**:
```typescript
test('키보드 네비게이션', async () => {
  render(<NodeCreatePage />);

  await userEvent.tab(); // 노드명 필드로 포커스
  expect(screen.getByLabelText('노드명 *')).toHaveFocus();

  await userEvent.tab(); // 설명 필드로 포커스
  expect(screen.getByLabelText('설명 (선택)')).toHaveFocus();

  await userEvent.tab(); // 생성 버튼으로 포커스
  expect(screen.getByText('생성')).toHaveFocus();
});
```

---

### AC-15: 스크린 리더 지원

**Given**: 스크린 리더를 사용하는 사용자가 있고
**When**: 검증 에러가 발생하면
**Then**:
- 에러 메시지가 aria-describedby로 연결된다
- 에러 필드에 aria-invalid="true"가 설정된다

**검증 방법**:
```typescript
test('스크린 리더 지원', async () => {
  render(<NodeCreatePage />);

  await userEvent.click(screen.getByText('생성'));

  const nameInput = screen.getByLabelText('노드명 *');
  expect(nameInput).toHaveAttribute('aria-invalid', 'true');
  expect(nameInput).toHaveAttribute('aria-describedby');
});
```

---

## 완료 조건 (Definition of Done)

### 코드 품질
- [ ] 모든 테스트 케이스 통과 (AC-1 ~ AC-15)
- [ ] 테스트 커버리지 ≥ 85%
- [ ] ESLint 경고 0개
- [ ] TypeScript 타입 에러 0개

### 기능 완성도
- [ ] 생성/수정/삭제 모든 흐름 정상 동작
- [ ] 검증 에러 한국어 메시지 표시
- [ ] API 에러 사용자 친화적 메시지 표시
- [ ] 로딩 상태 UI 표시

### 문서화
- [ ] SPEC 문서 최신 상태 유지
- [ ] @TAG 체인 완전성 확인
- [ ] Living Document 자동 생성 완료

### 배포 준비
- [ ] 수동 QA 완료
- [ ] 접근성 자동 검증 (axe-core) 통과
- [ ] 모바일 반응형 테스트 완료

---

**작성자**: @moon
**최종 업데이트**: 2025-10-19
