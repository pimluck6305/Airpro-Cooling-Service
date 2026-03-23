'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Modal from '@/components/Modal';

export default function AdminAdminsPage() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/admins', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setAdmins(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching admins:', error);
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingAdmin(null);
    setFormData({ email: '', password: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (admin) => {
    setEditingAdmin(admin);
    setFormData({ email: admin.email, password: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAdmin) {
        const body = { email: formData.email };
        if (formData.password) body.password = formData.password;
        const res = await fetch('/api/auth/admins?id=' + editingAdmin._id, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          const data = await res.json();
          alert(data.error || 'แก้ไขไม่สำเร็จ');
          return;
        }
      } else {
        const res = await fetch('/api/auth/admins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) {
          const data = await res.json();
          alert(data.error || 'เพิ่มไม่สำเร็จ');
          return;
        }
      }
      setShowModal(false);
      setFormData({ email: '', password: '' });
      fetchAdmins();
    } catch (error) {
      console.error('Error saving admin:', error);
      alert('เกิดข้อผิดพลาด');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบ Admin นี้?')) return;
    try {
      const res = await fetch('/api/auth/admins?id=' + id, { method: 'DELETE' });
      if (res.ok) {
        setAdmins(admins.filter((a) => a._id !== id));
      } else {
        const data = await res.json();
        alert(data.error || 'ลบไม่สำเร็จ');
      }
    } catch (error) {
      console.error('Error deleting admin:', error);
      alert('เกิดข้อผิดพลาด');
    }
  };

  if (!mounted) return null;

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
        <h1 className="text-3xl font-bold">จัดการ Admin</h1>
        <Button onClick={handleOpenAdd}>+ เพิ่ม Admin</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>รายการ Admin ({admins.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {admins.length === 0 ? (
            <p className="text-slate-500">ยังไม่มี Admin</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">อีเมล</th>
                    <th className="text-left p-2">สร้างเมื่อ</th>
                    <th className="text-left p-2">การกระทำ</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin._id} className="border-b hover:bg-gray-50">
                      <td className="p-2">{admin.email}</td>
                      <td className="p-2 text-sm">
                        {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString('th-TH') : '-'}
                      </td>
                      <td className="p-2 space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleOpenEdit(admin)}>
                          แก้ไข
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(admin._id)}>
                          ลบ
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={showModal}
        title={editingAdmin ? 'แก้ไข Admin' : 'เพิ่ม Admin'}
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">อีเมล</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              รหัสผ่าน{editingAdmin ? ' (เว้นว่างถ้าไม่ต้องการเปลี่ยน)' : ''}
            </label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!editingAdmin}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
              ยกเลิก
            </Button>
            <Button type="submit">บันทึก</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
