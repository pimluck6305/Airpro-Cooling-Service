'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Kanit } from 'next/font/google';
import { Wrench, Calendar, Clock, CheckCircle, AlertCircle, Package, Heart, TicketPercent, LogOut, Settings, ChevronRight, MessageSquare, Loader2 } from "lucide-react";
import Link from "next/link";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function MyServicesPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/auth/login');
      return;
    }
    const user = JSON.parse(userStr);
    setCurrentUser(user);
    fetchBookings(user._id);
  }, [router]);

  const fetchBookings = async (userId) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/service-bookings?userId=${userId}`, { cache: 'no-store' });
      const data = await res.json();
      setBookings(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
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
      month: 'long',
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

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('local-storage-update'));
    router.push('/');
  };

  if (loading) {
    return (
      <div className={`min-h-screen bg-[#FBFCFE] pt-32 flex justify-center ${kanit.className}`}>
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#FBFCFE] font-sans pb-20 ${kanit.className}`}>
      <Navbar />

      <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">บริการของฉัน</h1>
            <p className="text-slate-500 mt-1">ดูรายการจองบริการทั้งหมดของคุณ</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden hidden lg:block">
              <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>
              <div className="relative flex flex-col items-center mt-4">
                <div className="w-20 h-20 mb-3 rounded-full p-1 bg-white shadow-sm">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-slate-300 text-xl font-bold border border-slate-100">
                    {currentUser?.avatar ? (
                      <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : "US"
                    )}
                  </div>
                </div>
                <h2 className="font-bold text-slate-900 text-base">{currentUser?.name}</h2>
                <p className="text-slate-500 text-xs mb-2">{currentUser?.email}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-2">
              <div className="space-y-1">
                <button onClick={() => router.push('/profile')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Settings size={16} /></div>
                    ข้อมูลส่วนตัว
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button onClick={() => router.push('/orders-history')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Package size={16} /></div>
                    ประวัติการสั่งซื้อ
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button onClick={() => router.push('/wishlist')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-rose-500 transition-colors"><Heart size={16} /></div>
                    สินค้าที่ถูกใจ
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button onClick={() => router.push('/coupons')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-orange-500 transition-colors"><TicketPercent size={16} /></div>
                    คูปองของฉัน
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>

                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-indigo-500 shadow-sm"><Wrench size={16} /></div>
                    บริการของฉัน
                  </div>
                  <ChevronRight size={16} className="text-slate-400" />
                </button>

                <button onClick={() => router.push('/my-messages')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-purple-500 transition-colors"><MessageSquare size={16} /></div>
                    ข้อความ
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                </button>
              </div>

              <div className="h-px bg-slate-100 my-2 mx-4"></div>

              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 hover:bg-red-50 font-medium text-sm transition-colors">
                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500"><LogOut size={16} /></div>
                ออกจากระบบ
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">

            {bookings.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-24 text-center">
                  <div className="inline-flex p-4 bg-slate-100 rounded-full mb-4">
                    <Wrench className="text-slate-400" size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">ยังไม่มีการจองบริการ</h3>
                  <p className="text-slate-500 mb-6">คุณยังไม่ได้จองบริการใดๆ</p>
                  <Link href="/services">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      ไปจองบริการ
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <>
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {getFilteredBookings().length === 0 ? (
                    <div className="col-span-full py-12 text-center">
                      <p className="text-slate-500">ไม่พบข้อมูลที่ตรงกับตัวกรอง</p>
                    </div>
                  ) : (
                    getFilteredBookings().map((booking) => {
                      const statusInfo = getStatusBadge(booking.status);
                      const StatusIcon = statusInfo.icon;
                      const serviceName = booking.serviceId?.name || booking.serviceName || 'ไม่ระบุ';
                      const servicePrice = booking.serviceId?.price || booking.servicePrice || 0;
                      
                      return (
                        <Card key={booking._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <CardTitle className="text-lg">{serviceName}</CardTitle>
                                <p className="text-sm text-slate-500 mt-1">
                                  ฿{Number(servicePrice).toLocaleString()}
                                </p>
                              </div>
                              <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusInfo.color}`}>
                                <StatusIcon size={14} />
                                {statusInfo.label}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center gap-3 text-sm">
                              <Calendar size={16} className="text-blue-600 flex-shrink-0" />
                              <div>
                                <p className="text-slate-500">วันที่และเวลาจองบริการ</p>
                                <p className="font-semibold text-slate-900">
                                  {formatDate(booking.bookingDate)} เวลา {booking.bookingTime || '-'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-sm">
                              <Clock size={16} className="text-slate-400 flex-shrink-0" />
                              <div>
                                <p className="text-slate-500">วันที่จองเมื่อ</p>
                                <p className="font-semibold text-slate-900">
                                  {formatDate(booking.createdAt)}
                                </p>
                              </div>
                            </div>

                            {booking.notes && (
                              <div className="bg-slate-50 p-3 rounded-lg">
                                <p className="text-xs text-slate-500 mb-1">หมายเหตุ</p>
                                <p className="text-sm text-slate-700">{booking.notes}</p>
                              </div>
                            )}

                            <div className="pt-4 border-t border-slate-100">
                              <Link href="/contact">
                                <Button variant="outline" className="w-full">
                                  ติดต่อเรา
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
