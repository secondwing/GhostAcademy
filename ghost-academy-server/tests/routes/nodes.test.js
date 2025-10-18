// @TEST:NODE-001 | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// RED Phase: Node CRUD API 통합 테스트

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/server.js';
import Node from '../../src/models/Node.js';

describe('@TEST:NODE-001 - Node CRUD API', () => {
  beforeAll(async () => {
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

  describe('POST /api/nodes - 노드 생성', () => {
    test('[AC-1] 유효한 데이터로 노드를 생성하면 201 상태코드와 생성된 노드를 반환한다', async () => {
      const newNode = {
        title: 'React Hooks 기초',
        content: 'useState와 useEffect 학습',
        type: 'concept',
        tags: ['react', 'hooks'],
      };

      const response = await request(app)
        .post('/api/nodes')
        .send(newNode)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.title).toBe(newNode.title);
      expect(response.body.data.content).toBe(newNode.content);
      expect(response.body.data.type).toBe(newNode.type);
      expect(response.body.data.tags).toEqual(newNode.tags);
      expect(response.body.data).toHaveProperty('createdAt');
      expect(response.body.data).toHaveProperty('updatedAt');
    });

    test('[AC-8] 빈 제목으로 노드를 생성하면 400 상태코드와 에러 메시지를 반환한다', async () => {
      const invalidNode = {
        title: '',
        content: 'Test content',
      };

      const response = await request(app)
        .post('/api/nodes')
        .send(invalidNode)
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
      expect(response.body.message).toContain('필수');
    });

    test('[AC-9] 제목이 200자를 초과하면 400 상태코드를 반환한다', async () => {
      const longTitle = 'a'.repeat(201);
      const invalidNode = {
        title: longTitle,
        content: 'Test content',
      };

      const response = await request(app)
        .post('/api/nodes')
        .send(invalidNode)
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
      expect(response.body.message).toContain('200자');
    });

    test('유효하지 않은 type을 전달하면 400 상태코드를 반환한다', async () => {
      const invalidNode = {
        title: 'Test Node',
        type: 'invalid-type',
      };

      const response = await request(app)
        .post('/api/nodes')
        .send(invalidNode)
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });
  });

  describe('GET /api/nodes/:id - 노드 조회', () => {
    test('[AC-2] 유효한 ID로 노드를 조회하면 200 상태코드와 노드 데이터를 반환한다', async () => {
      const node = new Node({
        title: 'Test Node',
        content: 'Test content',
      });
      await node.save();

      const response = await request(app)
        .get(`/api/nodes/${node._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(node._id.toString());
      expect(response.body.data.title).toBe(node.title);
    });

    test('존재하지 않는 ID로 조회하면 404 상태코드를 반환한다', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/nodes/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBe('NotFound');
    });

    test('유효하지 않은 ID 형식으로 조회하면 400 상태코드를 반환한다', async () => {
      const response = await request(app)
        .get('/api/nodes/invalid-id')
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });
  });

  describe('PUT /api/nodes/:id - 노드 수정', () => {
    test('[AC-6] 유효한 데이터로 노드를 수정하면 200 상태코드와 수정된 노드를 반환한다', async () => {
      const node = new Node({
        title: 'Original Title',
        content: 'Original content',
      });
      await node.save();

      const updates = {
        title: 'Updated Title',
        content: 'Updated content',
        tags: ['updated'],
      };

      const response = await request(app)
        .put(`/api/nodes/${node._id}`)
        .send(updates)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(updates.title);
      expect(response.body.data.content).toBe(updates.content);
      expect(response.body.data.tags).toEqual(updates.tags);
    });

    test('존재하지 않는 노드를 수정하면 404 상태코드를 반환한다', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .put(`/api/nodes/${fakeId}`)
        .send({ title: 'Updated' })
        .expect(404);

      expect(response.body.error).toBe('NotFound');
    });
  });

  describe('DELETE /api/nodes/:id - 노드 삭제', () => {
    test('[AC-7] 유효한 ID로 노드를 삭제하면 200 상태코드와 성공 메시지를 반환한다', async () => {
      const node = new Node({
        title: 'To be deleted',
        content: 'This will be deleted',
      });
      await node.save();

      const response = await request(app)
        .delete(`/api/nodes/${node._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('삭제');

      // 실제로 삭제되었는지 확인
      const deletedNode = await Node.findById(node._id);
      expect(deletedNode).toBeNull();
    });

    test('존재하지 않는 노드를 삭제하면 404 상태코드를 반환한다', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/nodes/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBe('NotFound');
    });
  });
});
