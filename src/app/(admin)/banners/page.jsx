'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    image: '',
    link: '',
    position: ''
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const res = await fetch('/api/banners');
      const data = await res.json();
      setBanners(data.data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setFormData({ title: '', image: '', link: '', position: '' });
        setShowForm(false);
        fetchBanners();
      }
    } catch (error) {
      console.error('Error creating banner:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('ยืนยันการลบแบนเนอร์?')) {
      try {
        await fetch(`/api/banners/${id}`, { method: 'DELETE' });
        fetchBanners();
      } catch (error) {
        console.error('Error deleting banner:', error);
      }
    }
  };

  if (loading) return <div>กำลังโหลด...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">จัดการแบนเนอร์</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'ยกเลิก' : 'เพิ่มแบนเนอร์'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>เพิ่มแบนเนอร์ใหม่</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="ชื่อแบนเนอร์"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="text"
                placeholder="URL รูปภาพ"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="text"
                placeholder="ลิงก์"
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <input
                type="number"
                placeholder="ตำแหน่ง"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <Button type="submit" className="w-full">บันทึก</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {banners.map((banner) => (
          <Card key={banner._id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{banner.title}</h3>
                  {banner.image && (
                    <img src={banner.image} alt={banner.title} className="w-32 h-20 object-cover mt-2 rounded" />
                  )}
                  <p className="text-sm mt-2">ลิงก์: {banner.link || 'ไม่มี'}</p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(banner._id)}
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
