---
id: FORM-001
version: 0.1.0
status: completed
created: 2025-10-19
updated: 2025-10-19
author: @moon
priority: high
category: feature
labels:
  - form
  - crud-ui
  - user-action
  - validation
depends_on:
  - NODE-001
  - ROUTE-001
scope:
  packages:
    - frontend/src/pages
    - frontend/src/components/form
  files:
    - NodeCreatePage.tsx
    - NodeEditPage.tsx
    - NodeForm.tsx
    - DeleteConfirmModal.tsx
---

# @SPEC:FORM-001: 노드 생성/수정/삭제 폼 컴포넌트

## HISTORY

### v0.1.0 (2025-10-19)
- **IMPLEMENTATION COMPLETED**: TDD 구현 완료 (RED-GREEN-REFACTOR)
- **AUTHOR**: @moon
- **COMMITS**:
  - 🔴 RED: FORM-001 테스트 작성 (8eea274)
  - 🟢 GREEN: FORM-001 구현 완료 (6bf92e3)
- **TAG CHAIN**: @SPEC:FORM-001 → @TEST:FORM-001 (5 files) → @CODE:FORM-001 (6 files)
- **COVERAGE**: 100% TAG 체인 완전성 확인
- **TEST RESULTS**: 41/41 테스트 통과 (100%)
- **SCOPE**:
  - 생성 페이지: NodeCreatePage.tsx + NodeCreatePage.test.tsx
  - 수정 페이지: NodeEditPage.tsx + NodeEditPage.test.tsx
  - 폼 컴포넌트: NodeForm.tsx + NodeForm.test.tsx
  - 삭제 모달: DeleteConfirmModal.tsx + DeleteConfirmModal.test.tsx
  - 검증 스키마: nodeForm.ts + nodeForm.test.ts
  - API 클라이언트: nodes.ts
- **LIBRARIES**:
  - react-hook-form: 7.65.0 (폼 관리)
  - zod: 4.1.12 (검증 스키마)
  - @hookform/resolvers: 5.2.2 (React Hook Form + Zod 통합)

### v0.0.1 (2025-10-19)
- **INITIAL**: 노드 CRUD 폼 컴포넌트 명세 최초 작성
- **AUTHOR**: @moon
- **SCOPE**: 생성/수정/삭제 UI 및 폼 검증 로직
- **CONTEXT**: MVP 필수 기능 - Backend API (NODE-001) 완료, React Router (ROUTE-001) 구현 완료, Frontend UI 구현 필요
- **RELATED**:
  - depends on SPEC-NODE-001 (Backend CRUD API)
  - depends on SPEC-ROUTE-001 (라우팅 시스템)

---

## Environment (환경 및 전제조건)

### 기술 스택
- **Frontend Framework**: React 18.3.1
- **상태 관리**: React Context API
- **폼 관리**: React Hook Form 7.x
- **검증 라이브러리**: Zod 3.x
- **라우팅**: React Router 7.1.1
- **UI 라이브러리**: TailwindCSS 4.0.0-beta

### 의존 시스템
- **Backend API**: `/api/nodes` (POST, PUT, DELETE)
- **라우팅 시스템**: SPEC-ROUTE-001 구현 완료
- **노드 데이터 모델**: SPEC-NODE-001 정의 완료

### 제약사항
- 브라우저: Chrome, Firefox, Safari (최신 2개 버전)
- 모바일 반응형 지원 (768px 이하)
- 접근성: WCAG 2.1 Level AA 준수

---

## Assumptions (가정사항)

1. **Backend API 완성도**: SPEC-NODE-001의 모든 CRUD 엔드포인트가 정상 동작한다.
2. **라우팅 시스템 안정성**: React Router 기반 페이지 전환이 정상 동작한다.
3. **사용자 입력 범위**: 노드명은 1~100자, 설명은 0~500자로 제한한다.
4. **네트워크 환경**: API 요청 시 최대 5초 타임아웃을 가정한다.
5. **에러 처리**: Backend API는 표준 HTTP 상태 코드와 에러 메시지를 반환한다.

---

## Requirements (요구사항)

