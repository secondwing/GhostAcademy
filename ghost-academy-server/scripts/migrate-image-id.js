// IMAGE-001: Image 문서의 id 필드를 imageId로 마이그레이션
// 실행 방법: node scripts/migrate-image-id.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ghostacademy_dev';

async function migrateImageIds() {
  try {
    console.log('🔄 MongoDB 연결 중...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB 연결 성공');

    const db = mongoose.connection.db;
    const collection = db.collection('images');

    // 1. 기존 id 인덱스 삭제
    try {
      console.log('🔄 기존 id 인덱스 삭제 중...');
      await collection.dropIndex('id_1');
      console.log('✅ id 인덱스 삭제 완료');
    } catch (error) {
      if (error.code === 27 || error.message.includes('index not found')) {
        console.log('ℹ️  id 인덱스가 이미 없습니다.');
      } else {
        throw error;
      }
    }

    // 2. id 필드를 가진 모든 문서 조회
    const documentsWithId = await collection.find({ id: { $exists: true } }).toArray();
    console.log(`📊 마이그레이션 대상: ${documentsWithId.length}개 문서`);

    if (documentsWithId.length === 0) {
      console.log('✅ 마이그레이션이 필요한 문서가 없습니다.');
      await mongoose.disconnect();
      return;
    }

    let migratedCount = 0;
    let errorCount = 0;

    // 3. 각 문서의 id를 imageId로 변경
    for (const doc of documentsWithId) {
      try {
        await collection.updateOne(
          { _id: doc._id },
          {
            $set: { imageId: doc.id },
            $unset: { id: '' }
          }
        );
        migratedCount++;
        console.log(`✅ ${doc.id} → imageId 변경 완료`);
      } catch (error) {
        errorCount++;
        console.error(`❌ ${doc.id} 마이그레이션 실패:`, error.message);
      }
    }

    // 4. imageId 인덱스 생성 (unique)
    try {
      console.log('🔄 imageId 인덱스 생성 중...');
      await collection.createIndex({ imageId: 1 }, { unique: true });
      console.log('✅ imageId 인덱스 생성 완료');
    } catch (error) {
      console.warn('⚠️  imageId 인덱스 생성 실패:', error.message);
    }

    console.log('\n📊 마이그레이션 완료:');
    console.log(`  - 성공: ${migratedCount}개`);
    console.log(`  - 실패: ${errorCount}개`);

    await mongoose.disconnect();
    console.log('✅ MongoDB 연결 종료');
  } catch (error) {
    console.error('❌ 마이그레이션 오류:', error);
    process.exit(1);
  }
}

migrateImageIds();
