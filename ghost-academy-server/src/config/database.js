// @CODE:NODE-001:INFRA | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// Database 연결 설정

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDatabase = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || 'mongodb://localhost:27017/ghostacademy_dev';

    await mongoose.connect(mongoURI);

    // eslint-disable-next-line no-console
    console.log(`✅ MongoDB 연결 성공: ${mongoURI}`);

    // 개발 환경에서만 인덱스 동기화
    if (process.env.NODE_ENV !== 'production') {
      try {
        // eslint-disable-next-line no-console
        console.log('🔄 인덱스 동기화 중...');
        await mongoose.connection.db.collection('nodes').dropIndexes();
        // eslint-disable-next-line no-console
        console.log('✅ 기존 인덱스 삭제 완료');
      } catch (err) {
        // 인덱스가 없거나 컬렉션이 없으면 무시
        // eslint-disable-next-line no-console
        console.log('ℹ️ 인덱스 삭제 스킵 (컬렉션 또는 인덱스 없음)');
      }
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ MongoDB 연결 실패:', error.message);
    process.exit(1);
  }
};

export default connectDatabase;
