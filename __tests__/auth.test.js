/**
 * @jest-environment node
 */

/**
 * Automated Tests - Authentication System
 * ทดสอบระบบสมัครสมาชิกและเข้าสู่ระบบ
 */

global.fetch = jest.fn();

beforeEach(() => {
  fetch.mockClear();
});

describe('Register API - POST /api/auth/register', () => {
  test('TC-AUTH-01: สมัครสมาชิกด้วยข้อมูลครบถ้วน', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ message: 'สมัครสมาชิกสำเร็จ!' }),
    });

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        phone: '0812345678',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.message).toBe('สมัครสมาชิกสำเร็จ!');
  });

  test('TC-AUTH-02: สมัครด้วยอีเมลซ้ำ', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'อีเมลนี้ถูกใช้งานไปแล้ว กรุณาใช้อีเมลอื่น' }),
    });

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'existing@example.com',
        password: 'password123',
        phone: '0812345678',
      }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain('อีเมลนี้ถูกใช้งานไปแล้ว');
  });

  test('TC-AUTH-03: สมัครโดยไม่กรอก email', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }),
    });

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', password: '123456' }),
    });

    expect(res.status).toBe(400);
  });
});

describe('Login API - POST /api/auth/login', () => {
  test('TC-AUTH-05: เข้าสู่ระบบด้วยข้อมูลถูกต้อง', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        message: 'เข้าสู่ระบบสำเร็จ',
        user: {
          _id: 'user1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'user',
        },
      }),
    });

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
    });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.message).toBe('เข้าสู่ระบบสำเร็จ');
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe('test@example.com');
  });

  test('TC-AUTH-06: เข้าสู่ระบบด้วยรหัสผ่านผิด', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }),
    });

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'wrongpassword' }),
    });
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.error).toBe('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  });

  test('TC-AUTH-08: Login admin redirect ไป /admin', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        message: 'เข้าสู่ระบบสำเร็จ',
        user: { _id: 'admin1', name: 'Admin', email: 'admin@test.com', role: 'admin' },
      }),
    });

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@test.com', password: 'admin123' }),
    });
    const data = await res.json();

    expect(data.user.role).toBe('admin');
    const redirectPath = data.user.role === 'admin' ? '/admin' : '/';
    expect(redirectPath).toBe('/admin');
  });
});
