# @SPEC:EDITOR-001: 수락 기준 (Acceptance Criteria)

> **Toast UI Editor 기반 고급 마크다운 에디터 수락 기준**

---

## 1. Given-When-Then 시나리오

### AC-01: Toast UI Editor 기본 동작

**Given**: 사용자가 노드 생성 페이지에 접근했을 때
**When**: description 필드가 렌더링되면
**Then**:
- Toast UI Editor가 표시되어야 한다
- WYSIWYG 모드가 기본으로 활성화되어야 한다
- 툴바에 기본 포맷팅 버튼(Bold, Italic, Heading 등)이 표시되어야 한다

---

### AC-02: WYSIWYG ↔ 마크다운 모드 전환

**Given**: Toast UI Editor가 렌더링되었을 때
**When**: 사용자가 "마크다운" 탭을 클릭하면
**Then**:
- 에디터가 마크다운 모드로 전환되어야 한다
- WYSIWYG에서 입력한 내용이 마크다운 원본으로 표시되어야 한다
- 다시 "WYSIWYG" 탭을 클릭하면 시각적 모드로 복귀해야 한다

---

### AC-03: 기존 description 값 로드

**Given**: 사용자가 노드 수정 페이지에 접근했을 때
**When**: 노드 데이터가 로드되면
**Then**:
- 기존 description 마크다운이 에디터에 표시되어야 한다
- 마크다운 문법이 올바르게 렌더링되어야 한다 (헤더, 리스트, 링크 등)

---

### AC-04: 노드 링크 삽입 버튼 동작

**Given**: Toast UI Editor가 활성화되었을 때
**When**: 사용자가 툴바에서 "노드 링크 삽입" 버튼을 클릭하면
**Then**:
- NodeLinkModal이 화면 중앙에 표시되어야 한다
- 모달에 전체 노드 목록이 로드되어야 한다
- 자기 자신(현재 편집 중인 노드)은 목록에서 제외되어야 한다 (수정 모드일 때)

---

### AC-05: 노드 검색 기능

**Given**: NodeLinkModal이 열렸을 때
**When**: 사용자가 검색어 "React"를 입력하면
**Then**:
- title 또는 description에 "React"가 포함된 노드만 필터링되어야 한다
- 검색 결과가 실시간으로 업데이트되어야 한다
- 대소문자를 구분하지 않아야 한다

---

### AC-06: 노드 링크 삽입 및 형식 확인

**Given**: NodeLinkModal에서 노드를 선택했을 때
**When**: 사용자가 "노드 #5: TypeScript 기초"를 클릭하면
**Then**:
- `[[5]]` 형식의 마크다운 링크가 에디터 커서 위치에 삽입되어야 한다
- 모달이 자동으로 닫혀야 한다
- WYSIWYG 모드에서는 "노드 #5" 형태로 시각적 링크가 표시되어야 한다 (선택사항)

---

### AC-07: prerequisite 자동 추출

**Given**: 사용자가 description에 "학습 전 [[1]] 및 [[3]]을 먼저 확인하세요"라고 입력했을 때
**When**: 폼을 제출하면
**Then**:
- prerequisite 필드가 자동으로 `[1, 3]`으로 설정되어야 한다
- 중복된 노드 ID는 한 번만 포함되어야 한다 (예: [[1]]이 여러 번 등장해도 prerequisite에는 1이 한 번만)
- API 요청 body에 prerequisite 배열이 포함되어야 한다

---

### AC-08: 최대 10개 prerequisite 제한

**Given**: 사용자가 description에 11개 이상의 노드 링크를 삽입했을 때
**When**: 폼을 제출하면
**Then**:
- "prerequisite는 최대 10개까지 추가할 수 있습니다" 에러 메시지가 표시되어야 한다
- 폼 제출이 중단되어야 한다
- API 요청이 발생하지 않아야 한다

---

### AC-09: 순환 참조 방지

