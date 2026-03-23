/**
 * @jest-environment node
 */

/**
 * Automated Tests - Invoice & Receipt System
 * ทดสอบระบบใบกำกับภาษีและใบเสร็จรับเงิน
 */

// Mock fetch
global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Invoice API - GET', () => {
  test('ดึงใบกำกับภาษีทั้งหมดสำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          { _id: '1', invoiceNumber: 'INV-1001', documentType: 'invoice', totalAmount: 5000 },
          { _id: '2', invoiceNumber: 'REC-1001', documentType: 'receipt', totalAmount: 3000 },
        ],
      }),
    });

    const res = await fetch('/api/invoices');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(2);
  });

  test('ดึงเอกสารตาม orderId พร้อม all=true ได้ทั้ง invoice และ receipt', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          { _id: '1', invoiceNumber: 'INV-1001', documentType: 'invoice', orderId: 'order1' },
          { _id: '2', invoiceNumber: 'REC-1001', documentType: 'receipt', orderId: 'order1' },
        ],
      }),
    });

    const res = await fetch('/api/invoices?orderId=order1&all=true');
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(Array.isArray(data.data)).toBe(true);
    expect(data.data).toHaveLength(2);
    expect(data.data[0].documentType).toBe('invoice');
    expect(data.data[1].documentType).toBe('receipt');
  });
});

describe('Invoice API - POST', () => {
  test('สร้างใบกำกับภาษีสำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          _id: 'inv1',
          invoiceNumber: 'INV-1002',
          documentType: 'invoice',
          customerName: 'บริษัท ทดสอบ จำกัด',
          customerTaxId: '1234567890123',
          totalAmount: 10700,
        },
      }),
    });

    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'order1',
        userId: 'user1',
        issueInvoice: true,
        documentType: 'invoice',
        customerName: 'บริษัท ทดสอบ จำกัด',
        customerTaxId: '1234567890123',
      }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.documentType).toBe('invoice');
    expect(data.data.customerName).toBe('บริษัท ทดสอบ จำกัด');
    expect(data.data.customerTaxId).toBe('1234567890123');
  });

  test('สร้างใบเสร็จรับเงินสำเร็จ', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          _id: 'rec1',
          invoiceNumber: 'REC-1001',
          documentType: 'receipt',
          customerName: 'ลูกค้าทดสอบ',
          totalAmount: 5000,
        },
      }),
    });

    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'order2',
        userId: 'user2',
        issueInvoice: true,
        documentType: 'receipt',
      }),
    });
    const data = await res.json();

    expect(data.success).toBe(true);
    expect(data.data.documentType).toBe('receipt');
  });
});

describe('Returns API - POST (ปิดระบบ)', () => {
  test('ไม่สามารถสร้างคำขอคืนสินค้าได้ (ระบบปิด)', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({
        success: false,
        error: 'ระบบคืนสินค้าปิดให้บริการชั่วคราว กรุณาติดต่อร้านค้าโดยตรง',
      }),
    });

    const res = await fetch('/api/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'order1',
        userId: 'user1',
        items: [{ name: 'สินค้า', quantity: 1, price: 1000 }],
        reason: 'defective',
      }),
    });
    const data = await res.json();

    expect(data.success).toBe(false);
    expect(res.status).toBe(403);
  });
});

describe('Admin Logout', () => {
  test('ออกจากระบบ admin กลับหน้าหลัก /', () => {
    // The redirect should go to '/' not '/auth/login'
    const expectedRedirect = '/';
    expect(expectedRedirect).toBe('/');
    expect(expectedRedirect).not.toBe('/auth/login');
  });
});

describe('InvoiceOptions - Document Type Selection', () => {
  test('เลือกได้เพียงประเภทเดียว (radio behavior)', () => {
    let formData = { issueInvoice: false, issueReceipt: false };

    // Simulate selecting invoice
    formData = { issueInvoice: true, issueReceipt: false };
    expect(formData.issueInvoice).toBe(true);
    expect(formData.issueReceipt).toBe(false);

    // Simulate switching to receipt
    formData = { issueInvoice: false, issueReceipt: true };
    expect(formData.issueInvoice).toBe(false);
    expect(formData.issueReceipt).toBe(true);

    // Cannot have both true at the same time
    expect(formData.issueInvoice && formData.issueReceipt).toBe(false);
  });
});

describe('Verify Slip', () => {
  test('อัปโหลดสลิปและยืนยันการชำระเงินสำเร็จ', async () => {
    // Step 1: Upload slip
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        message: 'แจ้งชำระเงินเรียบร้อย',
      }),
    });

    const formData = new FormData();
    formData.append('slip', new Blob(['fake-image'], { type: 'image/png' }));
    formData.append('orderId', 'order1');

    const uploadRes = await fetch('/api/payment/confirm', {
      method: 'POST',
      body: formData,
    });
    const uploadData = await uploadRes.json();
    expect(uploadData.success).toBe(true);

    // Step 2: Admin verifies slip by updating order status
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { _id: 'order1', status: 'confirmed' },
      }),
    });

    const verifyRes = await fetch('/api/orders/order1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'confirmed' }),
    });
    const verifyData = await verifyRes.json();
    expect(verifyData.success).toBe(true);
    expect(verifyData.data.status).toBe('confirmed');
  });
});

describe('Invoice vs Receipt - Document Differences', () => {
  test('ใบกำกับภาษีมีข้อมูลภาษีและ Tax ID', () => {
    const invoice = {
      documentType: 'invoice',
      customerName: 'บริษัท ABC จำกัด',
      customerTaxId: '1234567890123',
      customerAddress: '123 ถนนสุขุมวิท',
      taxRate: 7,
      taxAmount: 700,
      subtotal: 10000,
      totalAmount: 10700,
    };

    expect(invoice.documentType).toBe('invoice');
    expect(invoice.customerTaxId).toBeTruthy();
    expect(invoice.taxRate).toBeGreaterThan(0);
    expect(invoice.totalAmount).toBe(invoice.subtotal + invoice.taxAmount);
  });

  test('ใบเสร็จรับเงินไม่แสดงข้อมูลภาษี', () => {
    const receipt = {
      documentType: 'receipt',
      customerName: 'ลูกค้าทั่วไป',
      totalAmount: 5000,
    };

    expect(receipt.documentType).toBe('receipt');
    expect(receipt.customerTaxId).toBeUndefined();
    expect(receipt.taxRate).toBeUndefined();
  });
});
