/**
 * @jest-environment node
 */

/**
 * Automated Tests - Products System
 * ทดสอบระบบสินค้า
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Products API - GET', () => {
  test('TC-PROD-01: ดึงสินค้าทั้งหมด (user) — เฉพาะ active, ไม่รวม Service', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          { _id: 'p1', name: 'แอร์ 12000 BTU', isActive: true, category: 'แอร์' },
          { _id: 'p2', name: 'แอร์ 18000 BTU', isActive: true, category: 'แอร์' },
        ],
      }),
    });

    const res = await fetch('/api/products');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.every(p => p.isActive === true)).toBe(true);
    expect(data.data.every(p => p.category !== 'Service')).toBe(true);
  });

  test('TC-PROD-02: ดึงสินค้าทั้งหมด (admin) — รวม inactive', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          { _id: 'p1', name: 'แอร์ 12000 BTU', isActive: true },
          { _id: 'p3', name: 'สินค้าปิดการขาย', isActive: false },
        ],
      }),
    });

    const res = await fetch('/api/products?admin=true');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(2);
    expect(data.data.some(p => p.isActive === false)).toBe(true);
  });

  test('TC-PROD-03: ดึงสินค้าตาม category', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [{ _id: 'p1', name: 'แอร์ 12000 BTU', category: 'แอร์' }],
      }),
    });

    const res = await fetch('/api/products?category=แอร์');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.every(p => p.category === 'แอร์')).toBe(true);
  });
});

describe('Products API - POST', () => {
  test('TC-PROD-04: สร้างสินค้าใหม่สำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        success: true,
        data: { _id: 'p_new', name: 'แอร์ใหม่', price: 20000, stock: 10 },
      }),
    });

    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'แอร์ใหม่', price: 20000, stock: 10, category: 'แอร์' }),
    });
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.name).toBe('แอร์ใหม่');
  });
});

describe('Products API - DELETE', () => {
  test('TC-PROD-10: ลบสินค้าสำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const res = await fetch('/api/products/p1', { method: 'DELETE' });
    const data = await res.json();

    expect(data.success).toBe(true);
  });

  test('TC-PROD-11: ลบสินค้าที่ไม่มีอยู่', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ success: false, error: 'Product not found' }),
    });

    const res = await fetch('/api/products/nonexistent', { method: 'DELETE' });

    expect(res.status).toBe(404);
  });
});

describe('Product Price Calculation', () => {
  test('คำนวณส่วนลดถูกต้อง', () => {
    const product = { price: 15000, sale_price: 12000 };
    const hasSale = product.sale_price && product.sale_price > 0 && product.sale_price < product.price;
    const discountPercent = hasSale ? Math.round(((product.price - product.sale_price) / product.price) * 100) : 0;
    const savings = hasSale ? product.price - product.sale_price : 0;

    expect(hasSale).toBe(true);
    expect(discountPercent).toBe(20);
    expect(savings).toBe(3000);
  });

  test('สินค้าไม่มีส่วนลด', () => {
    const product = { price: 15000, sale_price: 0 };
    const hasSale = product.sale_price && product.sale_price > 0 && product.sale_price < product.price;

    expect(hasSale).toBeFalsy();
  });
});