**Given**: 노드 A(ID: 1)를 수정 중이고, 노드 B(ID: 2)가 prerequisite로 노드 C(ID: 3)를 가지며, 노드 C가 노드 A를 prerequisite로 가질 때
**When**: 사용자가 노드 A의 description에 `[[2]]`를 추가하고 폼을 제출하면
**Then**:
- "순환 참조 감지: 1 → 2 → 3 → 1" 형식의 에러 메시지가 표시되어야 한다
- 폼 제출이 중단되어야 한다
- 순환 참조 경로가 명확히 표시되어야 한다

---

### AC-10: 존재하지 않는 노드 경고

**Given**: 사용자가 description에 `[[999]]`를 삽입했을 때 (노드 #999가 존재하지 않음)
**When**: 폼을 제출하면
**Then**:
- "경고: 노드 #999가 존재하지 않습니다. 계속 진행하시겠습니까?" 경고 메시지가 표시되어야 한다
- 사용자가 "확인"을 클릭하면 저장이 진행되어야 한다
- 사용자가 "취소"를 클릭하면 저장이 중단되어야 한다

---

## 2. 품질 게이트 기준

### 2.1 기능 완성도
- [ ] 10개 시나리오 모두 통과
- [ ] Toast UI Editor 기본 기능 동작 (포맷팅, 미리보기)
- [ ] 노드 링크 삽입 플로우 완성
- [ ] prerequisite 자동 추출 및 검증 동작

### 2.2 테스트 커버리지
- [ ] 단위 테스트: ≥ 85%
  - `extractPrerequisites()` 함수
  - `detectCircularReference()` 함수
  - NodeLinkModal 컴포넌트
- [ ] 통합 테스트: 3개 이상
  - 노드 생성 플로우
  - 노드 수정 플로우
  - 순환 참조 방지 로직
- [ ] E2E 테스트: 5개 이상
  - AC-04, AC-06, AC-08, AC-09, AC-10 시나리오

### 2.3 코드 품질
- [ ] ESLint 오류 0개
- [ ] TypeScript 타입 에러 0개
- [ ] 파일당 300 LOC 이하
- [ ] 함수당 50 LOC 이하
- [ ] 복잡도 ≤ 10

### 2.4 성능
- [ ] Toast UI Editor 초기 로드: < 500ms
- [ ] NodeLinkModal 검색: < 100ms (1,000개 노드 기준)
- [ ] prerequisite 추출: < 50ms
- [ ] 순환 참조 감지: < 100ms (1,000개 노드, 평균 5개 prerequisite)

### 2.5 보안
- [ ] XSS 방지: Toast UI Editor sanitize 활성화
- [ ] 입력 검증: description 최대 10,000자 제한
- [ ] 서버 측 prerequisite 배열 타입 검증

---

## 3. 검증 방법

### 3.1 수동 테스트 체크리스트

#### 노드 생성 플로우
- [ ] 노드 생성 페이지 접근
- [ ] Toast UI Editor 렌더링 확인
- [ ] "노드 링크 삽입" 버튼 클릭
- [ ] 노드 검색 및 선택
- [ ] `[[ID]]` 형식 링크 삽입 확인
- [ ] 폼 제출 후 prerequisite 필드 확인

#### 노드 수정 플로우
- [ ] 노드 수정 페이지 접근
- [ ] 기존 description 로드 확인
- [ ] 새 노드 링크 추가
- [ ] 순환 참조 발생 시 에러 표시 확인
- [ ] 정상 저장 확인

#### 에러 케이스
- [ ] 11개 prerequisite 삽입 시 에러 메시지
- [ ] 순환 참조 발생 시 경로 표시
- [ ] 존재하지 않는 노드 경고 메시지

### 3.2 자동 테스트 실행

```bash
# 단위 테스트
npm test -- --coverage

# E2E 테스트
npx playwright test tests/e2e/editor.spec.ts
```

### 3.3 성능 프로파일링

```javascript
// Chrome DevTools Performance 탭 활용
console.time('editor-load');
// Toast UI Editor 초기화
console.timeEnd('editor-load');

console.time('prerequisite-extraction');
const result = extractPrerequisites(longMarkdown);
console.timeEnd('prerequisite-extraction');
```

---

## 4. Definition of Done (완료 조건)

### 4.1 필수 조건
- [ ] 10개 Given-When-Then 시나리오 모두 통과
- [ ] 품질 게이트 5개 영역 모두 만족
- [ ] 코드 리뷰 승인 (최소 1명)
- [ ] PR 머지 전 CI/CD 파이프라인 통과
- [ ] 문서 업데이트 (사용자 가이드, API 문서)

### 4.2 문서화
- [ ] README.md에 Toast UI Editor 사용법 추가
- [ ] API 문서에 prerequisite 필드 설명 추가
- [ ] 사용자 가이드: "노드 링크 삽입 방법" 섹션 작성
- [ ] 개발자 가이드: "순환 참조 방지 알고리즘" 설명

### 4.3 TAG 체인 완성
- [ ] `@TEST:EDITOR-001` 테스트 파일 생성
- [ ] `@CODE:EDITOR-001:UI` MarkdownEditor, NodeLinkModal 주석 추가
- [ ] `@CODE:EDITOR-001:DOMAIN` prerequisite 유틸리티 주석 추가
- [ ] `@DOC:EDITOR-001` 사용자 가이드 작성

### 4.4 배포 준비
- [ ] 프로덕션 빌드 성공 (`npm run build`)
- [ ] 브라우저 호환성 테스트 (Chrome, Firefox, Safari)
- [ ] 모바일 반응형 확인 (옵션)
- [ ] 롤백 계획 수립 완료

---

## 5. 회귀 테스트 체크리스트

### 5.1 기존 기능 영향 확인
- [ ] 노드 생성 기본 기능 정상 작동
- [ ] 노드 수정 기본 기능 정상 작동
- [ ] 노드 삭제 기능 정상 작동
- [ ] 노드 목록 조회 정상 작동

### 5.2 데이터 무결성
- [ ] 기존 description 필드 값 손상 없음
- [ ] prerequisite 필드 타입 일치 (number[])
- [ ] 기존 노드의 prerequisite 배열 보존

---

## 6. 사용자 피드백 수집

### 6.1 베타 테스트 (선택사항)
- [ ] 5명 이상의 사용자에게 베타 버전 배포
- [ ] "노드 링크 삽입 기능" 사용성 피드백 수집
- [ ] 에디터 UI/UX 개선 사항 수집

### 6.2 피드백 항목
- 에디터 반응 속도
- 노드 링크 모달 사용 편의성
- 에러 메시지 명확성
- 전반적인 만족도 (1~5점)

---

## 7. 알려진 제약사항

### 7.1 기술적 제약
- **브라우저 지원**: IE11 미지원 (Toast UI Editor 제약)
- **최대 노드 수**: 10,000개 (순환 참조 감지 성능 한계)
- **description 최대 길이**: 10,000자

### 7.2 기능적 제약
- **prerequisite 수동 수정 불가**: 자동 추출만 지원
- **노드 링크 미리보기**: Phase 1에서는 미구현 (향후 기능)
- **이미지 업로드**: 기본 Toast UI 기능만 지원 (base64)

---

## 8. 향후 개선 계획

### 8.1 Phase 2 후보 기능
- [ ] 노드 링크 hover 시 미리보기 툴팁 (AC-OF-01)
- [ ] 드래그 앤 드롭 노드 링크 삽입 (AC-OF-02)
- [ ] 이미지 업로드 서버 연동 (AC-OF-03)

### 8.2 성능 최적화
- [ ] 노드 목록 페이지네이션 (1,000개 이상 시)
- [ ] 순환 참조 감지 서버 측 캐싱
- [ ] prerequisite 인덱싱 (데이터베이스)

---

**최종 업데이트**: 2025-10-22
**작성자**: @moon

---

## 검증 서명

| 역할 | 이름 | 승인 일자 | 서명 |
|------|------|-----------|------|
| 개발자 | @moon | TBD | - |
| 리뷰어 | TBD | TBD | - |
| QA | TBD | TBD | - |
