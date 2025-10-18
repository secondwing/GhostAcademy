// @TEST:NODE-001 | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// RED Phase: Node 모델 스키마 테스트 (실패 예상)

import mongoose from 'mongoose';
import Node from '../../src/models/Node.js';

describe('@TEST:NODE-001 - Node Model', () => {
  beforeAll(async () => {
    // 인메모리 MongoDB 연결 (테스트용)
    await mongoose.connect('mongodb://localhost:27017/ghostacademy_test', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await Node.deleteMany({});
  });

  describe('필수 필드 검증', () => {
    test('title 필드 없이 노드를 생성하면 ValidationError가 발생한다', async () => {
      const invalidNode = new Node({
        content: 'Test content',
        type: 'concept',
      });

      let error;
      try {
        await invalidNode.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(error.errors.title).toBeDefined();
    });

    test('content 필드 없이 노드를 생성하면 빈 문자열이 기본값으로 설정된다', async () => {
      const node = new Node({
        title: 'Test Node',
        type: 'concept',
      });

      await node.save();
      expect(node.content).toBe('');
    });

    test('type 필드 없이 노드를 생성하면 기본값 "concept"이 설정된다', async () => {
      const node = new Node({
        title: 'Test Node',
      });

      await node.save();
      expect(node.type).toBe('concept');
    });
  });

  describe('필드 제약사항', () => {
    test('title이 200자를 초과하면 ValidationError가 발생한다', async () => {
      const longTitle = 'a'.repeat(201);
      const node = new Node({
        title: longTitle,
        content: 'Test content',
      });

      let error;
      try {
        await node.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(error.errors.title).toBeDefined();
    });

    test('type이 유효하지 않은 값이면 ValidationError가 발생한다', async () => {
      const node = new Node({
        title: 'Test Node',
        type: 'invalid-type',
      });

      let error;
      try {
        await node.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeInstanceOf(mongoose.Error.ValidationError);
      expect(error.errors.type).toBeDefined();
    });
  });

  describe('타임스탬프 자동 생성', () => {
    test('노드 생성 시 createdAt과 updatedAt이 자동으로 설정된다', async () => {
      const node = new Node({
        title: 'Test Node',
        content: 'Test content',
      });

      await node.save();
      expect(node.createdAt).toBeDefined();
      expect(node.updatedAt).toBeDefined();
      expect(node.createdAt).toBeInstanceOf(Date);
      expect(node.updatedAt).toBeInstanceOf(Date);
    });

    test('노드 수정 시 updatedAt이 갱신된다', async () => {
      const node = new Node({
        title: 'Test Node',
        content: 'Original content',
      });

      await node.save();
      const originalUpdatedAt = node.updatedAt;

      // 1초 대기 후 수정
      await new Promise((resolve) => setTimeout(resolve, 1000));
      node.content = 'Updated content';
      await node.save();

      expect(node.updatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime()
      );
    });
  });

  describe('tags 배열', () => {
    test('tags 필드는 배열로 저장된다', async () => {
      const node = new Node({
        title: 'Test Node',
        tags: ['javascript', 'react', 'tutorial'],
      });

      await node.save();
      expect(Array.isArray(node.tags)).toBe(true);
      expect(node.tags.length).toBe(3);
    });

    test('tags가 없으면 빈 배열이 기본값으로 설정된다', async () => {
      const node = new Node({
        title: 'Test Node',
      });

      await node.save();
      expect(Array.isArray(node.tags)).toBe(true);
      expect(node.tags.length).toBe(0);
    });
  });
});
