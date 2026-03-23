"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    TicketPercent, Copy, CheckCircle, Clock, Loader2, ShoppingBag,
    Package, Heart, User, LogOut, Settings, ChevronRight, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kanit } from 'next/font/google';
import Navbar from "@/components/Navbar";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function CouponsPage() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [copiedId, setCopiedId] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [activeTab, setActiveTab] = useState('active'); // 'active' or 'used'
    const router = useRouter();

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            router.push("/auth/login");
            return;
        }

        const user = JSON.parse(userStr);
        setCurrentUser(user);
        fetchCoupons(user._id || user.id);
    }, [router]);

    const fetchCoupons = async (userId) => {
        try {
            const res = await fetch(`/api/coupons?userId=${userId}`);
            if (res.ok) {
                const data = await res.json();
                // Handle both array and object responses
                const couponList = Array.isArray(data) ? data : (data.data ? data.data : []);
                // Show all coupons (both active and used)
                setCoupons(couponList);
            }
        } catch (error) {
            console.error("Error fetching coupons:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = (code, id) => {
        navigator.clipboard.writeText(code);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("local-storage-update"));
        router.push("/");
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'ไม่มีวันหมดอายุ';
        return new Date(dateStr).toLocaleDateString('th-TH', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    const getGradient = (index, status) => {
        if (status === 'expired' || status === 'used') return "from-slate-400 to-slate-300";
        const gradients = [
            "from-blue-600 to-cyan-500",
            "from-orange-500 to-amber-500",
            "from-emerald-500 to-green-500",
            "from-purple-600 to-pink-500"
        ];
        return gradients[index % gradients.length];
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FBFCFE] pt-32 flex justify-center">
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
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">คูปองส่วนลด</h1>
                        <p className="text-slate-500 mt-1">
                            {coupons.length > 0
                                ? `คุณมี ${coupons.filter(c => c.status === 'active').length} คูปองที่สามารถใช้ได้`
                                : "เก็บโค้ดส่วนลดเพื่อใช้ในการสั่งซื้อครั้งถัดไป"}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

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

                                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-orange-500 shadow-sm"><TicketPercent size={16} /></div>
                                        คูปองของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
                                </button>

                                <button onClick={() => router.push('/my-services')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-indigo-500 transition-colors"><Package size={16} /></div>
                                        บริการของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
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

                    <div className="lg:col-span-9">

                        {coupons.length > 0 ? (
                            <div className="space-y-6">
                                {/* Tabs */}
                                <div className="flex gap-2 border-b border-slate-200">
                                    <button
                                        onClick={() => setActiveTab('active')}
                                        className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${
                                            activeTab === 'active'
                                                ? 'border-blue-600 text-blue-600'
                                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                        }`}
                                    >
                                        ใช้ได้ ({coupons.filter(c => c.status === 'active').length})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('used')}
                                        className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${
                                            activeTab === 'used'
                                                ? 'border-blue-600 text-blue-600'
                                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                        }`}
                                    >
                                        ใช้แล้ว ({coupons.filter(c => c.status === 'used' || c.status === 'expired').length})
                                    </button>
                                </div>

                                {/* Active Coupons */}
                                {activeTab === 'active' && (
                                    <div className="grid gap-4">
                                        {coupons.filter(c => c.status === 'active').length > 0 ? (
                                            coupons.filter(c => c.status === 'active').map((coupon, index) => (
                                                <div key={coupon.id} className={`relative bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col sm:flex-row min-h-[140px] sm:h-40 transition-all hover:shadow-md`}>

                                                    <div className={`sm:w-48 bg-gradient-to-br ${getGradient(index, coupon.status)} text-white flex flex-col items-center justify-center p-6 relative shrink-0`}>
                                                        <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 rounded-full hidden sm:block z-10"></div>
                                                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 rounded-full hidden sm:block z-10"></div>
                                                        <div className="absolute top-0 bottom-0 right-0 border-r-2 border-dashed border-white/30 hidden sm:block"></div>

                                                        <TicketPercent className="mb-2 opacity-90" size={32} />
                                                        <h2 className="text-4xl font-black tracking-tight">{coupon.discount}</h2>
                                                        <span className="text-[10px] bg-white/20 px-3 py-1 rounded-full font-medium mt-2 backdrop-blur-sm tracking-wide">COUPON</span>
                                                    </div>

                                                    <div className="flex-1 p-6 flex flex-col justify-between">
                                                        <div className="flex justify-between items-start gap-4">
                                                            <div>
                                                                <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2">{coupon.title}</h3>
                                                                <p className="text-slate-500 text-sm flex items-center gap-2">
                                                                    <ShoppingBag size={14} />
                                                                    {coupon.minSpend}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-6 sm:mt-0">
                                                            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                                                <Clock size={14} />
                                                                <span>ใช้ได้ถึง {formatDate(coupon.expiry)}</span>
                                                            </div>

                                                            <div className="flex items-center gap-3 self-end sm:self-auto w-full sm:w-auto">
                                                                <div className="flex-1 sm:flex-none bg-slate-50 border-2 border-slate-200 border-dashed rounded-xl px-4 py-2 font-mono font-bold text-slate-600 text-center tracking-wider text-base">
                                                                    {coupon.code}
                                                                </div>
                                                                <Button
                                                                    onClick={() => handleCopy(coupon.code, coupon.id)}
                                                                    className={`transition-all h-11 rounded-xl min-w-[100px] shadow-sm ${copiedId === coupon.id
                                                                        ? 'bg-green-600 hover:bg-green-700 text-white'
                                                                        : 'bg-slate-900 hover:bg-blue-600 text-white'}`}
                                                                >
                                                                    {copiedId === coupon.id ? (
                                                                        <span className="flex items-center gap-1"><CheckCircle size={16} /> คัดลอก</span>
                                                                    ) : (
                                                                        <span className="flex items-center gap-1"><Copy size={16} /> คัดลอก</span>
                                                                    )}
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-8 text-slate-400">ไม่มีคูปองที่ใช้ได้</div>
                                        )}
                                    </div>
                                )}

                                {/* Used Coupons */}
                                {activeTab === 'used' && (
                                    <div className="grid gap-4">
                                        {coupons.filter(c => c.status === 'used' || c.status === 'expired').length > 0 ? (
                                            coupons.filter(c => c.status === 'used' || c.status === 'expired').map((coupon, index) => (
                                                <div key={coupon.id} className={`relative bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col sm:flex-row min-h-[140px] sm:h-40 transition-all opacity-60 grayscale`}>

                                                    <div className={`sm:w-48 bg-gradient-to-br ${getGradient(index, coupon.status)} text-white flex flex-col items-center justify-center p-6 relative shrink-0`}>
                                                        <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 rounded-full hidden sm:block z-10"></div>
                                                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-50 rounded-full hidden sm:block z-10"></div>
                                                        <div className="absolute top-0 bottom-0 right-0 border-r-2 border-dashed border-white/30 hidden sm:block"></div>

                                                        <TicketPercent className="mb-2 opacity-90" size={32} />
                                                        <h2 className="text-4xl font-black tracking-tight">{coupon.discount}</h2>
                                                        <span className="text-[10px] bg-white/20 px-3 py-1 rounded-full font-medium mt-2 backdrop-blur-sm tracking-wide">COUPON</span>
                                                    </div>

                                                    <div className="flex-1 p-6 flex flex-col justify-between">
                                                        <div className="flex justify-between items-start gap-4">
                                                            <div>
                                                                <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2">{coupon.title}</h3>
                                                                <p className="text-slate-500 text-sm flex items-center gap-2">
                                                                    <ShoppingBag size={14} />
                                                                    {coupon.minSpend}
                                                                </p>
                                                            </div>
                                                            <span className="shrink-0 bg-slate-200 text-slate-600 text-[10px] px-3 py-1 rounded-full font-bold uppercase border border-slate-300">
                                                                ✓ {coupon.status === 'used' ? 'ใช้แล้ว' : 'หมดอายุ'}
                                                            </span>
                                                        </div>

                                                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-6 sm:mt-0">
                                                            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                                                <Clock size={14} />
                                                                <span>ใช้ได้ถึง {formatDate(coupon.expiry)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-8 text-slate-400">ยังไม่มีคูปองที่ใช้แล้ว</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[2rem] border border-slate-100 shadow-sm px-4">
                                <div className="w-24 h-24 bg-orange-50 text-orange-400 rounded-full flex items-center justify-center mb-6">
                                    <TicketPercent size={48} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">ยังไม่มีคูปองส่วนลด</h2>
                                <p className="text-slate-500 mb-8 max-w-sm px-4">
                                    คุณยังไม่มีคูปองที่เก็บไว้ ลองไปเลือกดูสินค้าและเก็บโค้ดส่วนลดที่หน้าสินค้าได้เลย
                                </p>
                                <Link href="/">
                                    <Button className="rounded-xl px-8 h-12 bg-slate-900 hover:bg-blue-600 gap-2 shadow-lg shadow-slate-200 transition-all">
                                        <ShoppingBag size={18} /> ไปช้อปปิ้งเลย
                                    </Button>
                                </Link>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}