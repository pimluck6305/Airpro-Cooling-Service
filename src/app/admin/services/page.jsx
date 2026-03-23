'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Modal from '@/components/Modal';
import AdminServiceForm from '@/components/AdminServiceForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, CheckCircle, AlertCircle, Clock } from 'lucide-react';

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    setMounted(true);
    fetchServices();
    fetchBookings();

    // Auto-refresh bookings every 30 seconds
    const interval = setInterval(fetchBookings, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/services', { cache: 'no-store' });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      setServices(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching services:', error);
      setError(error.message);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch('/api/service-bookings', { cache: 'no-store' });
      const data = await res.json();
      setBookings(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleAddService = () => {
    setEditingService(null);
    setShowModal(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setShowModal(true);
  };

  const handleDeleteService = async (id) => {
    if (!confirm('ยืนยันการลบบริการนี้?')) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setServices(services.filter(s => s._id !== id));
      }
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await fetch(`/api/service-bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        fetchBookings();
      } else {
        alert('ไม่สามารถอัปเดตสถานะได้');
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('เกิดข้อผิดพลาด');
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const url = editingService ? `/api/services/${editingService._id}` : '/api/services';
      const method = editingService ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowModal(false);
        fetchServices();
      }
    } catch (error) {
      console.error('Error saving service:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: 'รอการยืนยัน', color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle },
      confirmed: { label: 'ยืนยันแล้ว', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      completed: { label: 'เสร็จสิ้น', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      cancelled: { label: 'ยกเลิก', color: 'bg-red-100 text-red-800', icon: AlertCircle },
    };
    return statusMap[status] || statusMap.pending;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFilteredBookings = () => {
    return bookings.filter((booking) => {
      const bookingDateStr = new Date(booking.bookingDate).toISOString().split('T')[0];
      const matchDate = !filterDate || bookingDateStr === filterDate;
      const matchStatus = !filterStatus || booking.status === filterStatus;
      return matchDate && matchStatus;
    });
  };

  if (!mounted) {
    return null;
  }

  if (loading && services.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (error && services.length === 0) {
    return (
      <div className="p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">เกิดข้อผิดพลาด</p>
          <p>{error}</p>
          <Button onClick={fetchServices} className="mt-4">ลองใหม่</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">จัดการบริการล้าง/ซ่อม</h1>
      
      <Tabs defaultValue="services" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="services">บริการ</TabsTrigger>
          <TabsTrigger value="bookings">ตารางนัด</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">รายการบริการ</h2>
            <Button onClick={handleAddService}>+ เพิ่มบริการ</Button>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>รายการบริการ ({services.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {services.length === 0 ? (
                <p className="text-slate-500">ไม่มีบริการ</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        <th className="text-left p-3">รูปภาพ</th>
                        <th className="text-left p-3">ชื่อบริการ</th>
                        <th className="text-left p-3">ราคา</th>
                        <th className="text-left p-3">คำอธิบาย</th>
                        <th className="text-left p-3">การกระทำ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((service) => (
                        <tr key={service._id} className="border-b hover:bg-gray-50 transition-colors">
                          <td className="p-3">
                            {service.image ? (
                              <div className="relative group">
                                <img 
                                  src={service.image} 
                                  alt={service.name}
                                  className="w-16 h-16 object-cover rounded border border-gray-200 hover:border-blue-400 transition-colors cursor-pointer"
                                  onError={(e) => {
                                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"%3E%3Crect fill="%23f3f4f6" width="64" height="64"/%3E%3Ctext x="50%25" y="50%25" font-size="12" fill="%239ca3af" text-anchor="middle" dy=".3em"%3EError%3C/text%3E%3C/svg%3E';
                                  }}
                                />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 rounded transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                  <span className="text-white text-xs font-medium">ดูรูป</span>
                                </div>
                              </div>
                            ) : (
                              <div className="w-16 h-16 bg-gray-200 rounded border border-gray-300 flex items-center justify-center text-xs text-gray-500 font-medium">
                                ไม่มีรูป
                              </div>
                            )}
                          </td>
                          <td className="p-3 font-medium">{service.name}</td>
                          <td className="p-3 text-blue-600 font-semibold">฿{service.price?.toLocaleString()}</td>
                          <td className="p-3 text-gray-600 max-w-xs truncate">{service.description || '-'}</td>
                          <td className="p-3 space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditService(service)}
                            >
                              แก้ไข
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteService(service._id)}
                            >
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
        </TabsContent>

        <TabsContent value="bookings" className="space-y-4">
          <div className="mb-8 flex justify-between items-center">
            <h2 className="text-2xl font-bold">ตารางนัดหมาย</h2>
            <Button onClick={fetchBookings} variant="outline">
              🔄 รีเฟรช
            </Button>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">ตัวกรอง</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">กรองตามวันที่</label>
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">กรองตามสถานะ</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">ทั้งหมด</option>
                    <option value="pending">รอการยืนยัน</option>
                    <option value="confirmed">ยืนยันแล้ว</option>
                    <option value="completed">เสร็จสิ้น</option>
                    <option value="cancelled">ยกเลิก</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setFilterDate('');
                      setFilterStatus('');
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    ล้างตัวกรอง
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {bookingsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>กำลังโหลดข้อมูล...</p>
              </div>
            </div>
          ) : bookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">ยังไม่มีการจองบริการ</p>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto">
              <div className="mb-4 text-sm text-slate-600">
                แสดง {getFilteredBookings().length} รายการจาก {bookings.length} รายการทั้งหมด
              </div>
              <table className="w-full bg-white rounded-lg shadow-sm border border-slate-100">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left p-3">ชื่อบริการ</th>
                    <th className="text-left p-3">ชื่อผู้จอง</th>
                    <th className="text-left p-3">อีเมล</th>
                    <th className="text-left p-3">วันที่และเวลา</th>
                    <th className="text-left p-3">ราคา</th>
                    <th className="text-left p-3">สถานะ</th>
                    <th className="text-left p-3">หมายเหตุ</th>
                    <th className="text-left p-3">การกระทำ</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredBookings().length === 0 ? (
                    <tr>
                      <td colSpan="8" className="p-8 text-center text-slate-500">
                        ไม่พบข้อมูลที่ตรงกับตัวกรอง
                      </td>
                    </tr>
                  ) : (
                    getFilteredBookings().map((booking) => {
                      const statusInfo = getStatusBadge(booking.status);
                      const StatusIcon = statusInfo.icon;
                      // Use serviceId data if available, fallback to serviceName/servicePrice
                      const serviceName = booking.serviceId?.name || booking.serviceName || 'ไม่ระบุ';
                      const servicePrice = booking.serviceId?.price || booking.servicePrice || 0;
                      const userName = booking.userId?.name || 'ไม่ระบุ';
                      const userEmail = booking.userId?.email || '-';
                      
                      return (
                        <tr key={booking._id} className="border-b hover:bg-gray-50 transition-colors">
                          <td className="p-3 font-medium">{serviceName}</td>
                          <td className="p-3">{userName}</td>
                          <td className="p-3 text-sm">{userEmail}</td>
                          <td className="p-3 text-sm">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} className="text-blue-600" />
                              {formatDate(booking.bookingDate)} เวลา {booking.bookingTime || '-'}
                            </div>
                          </td>
                          <td className="p-3 text-blue-600 font-semibold">฿{Number(servicePrice).toLocaleString()}</td>
                          <td className="p-3">
                            <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit ${statusInfo.color}`}>
                              <StatusIcon size={14} />
                              {statusInfo.label}
                            </div>
                          </td>
                          <td className="p-3 text-sm text-gray-600 max-w-xs truncate">{booking.notes || '-'}</td>
                          <td className="p-3 space-x-1">
                            <select
                              value={booking.status}
                              onChange={(e) => handleUpdateBookingStatus(booking._id, e.target.value)}
                              className="px-2 py-1 text-xs border border-gray-300 rounded bg-white hover:border-blue-400 transition-colors cursor-pointer"
                            >
                              <option value="pending">รอการยืนยัน</option>
                              <option value="confirmed">ยืนยันแล้ว</option>
                              <option value="completed">เสร็จสิ้น</option>
                              <option value="cancelled">ยกเลิก</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Modal
        isOpen={showModal}
        title={editingService ? 'แก้ไขบริการ' : 'เพิ่มบริการ'}
        onClose={() => setShowModal(false)}
      >
        <AdminServiceForm
          service={editingService}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
}
