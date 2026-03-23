'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Modal from '@/components/Modal';
import AdminPromotionForm from '@/components/AdminPromotionForm';

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/promotions', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setPromotions(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching promotions:', error);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPromotion = () => {
    setEditingPromotion(null);
    setShowModal(true);
  };

  const handleEditPromotion = (promotion) => {
    setEditingPromotion(promotion);
    setShowModal(true);
  };

  const handleDeletePromotion = async (id) => {
    if (!confirm('ยืนยันการลบโปรโมชั่นนี้?')) return;
    try {
      const res = await fetch(`/api/promotions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPromotions(promotions.filter(p => p._id !== id));
      }
    } catch (error) {
      console.error('Error deleting promotion:', error);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const url = editingPromotion ? `/api/promotions/${editingPromotion._id}` : '/api/promotions';
      const method = editingPromotion ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowModal(false);
        fetchPromotions();
      }
    } catch (error) {
      console.error('Error saving promotion:', error);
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
        <h1 className="text-3xl font-bold">จัดการโปรโมชั่น</h1>
        <Button onClick={handleAddPromotion}>+ เพิ่มโปรโมชั่น</Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>รายการโปรโมชั่น ({promotions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {promotions.length === 0 ? (
            <p className="text-slate-500">ไม่มีโปรโมชั่น</p>
          ) : (
            <div className="space-y-3">
              {promotions.map((promotion) => (
                <div key={promotion._id} className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-slate-900 text-lg">{promotion.title}</h3>
                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-bold">
                          ลด {promotion.discountValue}{promotion.discountType === 'percentage' ? '%' : '฿'}
                        </span>
                      </div>
                      {promotion.description && (
                        <p className="text-sm text-slate-600 mb-2">{promotion.description}</p>
                      )}
                      <div className="text-xs text-slate-500 space-y-1">
                        {promotion.startDate && (
                          <p>เริ่ม: {new Date(promotion.startDate).toLocaleDateString('th-TH')}</p>
                        )}
                        {promotion.endDate && (
                          <p>สิ้นสุด: {new Date(promotion.endDate).toLocaleDateString('th-TH')}</p>
                        )}
                      </div>
                      <div className="mt-2">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                            promotion.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {promotion.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditPromotion(promotion)}
                      >
                        แก้ไข
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeletePromotion(promotion._id)}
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
        title={editingPromotion ? 'แก้ไขโปรโมชั่น' : 'เพิ่มโปรโมชั่น'}
        onClose={() => setShowModal(false)}
      >
        <AdminPromotionForm
          promotion={editingPromotion}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
}