### Ubiquitous (기본 요구사항)

1. 시스템은 노드 생성 폼 페이지를 제공해야 한다.
2. 시스템은 노드 수정 폼 페이지를 제공해야 한다.
3. 시스템은 노드 삭제 확인 모달을 제공해야 한다.
4. 시스템은 폼 입력값의 실시간 검증 기능을 제공해야 한다.
5. 시스템은 API 요청 중 로딩 상태 표시 기능을 제공해야 한다.

### Event-driven (이벤트 기반 요구사항)

1. **WHEN** 사용자가 "새 노드 만들기" 버튼을 클릭하면, 시스템은 노드 생성 폼 페이지(`/nodes/create`)로 이동해야 한다.
2. **WHEN** 사용자가 노드명 입력 필드를 비우면, 시스템은 "노드명은 필수입니다" 에러 메시지를 표시해야 한다.
3. **WHEN** 사용자가 100자를 초과하는 노드명을 입력하면, 시스템은 "노드명은 100자 이하여야 합니다" 에러 메시지를 표시해야 한다.
4. **WHEN** 사용자가 유효한 폼을 제출하면, 시스템은 Backend API에 POST 요청을 전송해야 한다.
5. **WHEN** API 요청이 성공하면, 시스템은 성공 토스트 메시지를 표시하고 노드 목록 페이지로 이동해야 한다.
6. **WHEN** API 요청이 실패하면, 시스템은 에러 메시지를 표시하고 폼을 유지해야 한다.
7. **WHEN** 사용자가 수정 페이지에 진입하면, 시스템은 기존 노드 데이터를 폼에 자동 입력해야 한다.
8. **WHEN** 사용자가 삭제 버튼을 클릭하면, 시스템은 삭제 확인 모달을 표시해야 한다.
9. **WHEN** 사용자가 삭제를 확정하면, 시스템은 Backend API에 DELETE 요청을 전송하고 목록 페이지로 이동해야 한다.

### State-driven (상태 기반 요구사항)

1. **WHILE** API 요청이 진행 중일 때, 시스템은 제출 버튼을 비활성화하고 로딩 스피너를 표시해야 한다.
2. **WHILE** 폼 검증 에러가 존재할 때, 시스템은 제출 버튼을 비활성화해야 한다.
3. **WHILE** 사용자가 입력 필드에 포커스 중일 때, 시스템은 해당 필드의 에러 메시지를 숨겨야 한다.
4. **WHILE** 삭제 확인 모달이 열려 있을 때, 시스템은 배경 스크롤을 비활성화해야 한다.

### Optional (선택적 기능)

1. **WHERE** 사용자가 폼 작성 중 페이지 이탈을 시도하면, 시스템은 "저장하지 않은 변경사항이 있습니다" 확인 창을 표시할 수 있다.
2. **WHERE** 노드 설명 필드가 비어있으면, 시스템은 플레이스홀더 텍스트를 표시할 수 있다.
3. **WHERE** 수정 페이지에서 변경사항이 없으면, 시스템은 제출 버튼을 비활성화할 수 있다.

### Constraints (제약사항)

1. **IF** 노드명이 빈 문자열이면, 시스템은 폼 제출을 차단해야 한다.
2. **IF** API 요청이 5초 이내에 응답하지 않으면, 시스템은 타임아웃 에러를 표시해야 한다.
3. **IF** 네트워크 에러가 발생하면, 시스템은 "네트워크 연결을 확인하세요" 메시지를 표시해야 한다.
4. **IF** 삭제 대상 노드가 존재하지 않으면, 시스템은 404 에러를 표시하고 목록 페이지로 이동해야 한다.

---

## Specifications (상세 명세)

### 1. 컴포넌트 구조

#### NodeCreatePage (생성 페이지)
```typescript
// 경로: /nodes/create
// 역할: 새 노드 생성 전용 페이지
// 구성: 페이지 제목 + NodeForm 컴포넌트
```

#### NodeEditPage (수정 페이지)
```typescript
// 경로: /nodes/:id/edit
// 역할: 기존 노드 수정 전용 페이지
// 구성: 페이지 제목 + NodeForm 컴포넌트 (초기값 주입) + 삭제 버튼
```

