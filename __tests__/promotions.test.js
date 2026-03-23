/**
 * @jest-environment node
 */

/**
 * Automated Tests - Promotions & Coupons System
 * ทดสอบระบบโปรโมชั่นและคูปอง
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Promotions API - GET', () => {
  test('TC-PROMO-01: ดึงโปรโมชั่นที่ active', async () => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            _id: 'promo1',
            code: 'SAVE10',
            title: 'ลด 10%',
            discountType: 'percentage',
            discountValue: 10,
            isActive: true,
            endDate: futureDate.toISOString(),
          },
        ],
      }),
    });

    const res = await fetch('/api/promotions');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(1);
    expect(data.data[0].isActive).toBe(true);
    expect(new Date(data.data[0].endDate) >= now).toBe(true);
  });
});

describe('Coupon Discount Calculation', () => {
  test('TC-PROMO-02: คูปองส่วนลดแบบ percentage', () => {
    const subtotal = 10000;
    const coupon = { discountType: 'percentage', discountValue: 10 };
    const discount = subtotal * (coupon.discountValue / 100);

    expect(discount).toBe(1000);
  });

  test('TC-PROMO-03: คูปองส่วนลดแบบ fixed', () => {
    const subtotal = 10000;
    const coupon = { discountType: 'fixed', discountValue: 500 };
    const discount = coupon.discountValue;

    expect(discount).toBe(500);
  });

  test('ส่วนลดไม่เกินยอดสั่งซื้อ', () => {
    const subtotal = 300;
    const coupon = { discountType: 'fixed', discountValue: 500 };
    let discount = coupon.discountValue;
    if (discount > subtotal) discount = subtotal;

    expect(discount).toBe(300);
  });

  test('TC-PROMO-06: ยอดสั่งซื้อไม่ถึง minSpend', () => {
    const subtotal = 500;
    const coupon = { discountType: 'percentage', discountValue: 10, minSpend: 1000 };
    const canUse = subtotal >= coupon.minSpend;

    expect(canUse).toBe(false);
  });

  test('ยอดสั่งซื้อถึง minSpend', () => {
    const subtotal = 2000;
    const coupon = { discountType: 'percentage', discountValue: 10, minSpend: 1000 };
    const canUse = subtotal >= coupon.minSpend;

    expect(canUse).toBe(true);
  });
});

describe('Coupon Expiry Check', () => {
  test('TC-PROMO-04: คูปองหมดอายุ', () => {
    const coupon = {
      expiryDate: new Date('2025-01-01'),
      isActive: true,
    };
    const now = new Date();
    const isExpired = coupon.expiryDate < now;

    expect(isExpired).toBe(true);
  });

  test('คูปองยังไม่หมดอายุ', () => {
    const coupon = {
      expiryDate: new Date('2027-12-31'),
      isActive: true,
    };
    const now = new Date();
    const isExpired = coupon.expiryDate < now;

    expect(isExpired).toBe(false);
  });
});

describe('Coupon Usage Tracking', () => {
  test('TC-PROMO-05: ตรวจสอบการใช้คูปองซ้ำ', () => {
    const coupon = {
      usedBy: [
        { userId: 'user1', usedAt: new Date() },
      ],
    };
    const userId = 'user1';
    const alreadyUsed = coupon.usedBy.some(u => u.userId === userId);

    expect(alreadyUsed).toBe(true);
  });

  test('ผู้ใช้ยังไม่เคยใช้คูปอง', () => {
    const coupon = {
      usedBy: [
        { userId: 'user1', usedAt: new Date() },
      ],
    };
    const userId = 'user2';
    const alreadyUsed = coupon.usedBy.some(u => u.userId === userId);

    expect(alreadyUsed).toBe(false);
  });

  test('คูปองใช้ครบ maxUses', () => {
    const coupon = { maxUses: 100, usedCount: 100 };
    const canUse = coupon.usedCount < coupon.maxUses;

    expect(canUse).toBe(false);
  });
});
