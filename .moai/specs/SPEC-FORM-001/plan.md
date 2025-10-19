# SPEC-FORM-001 구현 계획

> **노드 생성/수정/삭제 폼 컴포넌트 구현 전략**
>
> React Hook Form + Zod 검증 기반 폼 시스템

---

## 구현 우선순위

### Phase 1: 기초 폼 컴포넌트 (우선순위: High)
- [ ] NodeForm 컴포넌트 기본 구조
- [ ] Zod 검증 스키마 정의
- [ ] React Hook Form 통합
- [ ] 실시간 검증 에러 표시

### Phase 2: CRUD 페이지 구현 (우선순위: High)
- [ ] NodeCreatePage 구현
- [ ] NodeEditPage 구현 (기존 데이터 로딩)
- [ ] DeleteConfirmModal 구현
- [ ] React Router 연동

### Phase 3: API 통합 및 에러 처리 (우선순위: High)
- [ ] API 호출 로직 구현 (create, update, delete)
- [ ] 로딩 상태 관리
- [ ] 에러 처리 및 사용자 피드백
- [ ] 성공 시 페이지 이동 로직

---

## 기술적 접근 방법

### 1. 폼 관리 (React Hook Form)

**라이브러리 선택 근거**:
- React Hook Form: 비제어 컴포넌트 기반, 고성능
- Zod: TypeScript 네이티브 검증 라이브러리
- React Router 7.x: 라우팅 및 페이지 전환

**구현 전략**:
```typescript
// 1. Zod 스키마 정의 (schema.ts)
export const nodeFormSchema = z.object({
  name: z.string()
    .min(1, "노드명은 필수입니다")
    .max(100, "노드명은 100자 이하여야 합니다"),
  description: z.string()
    .max(500, "설명은 500자 이하여야 합니다")
    .optional()
});

export type NodeFormData = z.infer<typeof nodeFormSchema>;

// 2. React Hook Form 통합
const { register, handleSubmit, formState: { errors } } = useForm<NodeFormData>({
  resolver: zodResolver(nodeFormSchema),
  defaultValues: initialData
});
```

### 2. API 통합

