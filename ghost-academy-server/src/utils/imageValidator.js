// @CODE:IMAGE-001:VALIDATOR | SPEC: SPEC-IMAGE-001.md | TEST: tests/utils/imageValidator.test.js

/**
 * 이미지 파일 검증 유틸리티
 *
 * 기능:
 * - MIME 타입 검증 (jpeg, png, webp, svg 허용)
 * - 파일 크기 검증 (5MB 제한)
 * - Magic Number 검증 (파일 시그니처 확인)
 * - 파일명 Sanitization (보안)
 */

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Magic Numbers for supported image formats
const MAGIC_NUMBERS = {
  'image/jpeg': [0xFF, 0xD8, 0xFF],
  'image/png': [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  'image/webp': [0x52, 0x49, 0x46, 0x46] // RIFF
};

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

/**
 * 이미지 파일 검증
 * @param {Buffer} fileBuffer - 파일 버퍼
 * @param {string} mimeType - 클라이언트가 제공한 MIME 타입
 * @param {number} size - 파일 크기 (bytes)
 * @returns {Object} { isValid: boolean, error?: { code: string, message: string } }
 */
function validateImageFile(fileBuffer, mimeType, size) {
  // 1. 파일 버퍼 유효성 검사
  if (!fileBuffer || fileBuffer.length === 0) {
    return {
      isValid: false,
      error: {
        code: 'INVALID_FILE',
        message: '유효하지 않은 파일입니다.'
      }
    };
  }

  // 2. 파일 크기 검증
  if (size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: {
        code: 'FILE_TOO_LARGE',
        message: `파일 크기가 5MB를 초과합니다. (현재: ${(size / 1024 / 1024).toFixed(2)}MB)`
      }
    };
  }

  // 3. MIME 타입 허용 여부 확인
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    return {
      isValid: false,
      error: {
        code: 'INVALID_MIME_TYPE',
        message: `허용된 형식이 아닙니다. (허용: jpeg, png, webp, svg)`
      }
    };
  }

  // 4. Magic Number 검증 (MIME 타입 위조 방지)
  const detectedMimeType = detectMimeTypeByMagicNumber(fileBuffer);

  if (!detectedMimeType) {
    return {
      isValid: false,
      error: {
        code: 'INVALID_FILE',
        message: '유효한 이미지 파일이 아닙니다.'
      }
    };
  }

  if (detectedMimeType !== mimeType) {
    return {
      isValid: false,
      error: {
        code: 'MIME_MISMATCH',
        message: `파일 형식이 선언된 MIME 타입과 일치하지 않습니다. (선언: ${mimeType}, 실제: ${detectedMimeType})`
      }
    };
  }

  // 모든 검증 통과
  return {
    isValid: true
  };
}

/**
 * Magic Number로 실제 MIME 타입 감지
 * @param {Buffer} fileBuffer - 파일 버퍼
 * @returns {string|null} - 감지된 MIME 타입 또는 null
 */
function detectMimeTypeByMagicNumber(fileBuffer) {
  if (!fileBuffer || fileBuffer.length < 12) {
    return null;
  }

  // JPEG 검증 (FF D8 FF)
  if (fileBuffer[0] === 0xFF && fileBuffer[1] === 0xD8 && fileBuffer[2] === 0xFF) {
    return 'image/jpeg';
  }

  // PNG 검증 (89 50 4E 47 0D 0A 1A 0A)
  if (fileBuffer[0] === 0x89 &&
      fileBuffer[1] === 0x50 &&
      fileBuffer[2] === 0x4E &&
      fileBuffer[3] === 0x47 &&
      fileBuffer[4] === 0x0D &&
      fileBuffer[5] === 0x0A &&
      fileBuffer[6] === 0x1A &&
      fileBuffer[7] === 0x0A) {
    return 'image/png';
  }

  // WebP 검증 (RIFF ... WEBP)
  if (fileBuffer[0] === 0x52 &&
      fileBuffer[1] === 0x49 &&
      fileBuffer[2] === 0x46 &&
      fileBuffer[3] === 0x46 &&
      fileBuffer.length >= 12 &&
      fileBuffer[8] === 0x57 &&
      fileBuffer[9] === 0x45 &&
      fileBuffer[10] === 0x42 &&
      fileBuffer[11] === 0x50) {
    return 'image/webp';
  }

  // SVG 검증 (XML 기반 텍스트)
  // SVG는 <?xml, <svg, <!DOCTYPE 등으로 시작할 수 있음
  const textContent = fileBuffer.toString('utf8', 0, Math.min(200, fileBuffer.length)).trim();
  if (textContent.startsWith('<?xml') ||
      textContent.startsWith('<svg') ||
      textContent.includes('<svg')) {
    return 'image/svg+xml';
  }

  return null;
}

/**
 * 파일명 Sanitization (보안)
 * - 위험한 문자 제거
 * - 경로 탐색 공격 방지
 * - 안전한 문자만 허용: 영문, 숫자, 하이픈, 언더스코어, 점(확장자)
 *
 * @param {string} filename - 원본 파일명
 * @returns {string} - Sanitized 파일명
 */
function sanitizeFilename(filename) {
  if (!filename) {
    return 'unknown';
  }

  // 1. 경로 구분자 제거 (.. / \)
  let sanitized = filename.replace(/\.\./g, '');
  sanitized = sanitized.replace(/[/\\]/g, '');

  // 2. 안전하지 않은 문자 제거 (영문, 숫자, -, _, . 만 허용)
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '');

  // 3. 연속된 점 제거 (... -> .)
  sanitized = sanitized.replace(/\.{2,}/g, '.');

  // 4. 빈 문자열이면 기본값 반환
  if (!sanitized || sanitized === '.') {
    return 'unknown';
  }

  return sanitized;
}

export {
  validateImageFile,
  sanitizeFilename,
  MAX_FILE_SIZE,
  ALLOWED_MIME_TYPES
};
