'use client';

export default function SimplePage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Simple Test Page</h1>
      <p className="text-gray-600">ถ้าคุณเห็นหน้านี้ได้ แสดงว่า Next.js ทำงานได้ปกติ</p>
      
      <div className="mt-8 space-y-4">
        <div className="bg-blue-100 p-4 rounded">
          <p className="font-bold">ขั้นตอนการแก้ไข:</p>
          <ol className="list-decimal list-inside mt-2 space-y-2">
            <li>ตรวจสอบว่า MongoDB URI ถูกต้องใน .env.local</li>
            <li>ตรวจสอบ console ของ browser เพื่อดูข้อผิดพลาด</li>
            <li>ลองเข้า /api/test เพื่อทดสอบ MongoDB connection</li>
            <li>ตรวจสอบ Network tab ใน DevTools เพื่อดูว่า API ส่งข้อมูลกลับมาหรือไม่</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
