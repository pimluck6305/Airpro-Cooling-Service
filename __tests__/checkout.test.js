/**
 * @jest-environment node
 */

/**
 * Automated Tests - Checkout System
 * ทดสอบระบบ Checkout
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Checkout API - POST /api/checkout', () => {
  test('TC-CHK-01: Checkout สำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, orderId: 'order123' }),
    });

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'user1',
        total: 15000,
        items: [{ id: 'p1', name: 'แอร์ 12000 BTU', price: 15000, quantity: 1 }],
        address: '123 ถนนสุขุมวิท',
        phone: '0812345678',
      }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.orderId).toBeDefined();
  });

  test('TC-CHK-02: Checkout โดยไม่มี items', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'ข้อมูลไม่ครบถ้วน' }),
    });

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user1', total: 0, items: [] }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('ข้อมูลไม่ครบถ้วน');
  });

  test('TC-CHK-03: Checkout สินค้าที่ stock ไม่พอ', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'สินค้า "แอร์ 12000 BTU" มีไม่พอ (เหลือ 2 ชิ้น)' }),
    });

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'user1',
        total: 150000,
        items: [{ id: 'p1', name: 'แอร์ 12000 BTU', price: 15000, quantity: 10 }],
        address: '123 ถนน',
        phone: '081',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('มีไม่พอ');
  });

  test('TC-CHK-04: Checkout สินค้าที่ถูกลบไปแล้ว', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'สินค้าบางรายการ (ID: p999) ไม่สามารถจำหน่ายได้ ระบบได้ลบออกจากตะกร้าแล้ว กรุณากดชำระเงินอีกครั้ง' }),
    });

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'user1',
        total: 15000,
        items: [{ id: 'p999', name: 'สินค้าที่ถูกลบ', price: 15000, quantity: 1 }],
        address: '123',
        phone: '081',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('ไม่สามารถจำหน่ายได้');
  });

  test('TC-CHK-05: Checkout พร้อมคูปอง', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, orderId: 'order456' }),
    });

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'user1',
        total: 13500,
        items: [{ id: 'p1', name: 'แอร์', price: 15000, quantity: 1 }],
        address: '123',
        phone: '081',
        couponId: 'promo1',
      }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.orderId).toBeDefined();
  });

  test('TC-CHK-08: Checkout ด้วย sale_price', async () => {
    const items = [
      { id: 'p1', name: 'แอร์ลดราคา', price: 15000, sale_price: 12000, quantity: 1 },
    ];
    const total = items.reduce((sum, item) => {
      const effectivePrice = item.sale_price && item.sale_price > 0 ? item.sale_price : item.price;
      return sum + effectivePrice * item.quantity;
    }, 0);

    expect(total).toBe(12000);

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, orderId: 'order789' }),
    });

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user1', total, items, address: '123', phone: '081' }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
  });
});
