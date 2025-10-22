// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: nodeForm.test.ts
import { z } from 'zod';

/**
 * 노드 타입 (백엔드 NODE_TYPES와 동기화)
 */
export const NODE_TYPES = ['concept', 'practice', 'quiz', 'project'] as const;

/**
 * 노드 폼 검증 스키마
 *
 * SPEC 요구사항:
 * - 제목 (title): 1~100자 필수
 * - 내용 (content): 0~10000자 선택적
 * - 타입 (type): 필수 (concept | practice | quiz | project, 기본값: 'concept')
 */
export const nodeFormSchema = z.object({
  title: z
    .string()
    .min(1, '제목은 필수입니다')
    .max(100, '제목은 100자 이하여야 합니다'),
  content: z
    .string()
    .max(10000, '내용은 10000자 이하여야 합니다')
    .default(''),
  type: z
    .enum(NODE_TYPES, {
      errorMap: () => ({ message: '유효하지 않은 노드 타입입니다' }),
    })
    .default('concept'),
});

/**
 * 노드 폼 데이터 타입
 * Zod 스키마로부터 자동 추론
 */
export type NodeFormData = z.infer<typeof nodeFormSchema>;
