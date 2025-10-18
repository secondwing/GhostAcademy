// @CODE:NODE-001:DATA | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: tests/models/Node.test.js
// REFACTOR Phase: Node 모델 스키마 (코드 품질 개선 완료)
//
// TDD 이력:
// - RED: tests/models/Node.test.js 작성 (필수 필드 검증, 제약사항, 타임스탬프)
// - GREEN: 테스트 통과를 위한 최소 구현
// - REFACTOR: 명시적 네이밍, 인덱스 최적화, 주석 추가

import mongoose from 'mongoose';

/**
 * Node 타입 정의
 * @readonly
 * @enum {string}
 */
const NODE_TYPES = {
  CONCEPT: 'concept', // 개념 학습 노드
  PRACTICE: 'practice', // 실습 노드
  QUIZ: 'quiz', // 퀴즈 노드
  PROJECT: 'project', // 프로젝트 노드
};

/**
 * Node 스키마 정의
 * @description Ghost Academy 학습 노드 모델
 */
const nodeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '노드 제목은 필수 항목입니다'],
      trim: true,
      maxlength: [200, '제목은 200자를 초과할 수 없습니다'],
    },
    content: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      enum: {
        values: Object.values(NODE_TYPES),
        message: '{VALUE}는 유효하지 않은 노드 타입입니다',
      },
      default: NODE_TYPES.CONCEPT,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 10,
        message: '태그는 최대 10개까지 추가할 수 있습니다',
      },
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // 현재는 선택사항, SPEC-006(사용자 관리) 구현 후 required로 변경
    },
  },
  {
    timestamps: true, // createdAt, updatedAt 자동 생성
  }
);

// 복합 인덱스: 제목 텍스트 검색 + 태그 필터링 (성능 최적화)
nodeSchema.index({ title: 'text', tags: 1 });

// 복합 인덱스: 타입별 최신순 정렬 (목록 조회 최적화)
nodeSchema.index({ type: 1, createdAt: -1 });

const Node = mongoose.model('Node', nodeSchema);

export default Node;
export { NODE_TYPES };
