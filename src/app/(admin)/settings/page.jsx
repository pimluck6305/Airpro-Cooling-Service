'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    company_name: 'Airpro Shop',
    tax_id: '',
    address: '123/45 ถนนสุขุมวิท',
    phone: '08x-xxx-xxxx',
    phone_secondary: '',
    email: 'contact@airpro-shop.com',
    facebook_url: '',
    line_id: '',
    google_map_embed: ''
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">ตั้งค่าร้าน</h1>

      {saved && (
        <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg">
          ✓ บันทึกข้อมูลสำเร็จ
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>ข้อมูลร้าน</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">ชื่อร้าน</label>
              <input
                type="text"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">เลขประจำตัวผู้เสียภาษี</label>
              <input
                type="text"
                name="tax_id"
                value={formData.tax_id}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">ที่อยู่</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full p-2 border rounded"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">เบอร์โทรศัพท์</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">เบอร์โทรศัพท์สำรอง</label>
              <input
                type="text"
                name="phone_secondary"
                value={formData.phone_secondary}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">อีเมล</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Facebook URL</label>
              <input
                type="text"
                name="facebook_url"
                value={formData.facebook_url}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Line ID</label>
              <input
                type="text"
                name="line_id"
                value={formData.line_id}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <Button type="submit" className="w-full">บันทึก</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
