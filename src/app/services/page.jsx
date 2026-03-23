'use client';

import { useEffect, useState } from 'react';
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Kanit } from 'next/font/google';
import { Wrench, Sparkles, Calendar, Clock } from "lucide-react";
import Link from "next/link";
import Modal from "@/components/Modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/services', { cache: 'no-store' });
      const data = await res.json();
      setServices(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingClick = (service) => {
    if (!currentUser) {
      alert('กรุณาเข้าสู่ระบบก่อน');
      return;
    }
    setSelectedService(service);
    setShowBookingModal(true);
  };

  const handleSubmitBooking = async () => {
    if (!bookingDate) {
      alert('กรุณาเลือกวันที่ต้องการจองบริการ');
      return;
    }
    if (!bookingTime) {
      alert('กรุณาระบุเวลาที่ต้องการจองบริการ');
      return;
    }

    setBookingLoading(true);
    try {
      const res = await fetch('/api/service-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser._id,
          serviceId: selectedService._id,
          bookingDate: bookingDate,
          bookingTime: bookingTime,
          notes: bookingNotes,
        }),
      });

      if (res.ok) {
        alert('จองบริการสำเร็จ!');
        setShowBookingModal(false);
        setBookingDate('');
        setBookingTime('');
        setBookingNotes('');
        setSelectedService(null);
      } else {
        const data = await res.json();
        alert('จองบริการไม่สำเร็จ: ' + (data.error || 'ไม่ทราบสาเหตุ'));
      }
    } catch (error) {
      console.error('Error booking service:', error);
      alert('เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen bg-[#F8FAFC] ${kanit.className}`}>
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#F8FAFC] ${kanit.className} pb-20`}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 lg:pt-36">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={14} />
            <span>Professional Services</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 leading-tight mb-4">
            บริการดูแลเครื่องปรับอากาศ
          </h1>
          <p className="text-slate-500 font-light max-w-2xl text-lg mx-auto">
            ทีมช่างมืออาชีพพร้อมให้บริการ ล้าง ซ่อม ติดตั้ง
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.length > 0 ? (
            services.map((service) => (
              <div key={service._id} className="bg-white rounded-[2rem] p-8 shadow-sm hover:shadow-xl border border-slate-100 flex flex-col h-full transition-all duration-300">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center border border-blue-100">
                    {service.image ? (
                      <img src={service.image} alt={service.name} className="w-full h-full object-cover rounded-2xl" />
                    ) : (
                      <Wrench size={28} />
                    )}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-slate-900 mb-4">
                  {service.name}
                </h3>

                <div className="space-y-3 mb-8 flex-grow">
                  <p className="text-slate-600 text-sm">{service.description}</p>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-50">
                  <div className="flex flex-col gap-1 mb-5">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">ราคาเริ่มต้น</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900">
                        {Number(service.price).toLocaleString()}
                      </span>
                      <span className="text-sm font-medium text-slate-500">บาท</span>
                    </div>
                  </div>

                  <Button 
                    onClick={() => handleBookingClick(service)}
                    className="w-full h-12 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold text-base transition-all"
                  >
                    จองคิวบริการ
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-24 text-center">
              <div className="inline-flex p-4 bg-white rounded-full shadow-sm mb-4 border border-slate-100">
                <Wrench className="text-slate-300" size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">ยังไม่มีข้อมูลบริการ</h3>
              <p className="text-slate-500">กรุณาเพิ่มสินค้าหมวด Service ในระบบจัดการหลังบ้าน</p>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={showBookingModal}
        title={`จองบริการ: ${selectedService?.name}`}
        onClose={() => setShowBookingModal(false)}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">วันที่ต้องการจองบริการ</label>
            <Input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">เวลาที่ต้องการจองบริการ</label>
            <Input
              type="time"
              value={bookingTime}
              onChange={(e) => setBookingTime(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">หมายเหตุเพิ่มเติม (ไม่บังคับ)</label>
            <Textarea
              value={bookingNotes}
              onChange={(e) => setBookingNotes(e.target.value)}
              placeholder="เช่น ปัญหาที่เกิดขึ้น หรือคำขอพิเศษ"
            />
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-slate-600">
              <strong>บริการ:</strong> {selectedService?.name}
            </p>
            <p className="text-sm text-slate-600">
              <strong>ราคา:</strong> ฿{Number(selectedService?.price).toLocaleString()}
            </p>
            <p className="text-sm text-slate-600">
              <strong>วันที่:</strong> {bookingDate ? new Date(bookingDate).toLocaleDateString('th-TH') : '-'}
            </p>
            <p className="text-sm text-slate-600">
              <strong>เวลา:</strong> {bookingTime || '-'}
            </p>
          </div>
          <div className="flex gap-2 justify-end">
            <Button 
              variant="outline" 
              onClick={() => setShowBookingModal(false)}
            >
              ยกเลิก
            </Button>
            <Button 
              onClick={handleSubmitBooking}
              disabled={bookingLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {bookingLoading ? 'กำลังจอง...' : 'ยืนยันการจอง'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
