import axios from 'axios';

const SLIP2GO_API_URL = 'https://connect.slip2go.com/api/verify-slip/qr-image/info';
const SLIP2GO_SECRET_KEY = process.env.SLIP2GO_SECRET_KEY || '';

/**
 * ตรวจสอบสลิปจากรูปภาพผ่าน Slip2Go API
 * @param {Buffer} imageBuffer - รูปภาพสลิป
 * @param {Object} checkCondition - เงื่อนไขการตรวจสอบ
 * @returns {Promise<Object>} ผลลัพธ์การตรวจสอบ
 */
export async function verifySlipFromImage(imageBuffer, checkCondition = {}) {
  if (!SLIP2GO_SECRET_KEY) {
    throw new Error('SLIP2GO_SECRET_KEY is not configured');
  }

  // สร้าง FormData สำหรับ Node.js
  const FormData = (await import('form-data')).default;
  const form = new FormData();

  // Add image file
  form.append('file', imageBuffer, {
    filename: 'slip.jpg',
    contentType: 'image/jpeg',
  });

  // Build payload
  const payload = {};

  if (checkCondition.checkDuplicate !== false) {
    payload.checkDuplicate = true;
  }

  if (checkCondition.checkReceiver && checkCondition.checkReceiver.length > 0) {
    payload.checkReceiver = checkCondition.checkReceiver;
  }
  if (checkCondition.checkDate) {
    payload.checkDate = checkCondition.checkDate;
  }

  // Slip2Go checkAmount ต้องส่งเป็น object { amount: number }
  if (checkCondition.checkAmount) {
    payload.checkAmount = { amount: parseFloat(checkCondition.checkAmount) };
  }

  form.append('payload', JSON.stringify(payload));

  console.log('🔍 Verifying slip with Slip2Go API...');
  console.log('   Payload:', JSON.stringify(payload, null, 2));

  try {
    const response = await axios.post(SLIP2GO_API_URL, form, {
      headers: {
        'Authorization': `Bearer ${SLIP2GO_SECRET_KEY}`,
        ...form.getHeaders(),
      },
    });

    console.log('✅ Slip2Go Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('❌ Slip2Go API Error Status:', error.response.status);
      console.error('❌ Slip2Go API Error Data:', JSON.stringify(error.response.data, null, 2));
    }
    throw error;
  }
}

/**
 * ตรวจสอบว่าสลิปตรวจสอบสำเร็จหรือไม่
 * Success codes: 200000 (Get Info), 200001 (Slip Found), 200200 (Slip Valid)
 * Fail codes: 200401 (Recipient Not Match), 200402 (Amount Not Match), 
 *             200403 (Date Not Match), 200404 (Slip Not Found),
 *             200500 (Slip Fraud), 200501 (Slip Duplicated)
 */
export function isSlipVerified(response) {
  const validCodes = ['200000', '200001', '200200'];
  return validCodes.includes(response?.code);
}

/**
 * แปลง response code เป็นข้อความภาษาไทย
 */
export function getSlipStatusMessage(code) {
  const messages = {
    '200000': 'ขอข้อมูลสำเร็จ',
    '200001': 'พบข้อมูลสลิปในระบบธนาคาร',
    '200200': 'สลิปถูกต้อง',
    '200401': 'บัญชีผู้รับไม่ตรง',
    '200402': 'ยอดโอนเงินไม่ตรง',
    '200403': 'วันที่โอนไม่ตรง',
    '200404': 'ไม่พบข้อมูลสลิปในระบบธนาคาร',
    '200500': 'สลิปปลอม',
    '200501': 'สลิปซ้ำ (เคยใช้แล้ว)',
  };
  return messages[code] || 'ไม่สามารถตรวจสอบได้';
}

/**
 * สกัดข้อมูลสลิปจาก response
 */
export function extractSlipData(response) {
  if (!response?.data) return null;

  const data = response.data;
  return {
    referenceId: data.referenceId,
    transRef: data.transRef,
    amount: data.amount,
    dateTime: data.dateTime,
    senderName: data.sender?.account?.name,
    senderAccount: data.sender?.account?.bank?.account,
    senderBank: data.sender?.bank?.name,
    receiverName: data.receiver?.account?.name,
    receiverAccount: data.receiver?.account?.bank?.account,
    receiverBank: data.receiver?.bank?.name,
    status: 'verified',
  };
}
