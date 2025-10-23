// @TEST:IMAGE-001:STORAGE | SPEC: SPEC-IMAGE-001.md

const path = require('path');
const fs = require('fs').promises;
const { LocalFileStorage } = require('../../src/utils/imageStorage');

describe('@TEST:IMAGE-001:STORAGE - Image Storage', () => {
  let storage;
  const testUploadDir = path.join(__dirname, '../../uploads/test-images');

  beforeAll(async () => {
    // Create test upload directory
    await fs.mkdir(testUploadDir, { recursive: true });
    storage = new LocalFileStorage(testUploadDir);
  });

  afterEach(async () => {
    // Clean up test files
    try {
      const files = await fs.readdir(testUploadDir);
      for (const file of files) {
        await fs.unlink(path.join(testUploadDir, file));
      }
    } catch (error) {
      // Ignore errors during cleanup
    }
  });

  afterAll(async () => {
    // Remove test upload directory
    try {
      await fs.rmdir(testUploadDir);
    } catch (error) {
      // Ignore errors
    }
  });

  describe('save', () => {
    test('[AC-1] should save image and return file path', async () => {
      const testBuffer = Buffer.from('fake-image-data');
      const metadata = {
        filename: 'test-image.jpg',
        mimeType: 'image/jpeg'
      };

      const savedPath = await storage.save(testBuffer, metadata);

      expect(savedPath).toBeTruthy();
      expect(savedPath).toContain('test-image.jpg');

      // Verify file exists
      const fileExists = await fs.access(path.join(testUploadDir, metadata.filename))
        .then(() => true)
        .catch(() => false);

      expect(fileExists).toBe(true);
    });

    test('[AC-2] should save image with correct content', async () => {
      const testBuffer = Buffer.from('test-image-content-123');
      const metadata = {
        filename: 'content-test.jpg',
        mimeType: 'image/jpeg'
      };

      await storage.save(testBuffer, metadata);

      // Read saved file and verify content
      const savedContent = await fs.readFile(path.join(testUploadDir, metadata.filename));
      expect(savedContent.toString()).toBe('test-image-content-123');
    });

    test('[AC-3] should throw error if filename is missing', async () => {
      const testBuffer = Buffer.from('fake-image-data');
      const metadata = {
        mimeType: 'image/jpeg'
      };

      await expect(storage.save(testBuffer, metadata)).rejects.toThrow();
    });

    test('[AC-4] should reject null or empty buffer', async () => {
      const metadata = {
        filename: 'test.jpg',
        mimeType: 'image/jpeg'
      };

      // Test with null buffer
      await expect(storage.save(null, metadata)).rejects.toThrow();
    });
  });

  describe('get', () => {
    test('[AC-5] should retrieve image by filename', async () => {
      // First, save an image
      const testBuffer = Buffer.from('retrieve-test-image-data');
      const metadata = {
        filename: 'retrieve-test.jpg',
        mimeType: 'image/jpeg'
      };

      await storage.save(testBuffer, metadata);

      // Then, retrieve it
      const retrievedBuffer = await storage.get(metadata.filename);

      expect(retrievedBuffer).toBeInstanceOf(Buffer);
      expect(retrievedBuffer.toString()).toBe('retrieve-test-image-data');
    });

    test('[AC-6] should throw error if file not found', async () => {
      await expect(storage.get('nonexistent-file.jpg')).rejects.toThrow('파일을 찾을 수 없습니다');
    });

    test('[AC-7] should prevent path traversal attacks', async () => {
      await expect(storage.get('../../../etc/passwd')).rejects.toThrow();
    });
  });

  describe('delete', () => {
    test('[AC-8] should delete image by filename', async () => {
      // First, save an image
      const testBuffer = Buffer.from('delete-test-image-data');
      const metadata = {
        filename: 'delete-test.jpg',
        mimeType: 'image/jpeg'
      };

      await storage.save(testBuffer, metadata);

      // Verify it exists
      let fileExists = await fs.access(path.join(testUploadDir, metadata.filename))
        .then(() => true)
        .catch(() => false);
      expect(fileExists).toBe(true);

      // Delete it
      await storage.delete(metadata.filename);

      // Verify it no longer exists
      fileExists = await fs.access(path.join(testUploadDir, metadata.filename))
        .then(() => true)
        .catch(() => false);
      expect(fileExists).toBe(false);
    });

    test('[AC-9] should not throw error if file does not exist (idempotent)', async () => {
      await expect(storage.delete('nonexistent-file.jpg')).resolves.not.toThrow();
    });

    test('[AC-10] should prevent path traversal in delete', async () => {
      await expect(storage.delete('../../../important-file.txt')).rejects.toThrow();
    });
  });

  describe('listFiles', () => {
    test('[AC-11] should list all files in storage', async () => {
      // Save multiple files
      await storage.save(Buffer.from('file1'), { filename: 'file1.jpg', mimeType: 'image/jpeg' });
      await storage.save(Buffer.from('file2'), { filename: 'file2.jpg', mimeType: 'image/jpeg' });
      await storage.save(Buffer.from('file3'), { filename: 'file3.jpg', mimeType: 'image/jpeg' });

      const files = await storage.listFiles();

      expect(files).toHaveLength(3);
      expect(files).toContain('file1.jpg');
      expect(files).toContain('file2.jpg');
      expect(files).toContain('file3.jpg');
    });

    test('[AC-12] should return empty array if no files exist', async () => {
      const files = await storage.listFiles();
      expect(files).toEqual([]);
    });
  });
});
