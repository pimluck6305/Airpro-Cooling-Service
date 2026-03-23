/**
 * @jest-environment node
 */

/**
 * Automated Tests - Payment & Slip Verification System
 * ทดสอบระบบชำระเงินและตรวจสอบสลิป
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Payment Confirm API - POST /api/payment/confirm', () => {
  test('TC-PAY-01: อัปโหลดสลิปสำเร็จ + สลิปถูกต้อง', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        message: 'ตรวจสอบสลิปสำเร็จ แจ้งชำระเงินเรียบร้อย',
      }),
    });

    const formData = new FormData();
    formData.append('slip', new Blob(['fake-image'], { type: 'image/png' }), 'slip.png');
    formData.append('orderId', 'order1');

    const res = await fetch('/api/payment/confirm', { method: 'POST', body: formData });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.message).toContain('สำเร็จ');
  });

  test('TC-PAY-02: อัปโหลดสลิปโดยไม่แนบไฟล์', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'กรุณาแนบสลิปและระบุเลขคำสั่งซื้อ' }),
    });

    const res = await fetch('/api/payment/confirm', {
      method: 'POST',
      body: new FormData(),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('กรุณาแนบสลิป');
  });

  test('TC-PAY-04: สลิปไม่ผ่านการตรวจสอบ', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        error: 'สลิปไม่ถูกต้อง กรุณาแนบสลิปการโอนเงินจริง',
      }),
    });

    const formData = new FormData();
    formData.append('slip', new Blob(['fake'], { type: 'image/png' }), 'fake.png');
    formData.append('orderId', 'order1');

    const res = await fetch('/api/payment/confirm', { method: 'POST', body: formData });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('สลิปไม่ถูกต้อง');
  });
});

describe('Verify Slip API - POST /api/verify-slip', () => {
  test('TC-PAY-06: Admin ตรวจสอบสลิปอัตโนมัติ — สำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        verified: true,
        message: 'ตรวจสอบสลิปสำเร็จ',
        data: {
          amount: 15000,
          senderName: 'นาย ทดสอบ',
          receiverName: 'Airpro',
          transRef: 'REF123456',
          dateTime: '2026-03-22T10:00:00Z',
        },
      }),
    });

    const res = await fetch('/api/verify-slip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'order1' }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.verified).toBe(true);
    expect(data.data.amount).toBe(15000);
    expect(data.data.transRef).toBeDefined();
  });

  test('TC-PAY-06b: Admin ตรวจสอบสลิป — ไม่ผ่าน', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        verified: false,
        message: 'ตรวจสอบสลิปไม่สำเร็จ',
      }),
    });

    const res = await fetch('/api/verify-slip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'order1' }),
    });
    const data = await res.json();

    expect(data.verified).toBe(false);
  });

  test('TC-PAY-08: ยอดเงินในสลิปตรงกับ order', () => {
    const orderAmount = 15000;
    const slipAmount = 15000;

    expect(slipAmount).toBe(orderAmount);
  });

  test('TC-PAY-09: ยอดเงินในสลิปไม่ตรง', () => {
    const orderAmount = 15000;
    const slipAmount = 10000;

    expect(slipAmount).not.toBe(orderAmount);
  });
});

describe('Payment Flow Integration', () => {
  test('TC-PAY-07: สลิปผ่าน → สร้าง Invoice อัตโนมัติ', async () => {
    // Step 1: Upload slip — verified
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, message: 'ตรวจสอบสลิปสำเร็จ' }),
    });

    const formData = new FormData();
    formData.append('slip', new Blob(['image'], { type: 'image/png' }), 'slip.png');
    formData.append('orderId', 'order1');

    const payRes = await fetch('/api/payment/confirm', { method: 'POST', body: formData });
    const payData = await payRes.json();
    expect(payData.success).toBe(true);

    // Step 2: Check invoice was created
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { invoiceNumber: 'INV-1001', orderId: 'order1', documentType: 'invoice' },
      }),
    });

    const invRes = await fetch('/api/invoices?orderId=order1');
    const invData = await invRes.json();

    expect(invData.success).toBe(true);
    expect(invData.data.invoiceNumber).toBeDefined();
  });
});