**API 클라이언트 구조**:
```typescript
// api/nodes.ts
export const nodeApi = {
  create: async (data: NodeFormData) => {
    const res = await fetch('/api/nodes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('생성 실패');
    return res.json();
  },

  update: async (id: number, data: NodeFormData) => {
    const res = await fetch(`/api/nodes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('수정 실패');
    return res.json();
  },

  delete: async (id: number) => {
    const res = await fetch(`/api/nodes/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('삭제 실패');
  }
};
```

### 3. 상태 관리

**로딩 상태**:
```typescript
const [isSubmitting, setIsSubmitting] = useState(false);

const onSubmit = async (data: NodeFormData) => {
  setIsSubmitting(true);
  try {
    await onSubmitCallback(data);
    navigate('/nodes'); // 성공 시 이동
  } catch (error) {
    // 에러 처리
  } finally {
    setIsSubmitting(false);
  }
};
```

**에러 상태**:
```typescript
const [apiError, setApiError] = useState<string | null>(null);

// API 에러 처리
catch (error) {
  if (error instanceof Error) {
    setApiError(error.message);
  } else {
    setApiError("알 수 없는 오류가 발생했습니다");
  }
}
```

### 4. 컴포넌트 구조

```
src/
├── pages/
│   ├── NodeCreatePage.tsx      # 생성 페이지 (래퍼)
│   └── NodeEditPage.tsx        # 수정 페이지 (래퍼 + 데이터 로딩)
├── components/
│   ├── NodeForm.tsx            # 재사용 가능 폼 컴포넌트
│   └── DeleteConfirmModal.tsx  # 삭제 확인 모달
├── schemas/
│   └── nodeForm.ts             # Zod 검증 스키마
└── api/
    └── nodes.ts                # API 클라이언트
```

---

## 아키텍처 설계 방향

### 1. 컴포넌트 재사용성

**NodeForm 재사용 패턴**:
- `mode` prop으로 생성/수정 구분
- `initialData` prop으로 초기값 주입
- `onSubmit` 콜백으로 비즈니스 로직 분리

```typescript
// 생성 페이지
<NodeForm
  mode="create"
  onSubmit={async (data) => {
    await nodeApi.create(data);
  }}
/>

// 수정 페이지
<NodeForm
  mode="edit"
  initialData={nodeData}
  onSubmit={async (data) => {
    await nodeApi.update(id, data);
  }}
/>
```

### 2. 에러 처리 계층

1. **검증 에러** (클라이언트): Zod + React Hook Form
2. **API 에러** (서버): HTTP 상태 코드 기반 처리
3. **네트워크 에러**: fetch 실패 catch

### 3. 접근성 (a11y)

- **폼 라벨**: 모든 입력 필드에 명시적 label 연결
- **에러 메시지**: aria-describedby로 스크린 리더 지원
- **키보드 네비게이션**: Tab 순서 최적화
- **포커스 관리**: 모달 열림 시 첫 번째 버튼에 포커스

---

## 리스크 및 대응 방안

### 리스크 1: API 응답 지연
**대응 방안**:
- 5초 타임아웃 설정
- 로딩 스피너 표시
- 사용자 재시도 안내

### 리스크 2: 네트워크 에러
**대응 방안**:
- try-catch로 에러 핸들링
- 명확한 에러 메시지 표시
- 폼 데이터 유지 (재제출 가능)

### 리스크 3: 데이터 손실 (페이지 이탈)
**대응 방안**:
- `beforeunload` 이벤트로 경고 표시 (선택적 기능)
- 로컬 스토리지 자동 저장 (추후 고려)

### 리스크 4: 중복 제출
**대응 방안**:
- 제출 중 버튼 비활성화
- `isSubmitting` 상태로 중복 방지
- API 응답 대기 중 로딩 표시

---

## 테스트 전략

### 1. 단위 테스트 (Vitest)

**NodeForm.test.tsx**:
- [ ] 폼 렌더링 확인
- [ ] 검증 에러 표시 확인
- [ ] 제출 시 콜백 호출 확인
- [ ] 로딩 상태 UI 확인

**DeleteConfirmModal.test.tsx**:
- [ ] 모달 열림/닫힘 확인
- [ ] 삭제 확정 콜백 호출 확인
- [ ] ESC 키로 닫기 확인

### 2. 통합 테스트

**NodeCreatePage.test.tsx**:
- [ ] 페이지 렌더링 확인
- [ ] API 호출 Mock 검증
- [ ] 성공 시 페이지 이동 확인

**NodeEditPage.test.tsx**:
- [ ] 기존 데이터 로딩 확인
- [ ] 수정 API 호출 Mock 검증
- [ ] 삭제 버튼 클릭 시 모달 표시 확인

### 3. E2E 테스트 시나리오

- [ ] 노드 생성 전체 플로우
- [ ] 노드 수정 전체 플로우
- [ ] 노드 삭제 전체 플로우
- [ ] 검증 에러 처리 확인
- [ ] API 에러 처리 확인

---

## 구현 순서 (TDD)

### Step 1: RED - 테스트 작성
1. NodeForm 컴포넌트 테스트 (렌더링, 검증, 제출)
2. DeleteConfirmModal 테스트 (열림, 닫힘, 확정)
3. NodeCreatePage 통합 테스트
4. NodeEditPage 통합 테스트

### Step 2: GREEN - 최소 구현
1. NodeForm 기본 구조 (입력 필드, 버튼)
2. Zod 스키마 + React Hook Form 연결
3. 페이지 컴포넌트 (NodeCreatePage, NodeEditPage)
4. DeleteConfirmModal 기본 UI

### Step 3: REFACTOR - 개선
1. 에러 처리 로직 분리
2. API 클라이언트 모듈화
3. 공통 스타일 추출 (TailwindCSS)
4. 접근성 개선 (aria 속성, 키보드 네비게이션)

---

## 의존성 라이브러리

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router": "^7.1.1",
    "react-hook-form": "^7.54.2",
    "zod": "^3.24.1",
    "@hookform/resolvers": "^3.9.1"
  },
  "devDependencies": {
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "vitest": "^2.1.8"
  }
}
```

---

## 다음 단계

1. **Phase 1 완료 후**: NodeForm 컴포넌트 단위 테스트 통과 확인
2. **Phase 2 완료 후**: 페이지 통합 테스트 통과 확인
3. **Phase 3 완료 후**: E2E 테스트 및 수동 QA
4. **최종 검증**: `/alfred:3-sync` 실행하여 문서 동기화 및 TAG 체인 검증

---

**작성자**: @moon
**최종 업데이트**: 2025-10-19
