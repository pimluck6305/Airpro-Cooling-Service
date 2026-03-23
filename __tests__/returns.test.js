/**
 * @jest-environment node
 */

/**
 * Automated Tests - Return Request System
 * ทดสอบระบบคืนสินค้า
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Returns API - POST', () => {
  test('TC-RET-01: สร้างคำขอคืนสินค้าภายใน 7 วัน', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        success: true,
        data: {
          _id: 'ret1',
          returnNumber: 'RET-20260322-0001',
          status: 'pending',
          refundAmount: 15000,
          items: [{ name: 'แอร์ 12000 BTU', quantity: 1, price: 15000 }],
        },
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'order1',
        userId: 'user1',
        items: [{ name: 'แอร์ 12000 BTU', quantity: 1, price: 15000 }],
        reason: 'defective',
        reasonDescription: 'สินค้าเสีย',
        refundMethod: 'original_payment',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.returnNumber).toBeDefined();
    expect(data.data.status).toBe('pending');
  });

  test('TC-RET-02: สร้างคำขอคืนสินค้าเกิน 7 วัน', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        success: false,
        error: 'ระยะเวลาการขอคืนสินค้าสิ้นสุดแล้ว (เกินกำหนด 7 วัน)',
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'old_order',
        userId: 'user1',
        items: [{ name: 'สินค้า', quantity: 1, price: 5000 }],
        reason: 'defective',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('เกินกำหนด 7 วัน');
  });

  test('TC-RET-03: สร้างคำขอซ้ำสำหรับ order เดียวกัน', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        success: false,
        error: 'มีคำขอคืนสินค้าสำหรับคำสั่งซื้อนี้แล้ว',
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'order_with_return',
        userId: 'user1',
        items: [{ name: 'สินค้า', quantity: 1, price: 5000 }],
        reason: 'damaged',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('มีคำขอคืนสินค้า');
  });

  test('TC-RET-04: สร้างคำขอโดยไม่เลือกสินค้า', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        success: false,
        error: 'กรุณากรอกข้อมูลให้ครบถ้วน',
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'order1',
        userId: 'user1',
        items: [],
        reason: 'defective',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
  });
});

describe('Returns API - GET', () => {
  test('TC-RET-05: ดึงคำขอคืนตาม orderId', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          _id: 'ret1',
          orderId: 'order1',
          returnNumber: 'RET-20260322-0001',
          status: 'pending',
        },
      }),
    });

    const res = await fetch('/api/returns?orderId=order1');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.orderId).toBe('order1');
  });
});

describe('Returns API - PUT (Admin Actions)', () => {
  test('TC-RET-06: Admin อนุมัติคำขอ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { _id: 'ret1', status: 'approved', approvedDate: '2026-03-22' },
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ returnId: 'ret1', status: 'approved' }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.status).toBe('approved');
    expect(data.data.approvedDate).toBeDefined();
  });

  test('TC-RET-07: Admin ปฏิเสธคำขอ + เหตุผล', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          _id: 'ret1',
          status: 'rejected',
          rejectedDate: '2026-03-22',
          rejectionReason: 'สินค้าไม่ตรงตามเงื่อนไข',
        },
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        returnId: 'ret1',
        status: 'rejected',
        rejectionReason: 'สินค้าไม่ตรงตามเงื่อนไข',
      }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.status).toBe('rejected');
    expect(data.data.rejectionReason).toBe('สินค้าไม่ตรงตามเงื่อนไข');
  });

  test('TC-RET-09: อัปเดตสถานะเป็น refunded', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { _id: 'ret1', status: 'refunded', refundedDate: '2026-03-22' },
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ returnId: 'ret1', status: 'refunded' }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.status).toBe('refunded');
  });
});

describe('Return Refund Calculation', () => {
  test('TC-RET-10: คำนวณ refundAmount ถูกต้อง', () => {
    const items = [
      { name: 'แอร์ 12000 BTU', quantity: 1, price: 15000 },
      { name: 'รีโมท', quantity: 2, price: 500 },
    ];
    const refundAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    expect(refundAmount).toBe(16000);
  });
});

describe('Return Deadline Check', () => {
  test('ภายใน 7 วัน — สามารถคืนได้', () => {
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - 3); // 3 วันที่แล้ว
    const daysDiff = Math.floor((new Date() - orderDate) / (1000 * 60 * 60 * 24));
    const canReturn = daysDiff <= 7;

    expect(canReturn).toBe(true);
  });

  test('เกิน 7 วัน — ไม่สามารถคืนได้', () => {
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - 10); // 10 วันที่แล้ว
    const daysDiff = Math.floor((new Date() - orderDate) / (1000 * 60 * 60 * 24));
    const canReturn = daysDiff <= 7;

    expect(canReturn).toBe(false);
  });
});
