// @TEST:FORM-001 | SPEC: .moai/specs/SPEC-FORM-001/spec.md
import { describe, it, expect } from 'vitest';
import { nodeFormSchema, type NodeFormData } from './nodeForm';

describe('nodeFormSchema', () => {
  describe('유효한 입력값 검증', () => {
    it('노드명만 입력한 경우 검증 성공', () => {
      const validData = {
        name: '테스트 노드',
      };

      const result = nodeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('테스트 노드');
        expect(result.data.description).toBeUndefined();
      }
    });

    it('노드명과 설명을 모두 입력한 경우 검증 성공', () => {
      const validData = {
        name: '테스트 노드',
        description: '테스트 설명입니다.',
      };

      const result = nodeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('테스트 노드');
        expect(result.data.description).toBe('테스트 설명입니다.');
      }
    });

    it('100자 노드명 검증 성공', () => {
      const validData = {
        name: 'a'.repeat(100),
      };

      const result = nodeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('500자 설명 검증 성공', () => {
      const validData = {
        name: '테스트',
        description: 'a'.repeat(500),
      };

      const result = nodeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe('노드명 검증 실패', () => {
    it('노드명이 빈 문자열인 경우 검증 실패', () => {
      const invalidData = {
        name: '',
      };

      expect(() => nodeFormSchema.parse(invalidData)).toThrow();
      const result = nodeFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('노드명이 100자를 초과한 경우 검증 실패', () => {
      const invalidData = {
        name: 'a'.repeat(101),
      };

      expect(() => nodeFormSchema.parse(invalidData)).toThrow();
      const result = nodeFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('노드명이 없는 경우 검증 실패', () => {
      const invalidData = {};

      const result = nodeFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('설명 검증', () => {
    it('설명이 500자를 초과한 경우 검증 실패', () => {
      const invalidData = {
        name: '테스트',
        description: 'a'.repeat(501),
      };

      expect(() => nodeFormSchema.parse(invalidData)).toThrow();
      const result = nodeFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('설명이 빈 문자열인 경우 검증 성공 (선택적 필드)', () => {
      const validData = {
        name: '테스트',
        description: '',
      };

      const result = nodeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('설명이 undefined인 경우 검증 성공 (선택적 필드)', () => {
      const validData = {
        name: '테스트',
        description: undefined,
      };

      const result = nodeFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe('타입 추론', () => {
    it('NodeFormData 타입이 올바르게 추론됨', () => {
      // TypeScript 컴파일 타임 검증
      const data: NodeFormData = {
        name: '테스트',
        description: '설명',
      };

      expect(data.name).toBeDefined();
      expect(data.description).toBeDefined();
    });
  });
});
