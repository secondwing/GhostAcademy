// @TEST:GRAPH-001 | SPEC: .moai/specs/SPEC-GRAPH-001/spec.md
// RED Phase: Graph API 엔드포인트 테스트

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/server.js';
import Node from '../../src/models/Node.js';

describe('@TEST:GRAPH-001 - GET /api/nodes/graph', () => {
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

  describe('빈 그래프 처리', () => {
    test('노드가 없을 때 빈 그래프를 반환한다', async () => {
      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.data.nodes).toEqual([]);
      expect(res.body.data.edges).toEqual([]);
    });
  });

  describe('노드와 엣지 변환', () => {
    test('선행 조건이 없는 단일 노드를 반환한다', async () => {
      const node = await Node.create({
        title: 'JavaScript Basics',
        type: 'concept',
        prerequisite: [],
      });

      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(200);
      expect(res.body.data.nodes).toHaveLength(1);
      expect(res.body.data.nodes[0]).toMatchObject({
        _id: node._id.toString(),
        title: 'JavaScript Basics',
        type: 'concept',
      });
      expect(res.body.data.edges).toEqual([]);
    });

    test('선행 조건이 있는 노드들을 엣지로 변환한다 (A → B → C)', async () => {
      // Given: 3개 노드 생성 (C ← B ← A)
      const nodeC = await Node.create({
        title: 'C: Advanced Topics',
        type: 'concept',
        prerequisite: [],
      });

      const nodeB = await Node.create({
        title: 'B: Intermediate',
        type: 'concept',
        prerequisite: [nodeC._id.toString()],
      });

      const nodeA = await Node.create({
        title: 'A: Introduction',
        type: 'concept',
        prerequisite: [nodeB._id.toString()],
      });

      // When: Graph API 호출
      const res = await request(app).get('/api/nodes/graph');

      // Then: 3개 노드, 2개 엣지 반환
      expect(res.status).toBe(200);
      expect(res.body.data.nodes).toHaveLength(3);
      expect(res.body.data.edges).toHaveLength(2);

      // Edge 검증: prerequisite → node 방향
      const edgeBC = res.body.data.edges.find(
        (e) => e.source === nodeC._id.toString()
      );
      expect(edgeBC).toMatchObject({
        source: nodeC._id.toString(),
        target: nodeB._id.toString(),
      });

      const edgeAB = res.body.data.edges.find(
        (e) => e.source === nodeB._id.toString()
      );
      expect(edgeAB).toMatchObject({
        source: nodeB._id.toString(),
        target: nodeA._id.toString(),
      });
    });

    test('여러 선행 조건을 가진 노드를 처리한다 (B, C → A)', async () => {
      const nodeB = await Node.create({
        title: 'B: Prerequisite 1',
        type: 'concept',
        prerequisite: [],
      });

      const nodeC = await Node.create({
        title: 'C: Prerequisite 2',
        type: 'concept',
        prerequisite: [],
      });

      const nodeA = await Node.create({
        title: 'A: Main Topic',
        type: 'concept',
        prerequisite: [nodeB._id.toString(), nodeC._id.toString()],
      });

      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(200);
      expect(res.body.data.nodes).toHaveLength(3);
      expect(res.body.data.edges).toHaveLength(2);

      // B → A 엣지 확인
      const edgeBA = res.body.data.edges.find(
        (e) =>
          e.source === nodeB._id.toString() &&
          e.target === nodeA._id.toString()
      );
      expect(edgeBA).toBeDefined();

      // C → A 엣지 확인
      const edgeCA = res.body.data.edges.find(
        (e) =>
          e.source === nodeC._id.toString() &&
          e.target === nodeA._id.toString()
      );
      expect(edgeCA).toBeDefined();
    });

    test('복잡한 그래프 구조를 처리한다 (다이아몬드 의존성)', async () => {
      // D
      // ├─ B ← A
      // └─ C ← A
      const nodeD = await Node.create({
        title: 'D: Foundation',
        type: 'concept',
        prerequisite: [],
      });

      const nodeB = await Node.create({
        title: 'B: Path 1',
        type: 'concept',
        prerequisite: [nodeD._id.toString()],
      });

      const nodeC = await Node.create({
        title: 'C: Path 2',
        type: 'concept',
        prerequisite: [nodeD._id.toString()],
      });

      const nodeA = await Node.create({
        title: 'A: Convergence',
        type: 'concept',
        prerequisite: [nodeB._id.toString(), nodeC._id.toString()],
      });

      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(200);
      expect(res.body.data.nodes).toHaveLength(4);
      expect(res.body.data.edges).toHaveLength(4);
    });
  });

  describe('응답 형식', () => {
    test('노드 객체에 필수 필드만 포함한다', async () => {
      const node = await Node.create({
        title: 'Test Node',
        content: 'This is test content',
        type: 'practice',
        tags: ['test', 'demo'],
        prerequisite: [],
      });

      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(200);
      const returnedNode = res.body.data.nodes[0];

      // 필수 필드 확인
      expect(returnedNode._id).toBe(node._id.toString());
      expect(returnedNode.title).toBe('Test Node');
      expect(returnedNode.type).toBe('practice');
      expect(returnedNode.prerequisite).toEqual([]);

      // content, tags는 포함되지 않음 (그래프 시각화에 불필요)
      expect(returnedNode.content).toBeUndefined();
      expect(returnedNode.tags).toBeUndefined();
    });

    test('엣지 객체는 source와 target 필드를 가진다', async () => {
      const nodeA = await Node.create({
        title: 'A',
        type: 'concept',
        prerequisite: [],
      });

      const nodeB = await Node.create({
        title: 'B',
        type: 'concept',
        prerequisite: [nodeA._id.toString()],
      });

      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(200);
      const edge = res.body.data.edges[0];

      expect(edge).toHaveProperty('source');
      expect(edge).toHaveProperty('target');
      expect(edge.source).toBe(nodeA._id.toString());
      expect(edge.target).toBe(nodeB._id.toString());
    });
  });

  describe('에러 처리', () => {
    test('데이터베이스 오류 시 500 에러를 반환한다', async () => {
      // Mongoose 연결 강제 종료
      await mongoose.connection.close();

      const res = await request(app).get('/api/nodes/graph');

      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Failed to fetch graph data');

      // 테스트 종료 후 재연결
      await mongoose.connect('mongodb://localhost:27017/ghostacademy_test', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    });
  });
});
