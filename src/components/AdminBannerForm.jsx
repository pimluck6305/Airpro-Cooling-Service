'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, X } from 'lucide-react';

export default function AdminBannerForm({ banner, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(banner || {
    title: '',
    image: '',
    position: 0,
    width: 1920,
    height: 600,
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(banner?.image || '');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      const data = await res.json();
      if (data.success) {
        setFormData(prev => ({ ...prev, image: data.url }));
        setPreview(data.url);
      } else {
        alert('อัปโหลดไม่สำเร็จ: ' + data.error);
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, image: '' }));
    setPreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">ชื่อแบนเนอร์</label>
        <Input
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">รูปภาพแบนเนอร์</label>
        <div className="space-y-3">
          {preview && (
            <div className="relative w-full h-40 bg-gray-100 rounded-lg overflow-hidden">
              <img 
                src={preview} 
                alt="preview" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.error('Image load error:', preview);
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML += '<div class="w-full h-full flex items-center justify-center text-gray-400">ไม่สามารถโหลดรูปภาพ</div>';
                }}
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
              >
                <X size={16} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
              <Upload size={18} />
              <span className="text-sm">{uploading ? 'กำลังอัปโหลด...' : 'เลือกรูปภาพ'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          {formData.image && (
            <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded border border-gray-200">
              <p className="font-medium mb-1">URL: {formData.image}</p>
              <p className="text-gray-400">ไฟล์บันทึกเรียบร้อย</p>
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">ตำแหน่ง</label>
        <Input
          name="position"
          type="number"
          value={formData.position}
          onChange={handleChange}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">ความกว้าง (px)</label>
          <Input
            name="width"
            type="number"
            value={formData.width || 1920}
            onChange={handleChange}
            placeholder="1920"
          />
          <p className="text-xs text-gray-500 mt-1">ขนาดแนะนำ: 1920px</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">ความสูง (px)</label>
          <Input
            name="height"
            type="number"
            value={formData.height || 600}
            onChange={handleChange}
            placeholder="600"
          />
          <p className="text-xs text-gray-500 mt-1">ขนาดแนะนำ: 600px</p>
        </div>
      </div>

      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-blue-800">
          <strong>ขนาดแบนเนอร์แนะนำ:</strong> 1920x600px (Aspect Ratio 16:5)
        </p>
      </div>
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          ยกเลิก
        </Button>
        <Button type="submit" disabled={loading || uploading}>
          {loading ? 'กำลังบันทึก...' : 'บันทึก'}
        </Button>
      </div>
    </form>
  );
}
