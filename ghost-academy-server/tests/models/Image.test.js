// @TEST:IMAGE-001:MODEL | SPEC: SPEC-IMAGE-001.md

const mongoose = require('mongoose');
const Image = require('../../src/models/Image');

describe('@TEST:IMAGE-001:MODEL - Image Model', () => {
  beforeAll(async () => {
    // Connect to test database
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/ghost-academy-test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri);
    }
  });

  afterEach(async () => {
    // Clean up test data
    await Image.deleteMany({});
  });

  afterAll(async () => {
    // Close database connection
    await mongoose.connection.close();
  });

  describe('Schema Validation', () => {
    test('[AC-1] should create image with all required fields', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        nodeId: 'node-123',
        filename: '550e8400-e29b-41d4-a716-446655440000.jpg',
        originalName: 'my-photo.jpg',
        mimeType: 'image/jpeg',
        size: 1024000,
        url: '/api/images/550e8400-e29b-41d4-a716-446655440000.jpg'
      };

      const image = await Image.create(imageData);

      expect(image.id).toBe(imageData.id);
      expect(image.nodeId).toBe(imageData.nodeId);
      expect(image.filename).toBe(imageData.filename);
      expect(image.originalName).toBe(imageData.originalName);
      expect(image.mimeType).toBe(imageData.mimeType);
      expect(image.size).toBe(imageData.size);
      expect(image.url).toBe(imageData.url);
    });

    test('[AC-2] should auto-generate timestamps', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test.jpg'
      };

      const image = await Image.create(imageData);

      expect(image.createdAt).toBeInstanceOf(Date);
      expect(image.updatedAt).toBeInstanceOf(Date);
    });

    test('[AC-3] should allow null nodeId', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        nodeId: null, // Explicitly set to null
        filename: 'test-no-node.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test.jpg'
      };

      const image = await Image.create(imageData);

      expect(image.nodeId).toBeNull();
    });

    test('[AC-4] should allow undefined nodeId (optional field)', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440003',
        // nodeId is not provided
        filename: 'test-no-node.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test.jpg'
      };

      const image = await Image.create(imageData);

      expect(image.nodeId).toBeNull();
    });

    test('[AC-5] should reject missing required field: id', async () => {
      const imageData = {
        // id is missing
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test.jpg'
      };

      await expect(Image.create(imageData)).rejects.toThrow();
    });

    test('[AC-6] should reject missing required field: filename', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440004',
        // filename is missing
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test.jpg'
      };

      await expect(Image.create(imageData)).rejects.toThrow();
    });

    test('[AC-7] should reject missing required field: mimeType', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440005',
        filename: 'test.jpg',
        originalName: 'test.jpg',
        // mimeType is missing
        size: 1024,
        url: '/api/images/test.jpg'
      };

      await expect(Image.create(imageData)).rejects.toThrow();
    });

    test('[AC-8] should reject missing required field: size', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440006',
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        // size is missing
        url: '/api/images/test.jpg'
      };

      await expect(Image.create(imageData)).rejects.toThrow();
    });

    test('[AC-9] should reject missing required field: url', async () => {
      const imageData = {
        id: '550e8400-e29b-41d4-a716-446655440007',
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024
        // url is missing
      };

      await expect(Image.create(imageData)).rejects.toThrow();
    });

    test('[AC-10] should enforce unique id constraint', async () => {
      const imageData1 = {
        id: 'duplicate-id',
        filename: 'test1.jpg',
        originalName: 'test1.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test1.jpg'
      };

      const imageData2 = {
        id: 'duplicate-id', // Same ID
        filename: 'test2.jpg',
        originalName: 'test2.jpg',
        mimeType: 'image/jpeg',
        size: 2048,
        url: '/api/images/test2.jpg'
      };

      await Image.create(imageData1);
      await expect(Image.create(imageData2)).rejects.toThrow();
    });
  });

  describe('Query Operations', () => {
    test('[AC-11] should find image by id', async () => {
      const imageData = {
        id: 'find-by-id-test',
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test.jpg'
      };

      await Image.create(imageData);

      const found = await Image.findOne({ id: 'find-by-id-test' });

      expect(found).toBeTruthy();
      expect(found.id).toBe('find-by-id-test');
    });

    test('[AC-12] should find images by nodeId', async () => {
      await Image.create({
        id: 'img-1',
        nodeId: 'node-abc',
        filename: 'test1.jpg',
        originalName: 'test1.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/test1.jpg'
      });

      await Image.create({
        id: 'img-2',
        nodeId: 'node-abc',
        filename: 'test2.jpg',
        originalName: 'test2.jpg',
        mimeType: 'image/jpeg',
        size: 2048,
        url: '/api/images/test2.jpg'
      });

      const images = await Image.find({ nodeId: 'node-abc' });

      expect(images).toHaveLength(2);
    });
  });
});
