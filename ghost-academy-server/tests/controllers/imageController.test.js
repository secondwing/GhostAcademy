// @TEST:IMAGE-001:CONTROLLER | SPEC: SPEC-IMAGE-001.md

const mongoose = require('mongoose');
const { uploadImage, getImage, deleteImage } = require('../../src/controllers/imageController');
const Image = require('../../src/models/Image');
const fs = require('fs').promises;
const path = require('path');

describe('@TEST:IMAGE-001:CONTROLLER - Image Controller', () => {
  let req, res;

  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/ghost-academy-test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri);
    }
    // Create test upload directory
    const testUploadDir = path.join(__dirname, '../../uploads/test');
    await fs.mkdir(testUploadDir, { recursive: true });
  });

  beforeEach(() => {
    req = {
      file: null,
      body: {},
      params: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      sendFile: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis()
    };
  });

  afterEach(async () => {
    await Image.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('uploadImage', () => {
    test('[AC-1] should upload image and return metadata', async () => {
      req.file = {
        buffer: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]),
        mimetype: 'image/jpeg',
        originalname: 'test.jpg',
        size: 1024
      };
      req.body = { nodeId: 'node-123' };

      await uploadImage(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalled();

      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(true);
      expect(response.data).toHaveProperty('imageId');
      expect(response.data).toHaveProperty('url');
      expect(response.data).toHaveProperty('markdown');
      expect(response.data.mimeType).toBe('image/jpeg');
    });

    test('[AC-2] should reject file over 5MB', async () => {
      req.file = {
        buffer: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]),
        mimetype: 'image/jpeg',
        originalname: 'large.jpg',
        size: 6 * 1024 * 1024 // 6MB
      };

      await uploadImage(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      const response = res.json.mock.calls[0][0];
      expect(response.success).toBe(false);
      expect(response.error.code).toBe('FILE_TOO_LARGE');
    });

    test('[AC-3] should reject invalid MIME type', async () => {
      req.file = {
        buffer: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]),
        mimetype: 'image/gif', // Not allowed
        originalname: 'test.gif',
        size: 1024
      };

      await uploadImage(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      const response = res.json.mock.calls[0][0];
      expect(response.error.code).toBe('INVALID_MIME_TYPE');
    });
  });

  describe('getImage', () => {
    test('[AC-4] should retrieve image by ID', async () => {
      // First upload an image to create both DB entry and file
      req.file = {
        buffer: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]),
        mimetype: 'image/jpeg',
        originalname: 'test.jpg',
        size: 1024
      };

      await uploadImage(req, res);

      const uploadResponse = res.json.mock.calls[0][0];
      const imageId = uploadResponse.data.imageId;

      // Reset mocks
      res.setHeader.mockClear();
      res.send = jest.fn();

      // Now test getImage
      req.params.imageId = imageId;

      await getImage(req, res);

      expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'image/jpeg');
      expect(res.send).toHaveBeenCalled();
    });
  });

  describe('deleteImage', () => {
    test('[AC-5] should delete image by ID', async () => {
      const testImage = await Image.create({
        id: 'delete-test-123',
        filename: 'delete-123.jpg',
        originalName: 'delete.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        url: '/api/images/delete-test-123'
      });

      req.params.imageId = 'delete-test-123';

      await deleteImage(req, res);

      expect(res.status).toHaveBeenCalledWith(200);

      const deleted = await Image.findOne({ id: 'delete-test-123' });
      expect(deleted).toBeNull();
    });
  });
});
