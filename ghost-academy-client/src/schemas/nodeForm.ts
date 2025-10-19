// @CODE:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md | TEST: nodeForm.test.ts
import { z } from 'zod';

/**
 * 노드 폼 검증 스키마
 *
 * SPEC 요구사항:
 * - 노드명: 1~100자 필수
 * - 설명: 0~500자 선택적
 */
export const nodeFormSchema = z.object({
  name: z
    .string()
    .min(1, '노드명은 필수입니다')
    .max(100, '노드명은 100자 이하여야 합니다'),
  description: z
    .string()
    .max(500, '설명은 500자 이하여야 합니다')
    .optional(),
});

/**
 * 노드 폼 데이터 타입
 * Zod 스키마로부터 자동 추론
 */
export type NodeFormData = z.infer<typeof nodeFormSchema>;
