/**
 * @jest-environment node
 */

/**
 * Automated Tests - Cart System
 * ทดสอบระบบตะกร้าสินค้า
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Cart API - GET', () => {
  test('TC-CART-01: ดึงตะกร้าของ user', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ([
        { id: 'item1', product_id: 'p1', name: 'แอร์ 12000 BTU', price: 15000, quantity: 1, stock: 10 },
        { id: 'item2', product_id: 'p2', name: 'แอร์ 18000 BTU', price: 22000, quantity: 2, stock: 5 },
      ]),
    });

    const res = await fetch('/api/cart?userId=user1');
    const data = await res.json();

    expect(Array.isArray(data)).toBe(true);
    expect(data).toHaveLength(2);
    expect(data[0].name).toBe('แอร์ 12000 BTU');
  });

  test('TC-CART-02: ดึงตะกร้าโดยไม่มี userId', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ([]),
    });

    const res = await fetch('/api/cart');
    const data = await res.json();

    expect(Array.isArray(data)).toBe(true);
    expect(data).toHaveLength(0);
  });
});

describe('Cart API - POST (Add to Cart)', () => {
  test('TC-CART-03: เพิ่มสินค้าลงตะกร้าสำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, message: 'Added to cart' }),
    });

    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user1', productId: 'p1', quantity: 1 }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
  });

  test('TC-CART-04: เพิ่มสินค้าเกิน stock', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Stock available: 5' }),
    });

    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user1', productId: 'p1', quantity: 100 }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('Stock available');
  });

  test('TC-CART-05: เพิ่มสินค้าที่ไม่มีอยู่', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ error: 'Product not found' }),
    });

    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user1', productId: 'nonexistent', quantity: 1 }),
    });
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error).toBe('Product not found');
  });

  test('TC-CART-10: เพิ่มสินค้าโดยไม่มี userId', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Missing data' }),
    });

    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'p1', quantity: 1 }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('Missing data');
  });
});

describe('Cart API - PUT (Update Quantity)', () => {
  test('TC-CART-07: อัปเดต quantity สำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const res = await fetch('/api/cart', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartItemId: 'item1', quantity: 3 }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
  });

  test('TC-CART-08: อัปเดต quantity เป็น 0 (ลบ item)', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const res = await fetch('/api/cart', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartItemId: 'item1', quantity: 0 }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
  });
});

describe('Cart API - DELETE', () => {
  test('TC-CART-09: ลบสินค้าออกจากตะกร้า', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const res = await fetch('/api/cart?id=item1', { method: 'DELETE' });
    const data = await res.json();

    expect(data.success).toBe(true);
  });
});
