"use client";

import { useState, useEffect } from "react";
import { Loader2, Plus, Edit2, Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/context/ToastContext";

export default function CategoriesPage() {
  const { success, error } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
    position: 0,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (data.success) {
        setCategories(data.data || []);
      }
    } catch (err) {
      error("ไม่สามารถโหลดหมวดหมู่");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      error("กรุณากรอกชื่อหมวดหมู่");
      return;
    }

    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `/api/categories/${editingId}` : "/api/categories";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        success(editingId ? "อัปเดตหมวดหมู่สำเร็จ" : "สร้างหมวดหมู่สำเร็จ");
        setFormData({ name: "", description: "", isActive: true, position: 0 });
        setEditingId(null);
        setIsAdding(false);
        fetchCategories();
      } else {
        error(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      error("เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const handleEdit = (category) => {
    setFormData(category);
    setEditingId(category._id);
    setIsAdding(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("ต้องการลบหมวดหมู่นี้?")) return;

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        success("ลบหมวดหมู่สำเร็จ");
        fetchCategories();
      } else {
        error(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const handleCancel = () => {
    setFormData({ name: "", description: "", isActive: true, position: 0 });
    setEditingId(null);
    setIsAdding(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">จัดการหมวดหมู่</h1>
          <p className="text-slate-600 mt-1">สร้างและแก้ไขหมวดหมู่สินค้า</p>
        </div>
        {!isAdding && (
          <Button onClick={() => setIsAdding(true)} className="gap-2">
            <Plus size={20} /> เพิ่มหมวดหมู่
          </Button>
        )}
      </div>

      {/* Form */}
      {isAdding && (
        <div className="bg-white rounded-2xl p-6 mb-8 border border-slate-200 shadow-sm">
          <h2 className="text-xl font-bold mb-4">
            {editingId ? "แก้ไขหมวดหมู่" : "สร้างหมวดหมู่ใหม่"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                ชื่อหมวดหมู่ *
              </label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="เช่น แอร์เย็น, พัดลม"
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                คำอธิบาย
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="คำอธิบายหมวดหมู่"
                className="rounded-xl"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  ลำดับ
                </label>
                <Input
                  type="number"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: parseInt(e.target.value) })}
                  className="rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  สถานะ
                </label>
                <select
                  value={formData.isActive ? "active" : "inactive"}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.value === "active" })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="active">เปิดใช้งาน</option>
                  <option value="inactive">ปิดใช้งาน</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" className="flex-1">
                {editingId ? "อัปเดต" : "สร้าง"}
              </Button>
              <Button type="button" variant="outline" onClick={handleCancel} className="flex-1">
                ยกเลิก
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Categories List */}
      <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        {categories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">ชื่อ</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">คำอธิบาย</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">ลำดับ</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">สถานะ</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-900">การกระทำ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {categories.map((category) => (
                  <tr key={category._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{category.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 line-clamp-2">
                      {category.description || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{category.position}</td>
                    <td className="px-6 py-4 text-sm">
                      {category.isActive ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                          <Check size={14} /> เปิดใช้งาน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                          <X size={14} /> ปิดใช้งาน
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(category)}
                          className="gap-1"
                        >
                          <Edit2 size={16} /> แก้ไข
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(category._id)}
                          className="gap-1"
                        >
                          <Trash2 size={16} /> ลบ
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-slate-600 mb-4">ยังไม่มีหมวดหมู่</p>
            <Button onClick={() => setIsAdding(true)}>สร้างหมวดหมู่แรก</Button>
          </div>
        )}
      </div>
    </div>
  );
}
