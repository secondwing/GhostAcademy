// @TEST:IMAGE-001:VALIDATOR | SPEC: SPEC-IMAGE-001.md

const { validateImageFile, sanitizeFilename } = require('../../src/utils/imageValidator');

describe('@TEST:IMAGE-001:VALIDATOR - Image Validator', () => {
  describe('validateImageFile', () => {
    test('[AC-1] should accept valid JPEG file under 5MB', () => {
      const validJpegBuffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]);
      const result = validateImageFile(validJpegBuffer, 'image/jpeg', 1024000);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('[AC-2] should accept valid PNG file under 5MB', () => {
      const validPngBuffer = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, ...new Array(100).fill(0)]);
      const result = validateImageFile(validPngBuffer, 'image/png', 2048000);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('[AC-3] should accept valid WebP file under 5MB', () => {
      const validWebpBuffer = Buffer.from([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, ...new Array(100).fill(0)]);
      const result = validateImageFile(validWebpBuffer, 'image/webp', 3072000);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('[AC-4] should reject file over 5MB', () => {
      const validJpegBuffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]);
      const result = validateImageFile(validJpegBuffer, 'image/jpeg', 6 * 1024 * 1024);

      expect(result.isValid).toBe(false);
      expect(result.error.code).toBe('FILE_TOO_LARGE');
      expect(result.error.message).toContain('5MB');
    });

    test('[AC-5] should reject invalid MIME type', () => {
      const buffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]);
      const result = validateImageFile(buffer, 'image/gif', 1024000);

      expect(result.isValid).toBe(false);
      expect(result.error.code).toBe('INVALID_MIME_TYPE');
      expect(result.error.message).toContain('허용된 형식');
    });

    test('[AC-6] should detect MIME type mismatch with magic number (JPEG claimed as PNG)', () => {
      // JPEG magic number but claimed as PNG
      const jpegBuffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...new Array(100).fill(0)]);
      const result = validateImageFile(jpegBuffer, 'image/png', 1024000);

      expect(result.isValid).toBe(false);
      expect(result.error.code).toBe('MIME_MISMATCH');
      expect(result.error.message).toContain('일치하지 않습니다');
    });

    test('[AC-7] should detect MIME type mismatch with magic number (PNG claimed as JPEG)', () => {
      const pngBuffer = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, ...new Array(100).fill(0)]);
      const result = validateImageFile(pngBuffer, 'image/jpeg', 1024000);

      expect(result.isValid).toBe(false);
      expect(result.error.code).toBe('MIME_MISMATCH');
    });

    test('[AC-8] should reject file with no magic number', () => {
      const invalidBuffer = Buffer.from([0x00, 0x00, 0x00, 0x00, ...new Array(100).fill(0)]);
      const result = validateImageFile(invalidBuffer, 'image/jpeg', 1024000);

      expect(result.isValid).toBe(false);
      expect(result.error.code).toBe('INVALID_FILE');
    });

    test('[AC-9] should handle empty buffer', () => {
      const emptyBuffer = Buffer.from([]);
      const result = validateImageFile(emptyBuffer, 'image/jpeg', 0);

      expect(result.isValid).toBe(false);
      expect(result.error.code).toBe('INVALID_FILE');
    });
  });

  describe('sanitizeFilename', () => {
    test('[AC-10] should allow safe alphanumeric filenames', () => {
      const result = sanitizeFilename('test-image_123.jpg');
      expect(result).toBe('test-image_123.jpg');
    });

    test('[AC-11] should remove dangerous characters from filename', () => {
      const result = sanitizeFilename('../../../etc/passwd.jpg');
      expect(result).not.toContain('..');
      expect(result).not.toContain('/');
    });

    test('[AC-12] should remove path traversal attempts', () => {
      const result = sanitizeFilename('..\\..\\windows\\system32\\config.jpg');
      expect(result).not.toContain('..');
      expect(result).not.toContain('\\');
    });

    test('[AC-13] should handle special characters', () => {
      const result = sanitizeFilename('test!@#$%^&*()image.jpg');
      expect(result).toMatch(/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/);
    });

    test('[AC-14] should preserve file extension', () => {
      const result = sanitizeFilename('my-image.jpg');
      expect(result).toContain('.jpg');
    });
  });
});
