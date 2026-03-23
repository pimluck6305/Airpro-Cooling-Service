'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function MockPage() {
  const [products] = useState([
    { _id: '1', name: 'สินค้า 1', price: 100, category: 'หมวด 1', stock: 10 },
    { _id: '2', name: 'สินค้า 2', price: 200, category: 'หมวด 2', stock: 20 },
  ]);

  const handleAddProduct = () => {
    alert('เพิ่มสินค้า');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">จัดการสินค้า (Mock Data)</h1>
        <Button onClick={handleAddProduct}>+ เพิ่มสินค้า</Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>รายการสินค้า ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">ชื่อ</th>
                  <th className="text-left p-2">ราคา</th>
                  <th className="text-left p-2">หมวดหมู่</th>
                  <th className="text-left p-2">สต็อก</th>
                  <th className="text-left p-2">การกระทำ</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{product.name}</td>
                    <td className="p-2">฿{product.price}</td>
                    <td className="p-2">{product.category}</td>
                    <td className="p-2">{product.stock}</td>
                    <td className="p-2 space-x-2">
                      <Button size="sm" variant="outline">แก้ไข</Button>
                      <Button size="sm" variant="destructive">ลบ</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 bg-blue-100 p-4 rounded">
        <p className="font-bold">หมายเหตุ:</p>
        <p>หน้านี้ใช้ Mock Data เพื่อทดสอบ UI</p>
        <p className="mt-2">ถ้า API ทำงานได้ ให้ไปที่ /admin/products เพื่อใช้ข้อมูลจริง</p>
      </div>
    </div>
  );
}
