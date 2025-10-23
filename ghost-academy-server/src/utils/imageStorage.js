// @CODE:IMAGE-001:STORAGE | SPEC: SPEC-IMAGE-001.md | TEST: tests/utils/imageStorage.test.js

/**
 * 이미지 저장소 추상화 레이어
 *
 * 기능:
 * - 저장소 인터페이스 정의 (ImageStorage)
 * - 로컬 파일 시스템 구현 (LocalFileStorage)
 * - S3 마이그레이션 준비 (인터페이스 기반 설계)
 */

import fs from 'fs/promises';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * ImageStorage 인터페이스 (추상 클래스)
 *
 * 구현체는 다음 메서드를 제공해야 함:
 * - save(fileBuffer, metadata): Promise<string>
 * - get(filename): Promise<Buffer>
 * - delete(filename): Promise<void>
 * - listFiles(): Promise<string[]>
 */
class ImageStorage {
  async save(fileBuffer, metadata) {
    throw new Error('save() must be implemented');
  }

  async get(filename) {
    throw new Error('get() must be implemented');
  }

  async delete(filename) {
    throw new Error('delete() must be implemented');
  }

  async listFiles() {
    throw new Error('listFiles() must be implemented');
  }
}

/**
 * LocalFileStorage - 로컬 파일 시스템 기반 이미지 저장소
 *
 * Phase 1 구현: uploads/images/ 디렉토리에 파일 저장
 * Phase 2 준비: S3Storage로 교체 가능한 인터페이스 제공
 */
class LocalFileStorage extends ImageStorage {
  /**
   * @param {string} uploadDir - 업로드 디렉토리 경로 (기본: uploads/images/)
   */
  constructor(uploadDir = null) {
    super();
    this.uploadDir = uploadDir || path.join(__dirname, '../../uploads/images');
  }

  /**
   * 이미지 저장
   *
   * @param {Buffer} fileBuffer - 이미지 파일 버퍼
   * @param {Object} metadata - 메타데이터 { filename, mimeType }
   * @returns {Promise<string>} - 저장된 파일의 상대 경로
   */
  async save(fileBuffer, metadata) {
    if (!fileBuffer || !(fileBuffer instanceof Buffer)) {
      throw new Error('Valid file buffer is required');
    }

    if (!metadata || !metadata.filename) {
      throw new Error('Metadata with filename is required');
    }

    // 디렉토리 탐색 공격 방지
    const sanitizedFilename = this._sanitizePath(metadata.filename);
    const filePath = path.join(this.uploadDir, sanitizedFilename);

    try {
      // 업로드 디렉토리가 없으면 생성
      await fs.mkdir(this.uploadDir, { recursive: true });

      // 파일 저장
      await fs.writeFile(filePath, fileBuffer);

      // 상대 경로 반환
      return path.relative(path.join(__dirname, '../..'), filePath);
    } catch (error) {
      throw new Error(`Failed to save image: ${error.message}`);
    }
  }

  /**
   * 이미지 조회
   *
   * @param {string} filename - 파일명 (UUID 기반)
   * @returns {Promise<Buffer>} - 이미지 파일 버퍼
   */
  async get(filename) {
    // 디렉토리 탐색 공격 방지
    const sanitizedFilename = this._sanitizePath(filename);
    const filePath = path.join(this.uploadDir, sanitizedFilename);

    try {
      const buffer = await fs.readFile(filePath);
      return buffer;
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error('파일을 찾을 수 없습니다');
      }
      throw new Error(`Failed to retrieve image: ${error.message}`);
    }
  }

  /**
   * 이미지 삭제
   *
   * @param {string} filename - 파일명 (UUID 기반)
   * @returns {Promise<void>}
   */
  async delete(filename) {
    // 디렉토리 탐색 공격 방지
    const sanitizedFilename = this._sanitizePath(filename);
    const filePath = path.join(this.uploadDir, sanitizedFilename);

    try {
      await fs.unlink(filePath);
    } catch (error) {
      // 파일이 없어도 에러 발생하지 않음 (idempotent)
      if (error.code !== 'ENOENT') {
        throw new Error(`Failed to delete image: ${error.message}`);
      }
    }
  }

  /**
   * 저장된 모든 파일 목록 조회
   *
   * @returns {Promise<string[]>} - 파일명 배열
   */
  async listFiles() {
    try {
      const files = await fs.readdir(this.uploadDir);
      return files;
    } catch (error) {
      if (error.code === 'ENOENT') {
        return []; // 디렉토리가 없으면 빈 배열 반환
      }
      throw new Error(`Failed to list files: ${error.message}`);
    }
  }

  /**
   * 경로 Sanitization (보안)
   * - 디렉토리 탐색 공격 방지 (.., /, \ 제거)
   * - 파일명만 추출 (경로 정보 제거)
   *
   * @param {string} filename - 원본 파일명
   * @returns {string} - Sanitized 파일명
   * @private
   */
  _sanitizePath(filename) {
    if (!filename) {
      throw new Error('Filename is required');
    }

    // .. 제거 (디렉토리 탐색 방지) - basename 전에 체크
    if (filename.includes('..')) {
      throw new Error('Invalid filename: path traversal detected');
    }

    // 경로 구분자 제거 및 basename만 추출
    const basename = path.basename(filename);

    return basename;
  }
}

export {
  ImageStorage,
  LocalFileStorage
};
