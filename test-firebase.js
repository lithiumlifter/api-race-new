const admin = require('./config/firebase');

async function testConnection() {
  try {
    const token = 'cmX0vuF3ZBqQkYJiPtKA6U:APA91bHgL2mm531Ji-Ykz2X-xmI_Z9ay1X4oa-prN3xZMk3aNKhL6i86BuHPPPGZ4J-ettxTUGud9dlVOhxWIQ5A555b2P077Hdm28oF8hGigx8ywOxM1fc';
    const message = {
      notification: {
        title: 'Test Koneksi',
        body: 'Firebase Admin SDK berhasil!',
      },
      tokens: [token],
    };

    const response = await admin.messaging().sendEachForMulticast(message);

    console.log('✅ Notifikasi terkirim:', response.successCount);
    if (response.failureCount > 0) {
      console.warn('❌ Gagal:', response.responses.filter(r => !r.success));
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testConnection();
