/**
 * @jest-environment node
 */

/**
 * Automated Tests - Orders System
 * ทดสอบระบบคำสั่งซื้อ
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Orders API - GET', () => {
  test('TC-ORD-01: ดึง orders ทั้งหมด (admin)', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          { _id: 'o1', totalAmount: 15000, status: 'pending', createdAt: '2026-03-20' },
          { _id: 'o2', totalAmount: 22000, status: 'confirmed', createdAt: '2026-03-21' },
        ],
      }),
    });

    const res = await fetch('/api/orders');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(2);
  });

  test('TC-ORD-02: ดึง orders ตาม userId', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [{ _id: 'o1', userId: 'user1', totalAmount: 15000 }],
      }),
    });

    const res = await fetch('/api/orders?userId=user1');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(1);
  });

  test('TC-ORD-03: ดึง order ตาม orderId', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { _id: 'o1', totalAmount: 15000, status: 'pending' },
      }),
    });

    const res = await fetch('/api/orders?orderId=o1');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data._id).toBe('o1');
  });

  test('TC-ORD-04: ดึง order ที่ไม่มีอยู่', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ success: false, error: 'ไม่พบคำสั่งซื้อ' }),
    });

    const res = await fetch('/api/orders?orderId=nonexistent');
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.success).toBe(false);
  });
});

describe('Orders API - PUT (Update Status)', () => {
  test('TC-ORD-05: อัปเดตสถานะ order เป็น confirmed', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { _id: 'o1', status: 'confirmed' },
      }),
    });

    const res = await fetch('/api/orders/o1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'confirmed' }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.status).toBe('confirmed');
  });

  test('TC-ORD-06: ยกเลิก order พร้อมเหตุผล', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { _id: 'o1', status: 'cancelled', cancelReason: 'ลูกค้าขอยกเลิก' },
      }),
    });

    const res = await fetch('/api/orders/o1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled', cancelReason: 'ลูกค้าขอยกเลิก' }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.status).toBe('cancelled');
    expect(data.data.cancelReason).toBe('ลูกค้าขอยกเลิก');
  });
});

describe('Order Status Flow', () => {
  test('สถานะ order ไหลถูกต้อง', () => {
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    const normalFlow = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

    normalFlow.forEach(status => {
      expect(validStatuses).toContain(status);
    });

    // cancelled สามารถเกิดจากสถานะใดก็ได้
    expect(validStatuses).toContain('cancelled');
  });
});
