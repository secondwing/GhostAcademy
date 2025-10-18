// @CODE:NODE-001:INFRA | SPEC: .moai/specs/SPEC-NODE-001/spec.md
// Database 연결 설정

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDatabase = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || 'mongodb://localhost:27017/ghostacademy_dev';

    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // eslint-disable-next-line no-console
    console.log(`✅ MongoDB 연결 성공: ${mongoURI}`);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ MongoDB 연결 실패:', error.message);
    process.exit(1);
  }
};

export default connectDatabase;