#### NodeForm (폼 컴포넌트)
```typescript
// Props:
// - initialData?: { name: string; description?: string }
// - onSubmit: (data: NodeFormData) => Promise<void>
// - mode: 'create' | 'edit'
//
// 기능:
// - React Hook Form + Zod 검증
// - 실시간 에러 표시
// - 제출 시 로딩 상태 관리
```

#### DeleteConfirmModal (삭제 확인 모달)
```typescript
// Props:
// - isOpen: boolean
// - onClose: () => void
// - onConfirm: () => Promise<void>
// - nodeName: string
//
// 기능:
// - 삭제 확정/취소 버튼
// - ESC 키로 닫기
// - 배경 클릭 시 닫기
```

### 2. Zod 검증 스키마

```typescript
const nodeFormSchema = z.object({
  name: z.string()
    .min(1, "노드명은 필수입니다")
    .max(100, "노드명은 100자 이하여야 합니다"),
  description: z.string()
    .max(500, "설명은 500자 이하여야 합니다")
    .optional()
});
```

### 3. API 통합

#### 생성 (POST)
```typescript
POST /api/nodes
Body: { name: string, description?: string }
Response: { id: number, name: string, description?: string, createdAt: string }
```

#### 수정 (PUT)
```typescript
PUT /api/nodes/:id
Body: { name: string, description?: string }
Response: { id: number, name: string, description?: string, updatedAt: string }
```

#### 삭제 (DELETE)
```typescript
DELETE /api/nodes/:id
Response: 204 No Content
```

### 4. 에러 처리 매트릭스

| HTTP Status | 사용자 메시지 | 동작 |
|-------------|--------------|------|
| 200/201/204 | "성공적으로 저장되었습니다" | 목록 페이지로 이동 |
| 400 | "입력값을 확인하세요" | 폼 유지 |
| 404 | "노드를 찾을 수 없습니다" | 목록 페이지로 이동 |
| 500 | "서버 오류가 발생했습니다" | 폼 유지, 재시도 안내 |
| Timeout | "요청 시간이 초과되었습니다" | 폼 유지, 재시도 안내 |
| Network | "네트워크 연결을 확인하세요" | 폼 유지, 재시도 안내 |

### 5. UI/UX 명세

#### 폼 레이아웃
- **노드명 입력 필드**: 상단, label "노드명 *" (필수 표시)
- **설명 입력 필드**: 하단, label "설명 (선택)", textarea 3줄
- **제출 버튼**: 우측 하단, "생성" 또는 "수정" 텍스트
- **취소 버튼**: 제출 버튼 좌측, 목록 페이지로 이동

#### 에러 표시
- 입력 필드 하단에 빨간색 텍스트로 표시
- 필드 테두리 빨간색으로 변경

#### 로딩 상태
- 제출 버튼 내부에 스피너 표시
- 버튼 텍스트 "저장 중..."으로 변경

---

## Traceability (@TAG)

- **SPEC**: @SPEC:FORM-001
- **DEPENDS ON**: @SPEC:NODE-001, @SPEC:ROUTE-001
- **TEST**:
  - tests/pages/NodeCreatePage.test.tsx (@TEST:FORM-001)
  - tests/pages/NodeEditPage.test.tsx (@TEST:FORM-001)
  - tests/components/NodeForm.test.tsx (@TEST:FORM-001)
  - tests/components/DeleteConfirmModal.test.tsx (@TEST:FORM-001)
- **CODE**:
  - src/pages/NodeCreatePage.tsx (@CODE:FORM-001)
  - src/pages/NodeEditPage.tsx (@CODE:FORM-001)
  - src/components/NodeForm.tsx (@CODE:FORM-001)
  - src/components/DeleteConfirmModal.tsx (@CODE:FORM-001)
- **DOC**: docs/features/node-crud-ui.md (@DOC:FORM-001)

---

## References

- [React Hook Form Documentation](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- SPEC-NODE-001: Backend CRUD API 명세
- SPEC-ROUTE-001: React Router 라우팅 시스템
