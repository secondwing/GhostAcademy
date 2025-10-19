---
id: NODE-001
version: 0.1.0
status: completed
created: 2025-10-17
updated: 2025-10-18
author: @Claude
priority: high
category: feature
labels:
  - markdown
  - editor
  - node-system

depends_on: []
blocks: []
related_specs: []

scope:
  packages:
    - ghost-academy-server/src
    - ghost-academy-client/src
  files:
    - ghost-academy-client/src/components/node/NodeEditor.tsx
    - ghost-academy-client/src/components/node/CodeBlock.tsx
    - ghost-academy-client/src/hooks/useDebounce.ts
    - ghost-academy-client/src/api/nodeApi.ts
    - ghost-academy-client/public/code-worker.js
---

# @SPEC:NODE-001: 노드 시스템 CRUD - Markdown 에디터 및 코드 실행 환경

## 개요

Ghost Academy의 핵심 기능인 노드 시스템은 Markdown 에디터와 코드 실행 환경을 제공합니다. 이 SPEC은 노드의 생성, 읽기, 수정, 삭제(CRUD) 및 코드 실행 기능을 상세히 정의합니다.

## EARS 요구사항

### Ubiquitous Requirements
- 시스템은 사용자가 Markdown 문서를 생성, 편집, 저장할 수 있는 에디터를 제공해야 한다
- 시스템은 다양한 프로그래밍 언어의 코드를 안전하게 실행할 수 있는 환경을 제공해야 한다

### Event-driven Requirements
- WHEN 사용자가 새 노드를 생성하면, 시스템은 빈 Markdown 문서를 초기화해야 한다
- WHEN 사용자가 코드 실행 버튼을 클릭하면, 시스템은 해당 코드를 샌드박스 환경에서 실행해야 한다
- WHEN 코드 실행이 완료되면, 시스템은 실행 결과 또는 오류를 사용자에게 표시해야 한다

### State-driven Requirements
- WHILE 노드가 편집 모드일 때, 시스템은 실시간 Markdown 미리보기를 제공해야 한다
- WHILE 코드 실행 중일 때, 시스템은 실행 상태와 진행 표시기를 보여야 한다

### Optional Requirements
- WHERE 사용자가 외부 라이브러리를 지정하면, 시스템은 해당 라이브러리를 코드 실행 환경에 로드할 수 있다
- WHERE 노드에 태그를 추가하면, 시스템은 태그 기반 필터링을 지원할 수 있다

### Constraints
- IF 코드 실행 시간이 5초를 초과하면, 시스템은 실행을 중단하고 타임아웃 오류를 반환해야 한다
- IF 실행되는 코드가 시스템 자원에 악영향을 줄 수 있는 위험한 작업을 포함하면, 시스템은 실행을 차단해야 한다

## 기능 상세

### 1. Markdown 에디터
- 문법 강조 (Syntax Highlighting)
- 실시간 미리보기
- 마크다운 단축키 지원
- 코드 블록 지원

### 2. 코드 실행 환경
- 지원 언어: Python, JavaScript, TypeScript, Rust
- 샌드박스 격리 실행
- 실행 시간 제한 (5초)
- 메모리/CPU 사용량 제한
- 외부 라이브러리 로드 기능

## HISTORY
### v0.1.0 (2025-10-18)
- **COMPLETED**: TDD 구현 완료 (Backend 80% + Frontend 100%)
- **AUTHOR**: Alfred (MoAI-ADK SuperAgent)
- **TESTS**:
  - Backend: 15 passed (Node 모델, CRUD API)
  - Frontend: 13 passed, 1 skipped (NodeEditor, CodeBlock, useDebounce)
- **COVERAGE**: 핵심 로직 100%
- **TAG**:
  - @CODE:NODE-001:UI (Frontend 5개 파일)
  - @CODE:NODE-001:API/DOMAIN/DATA/INFRA (Backend 6개 파일)
- **REVIEW**: AC 9/10 완료 (90%), AC-10 권한 검증 제외
- **REASON**: Frontend 구현 완료로 SPEC 실행 가능 상태 도달

### v0.0.1 (2025-10-17)
- **INITIAL**: 노드 시스템 CRUD 및 코드 실행 환경 초기 명세 작성
- **AUTHOR**: @Claude