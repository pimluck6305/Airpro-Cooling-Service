'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Modal from '@/components/Modal';
import AdminBannerForm from '@/components/AdminBannerForm';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/banners', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setBanners(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching banners:', error);
      setBanners([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBanner = () => {
    setEditingBanner(null);
    setShowModal(true);
  };

  const handleEditBanner = (banner) => {
    setEditingBanner(banner);
    setShowModal(true);
  };

  const handleDeleteBanner = async (id) => {
    if (!confirm('ยืนยันการลบแบนเนอร์นี้?')) return;
    try {
      const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setBanners(banners.filter(b => b._id !== id));
      }
    } catch (error) {
      console.error('Error deleting banner:', error);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const url = editingBanner ? `/api/banners/${editingBanner._id}` : '/api/banners';
      const method = editingBanner ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowModal(false);
        fetchBanners();
      }
    } catch (error) {
      console.error('Error saving banner:', error);
    }
  };

  if (!mounted) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">จัดการแบนเนอร์</h1>
        <Button onClick={handleAddBanner}>+ เพิ่มแบนเนอร์</Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>รายการแบนเนอร์ ({banners.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {banners.length === 0 ? (
            <p className="text-slate-500">ไม่มีแบนเนอร์</p>
          ) : (
            <div className="space-y-4">
              {banners.map((banner) => (
                <div key={banner._id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div>
                      <p className="text-sm text-gray-500">ชื่อ</p>
                      <p className="font-medium">{banner.title}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">ตำแหน่ง</p>
                      <p className="font-medium">{banner.position}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500 mb-2">รูปภาพ</p>
                      {banner.image ? (
                        <div className="relative w-full h-24 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                          <img 
                            src={banner.image} 
                            alt={banner.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          {!banner.image && (
                            <div className="text-gray-400 text-sm">ไม่สามารถโหลดรูป</div>
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-24 bg-gray-100 rounded flex items-center justify-center text-gray-400">
                          ไม่มีรูปภาพ
                        </div>
                      )}
                    </div>
                    <div className="space-x-2 flex justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditBanner(banner)}
                      >
                        แก้ไข
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteBanner(banner._id)}
                      >
                        ลบ
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={showModal}
        title={editingBanner ? 'แก้ไขแบนเนอร์' : 'เพิ่มแบนเนอร์'}
        onClose={() => setShowModal(false)}
      >
        <AdminBannerForm
          banner={editingBanner}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
}
