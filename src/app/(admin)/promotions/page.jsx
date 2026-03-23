'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    discountType: 'percentage',
    discountValue: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    try {
      const res = await fetch('/api/promotions');
      const data = await res.json();
      setPromotions(data.data || []);
    } catch (error) {
      console.error('Error fetching promotions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setFormData({
          title: '',
          description: '',
          image: '',
          discountType: 'percentage',
          discountValue: '',
          startDate: '',
          endDate: ''
        });
        setShowForm(false);
        fetchPromotions();
      }
    } catch (error) {
      console.error('Error creating promotion:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('ยืนยันการลบโปรโมชั่น?')) {
      try {
        await fetch(`/api/promotions/${id}`, { method: 'DELETE' });
        fetchPromotions();
      } catch (error) {
        console.error('Error deleting promotion:', error);
      }
    }
  };

  if (loading) return <div>กำลังโหลด...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">จัดการโปรโมชั่น</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'ยกเลิก' : 'เพิ่มโปรโมชั่น'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>เพิ่มโปรโมชั่นใหม่</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="ชื่อโปรโมชั่น"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
              <textarea
                placeholder="คำอธิบาย"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <input
                type="text"
                placeholder="URL รูปภาพ"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <select
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="percentage">เปอร์เซ็นต์</option>
                <option value="fixed">จำนวนเงิน</option>
              </select>
              <input
                type="number"
                placeholder="ค่าส่วนลด"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="datetime-local"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <input
                type="datetime-local"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <Button type="submit" className="w-full">บันทึก</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {promotions.map((promo) => (
          <Card key={promo._id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{promo.title}</h3>
                  <p className="text-gray-600">{promo.description}</p>
                  <p className="text-sm mt-2">
                    ส่วนลด: {promo.discountValue}{promo.discountType === 'percentage' ? '%' : '฿'}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(promo._id)}
                >
                  ลบ
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
