"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    User, MapPin, LogOut, Loader2, Plus, Trash2, Star, Camera,
    Package, Heart, TicketPercent, Settings, ChevronRight, MessageSquare, FileText
} from "lucide-react";

export default function ProfilePage() {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
    const [invoiceForm, setInvoiceForm] = useState({
        companyName: "", taxId: "", address: "", phone: "", email: ""
    });
    const [newAddress, setNewAddress] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [isSavingInvoice, setIsSavingInvoice] = useState(false);
    const [uploading, setUploading] = useState(false);

    const fetchData = async () => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            router.push("/auth/login");
            return;
        }
        const localUser = JSON.parse(userStr);
        const userId = localUser._id || localUser.id;

        try {
            const profileRes = await fetch(`/api/user/profile?userId=${userId}`);
            const profileData = await profileRes.json();

            if (profileRes.ok) {
                const userData = profileData.user || profileData;
                const addressesData = profileData.addresses || userData.addresses || [];

                setUser(userData);

                const sortedAddresses = addressesData.sort((a, b) => b.is_default - a.is_default);
                setAddresses(sortedAddresses);

                setFormData({
                    name: userData.name || "",
                    email: userData.email || "",
                    phone: userData.phone || ""
                });

                if (userData.invoiceProfile) {
                    setInvoiceForm({
                        companyName: userData.invoiceProfile.companyName || "",
                        taxId: userData.invoiceProfile.taxId || "",
                        address: userData.invoiceProfile.address || "",
                        phone: userData.invoiceProfile.phone || "",
                        email: userData.invoiceProfile.email || "",
                    });
                }
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch("/api/user/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user._id || user.id, ...formData }),
            });

            if (res.ok) {
                const updatedUser = { ...user, ...formData };
                setUser(updatedUser);
                const oldLocalUser = JSON.parse(localStorage.getItem("user") || "{}");
                localStorage.setItem("user", JSON.stringify({ ...oldLocalUser, ...formData }));
                window.dispatchEvent(new Event("local-storage-update"));
                alert("บันทึกข้อมูลเรียบร้อย");
            }
        } catch (error) { console.error(error); }
        finally { setIsSaving(false); }
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const uploadFormData = new FormData();
        uploadFormData.append("file", file);
        uploadFormData.append("userId", user._id || user.id);

        try {
            const res = await fetch("/api/user/upload-avatar", {
                method: "POST",
                body: uploadFormData,
            });
            const data = await res.json();

            if (res.ok) {
                const updatedUser = { ...user, avatar: data.url };
                setUser(updatedUser);
                const oldLocalUser = JSON.parse(localStorage.getItem("user") || "{}");
                localStorage.setItem("user", JSON.stringify({ ...oldLocalUser, avatar: data.url }));
                window.dispatchEvent(new Event("local-storage-update"));
            } else {
                alert(data.error || "อัปโหลดไม่สำเร็จ");
            }
        } catch (error) {
            console.error("Upload failed", error);
        } finally { setUploading(false); }
    };

    const handleAddAddress = async () => {
        if (!newAddress.trim()) return alert("กรุณากรอกที่อยู่");
        try {
            const res = await fetch("/api/user/addresses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user._id || user.id, details: newAddress })
            });
            if (res.ok) { setNewAddress(""); await fetchData(); }
        } catch (error) { console.error(error); }
    };

    const handleSetDefault = async (addressId) => {
        try {
            const res = await fetch("/api/user/addresses", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user._id || user.id, addressId })
            });
            if (res.ok) await fetchData();
        } catch (error) { console.error(error); }
    };

    const handleDeleteAddress = async (id) => {
        if (!confirm("ต้องการลบที่อยู่นี้?")) return;
        try {
            await fetch(`/api/user/addresses?id=${id}`, { method: "DELETE" });
            await fetchData();
        } catch (error) { console.error(error); }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("local-storage-update"));
        router.push("/");
    };

    if (loading) return <div className="min-h-screen bg-[#FBFCFE] pt-32 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

    return (
        <div className="min-h-screen bg-[#FBFCFE] font-sans pb-20">
            <Navbar />

            <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">ตั้งค่าบัญชี</h1>
                        <p className="text-slate-500 mt-1">จัดการข้อมูลส่วนตัวและที่อยู่จัดส่งของคุณ</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    <div className="lg:col-span-3 space-y-6">

                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>

                            <div className="relative flex flex-col items-center">
                                <div className="relative w-24 h-24 mb-3 group">
                                    <div className="w-full h-full bg-white rounded-full p-1 shadow-md">
                                        <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-slate-300 text-2xl font-bold border border-slate-100 relative">
                                            {user?.avatar ? (
                                                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                user?.name ? user.name.substring(0, 2).toUpperCase() : "US"
                                            )}

                                            {uploading && (
                                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                                                    <Loader2 className="animate-spin text-white" size={20} />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <label className="absolute bottom-0 right-0 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-blue-600 transition-colors z-20">
                                        <Camera size={14} />
                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} disabled={uploading} />
                                    </label>
                                </div>

                                <h2 className="font-bold text-slate-900 text-lg">{user?.name}</h2>
                                <p className="text-slate-500 text-sm mb-3">{user?.email}</p>
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider border border-blue-100">
                                    {user?.role === 'admin' ? 'Administrator' : 'Member'}
                                </span>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-2">
                            <div className="space-y-1">
                                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-700 shadow-sm"><Settings size={16} /></div>
                                        ข้อมูลส่วนตัว
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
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

                    <div className="lg:col-span-9 space-y-8">

                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-1 bg-blue-500 rounded-full"></div>
                                <h2 className="text-lg font-bold text-slate-900">แก้ไขข้อมูลส่วนตัว</h2>
                            </div>

                            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                                <form onSubmit={handleUpdateProfile} className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">ชื่อ - นามสกุล</label>
                                            <Input
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">เบอร์โทรศัพท์</label>
                                            <Input
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl transition-all"
                                                placeholder="08x-xxx-xxxx"
                                            />
                                        </div>
                                        <div className="space-y-1.5 md:col-span-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">อีเมล</label>
                                            <Input
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100 rounded-xl transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="pt-2 flex justify-end">
                                        <Button type="submit" disabled={isSaving} className="bg-slate-900 hover:bg-blue-600 text-white rounded-xl px-8 h-12 shadow-lg shadow-slate-200 transition-all">
                                            {isSaving ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
                                            บันทึกการเปลี่ยนแปลง
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </section>

                        {/* Invoice Profile Section */}
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-1 bg-emerald-500 rounded-full"></div>
                                <h2 className="text-lg font-bold text-slate-900">ข้อมูลสำหรับใบกำกับภาษี / ใบเสร็จ</h2>
                            </div>

                            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                                <div className="flex items-center gap-2 mb-5 text-slate-500 text-sm">
                                    <FileText size={16} className="text-emerald-500" />
                                    <span>ข้อมูลนี้จะถูกนำไปใช้อัตโนมัติเมื่อเลือกออกใบกำกับภาษีในหน้าชำระเงิน</span>
                                </div>
                                <form onSubmit={async (e) => {
                                    e.preventDefault();
                                    setIsSavingInvoice(true);
                                    try {
                                        const res = await fetch("/api/user/profile", {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ userId: user._id || user.id, invoiceProfile: invoiceForm }),
                                        });
                                        if (res.ok) alert("บันทึกข้อมูลใบกำกับภาษีเรียบร้อย");
                                        else alert("บันทึกไม่สำเร็จ");
                                    } catch (error) { console.error(error); alert("เกิดข้อผิดพลาด"); }
                                    finally { setIsSavingInvoice(false); }
                                }} className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">ชื่อลูกค้า / บริษัท</label>
                                            <Input
                                                value={invoiceForm.companyName}
                                                onChange={(e) => setInvoiceForm({ ...invoiceForm, companyName: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-emerald-100 rounded-xl transition-all"
                                                placeholder="ชื่อบุคคลหรือชื่อบริษัท"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">เลขประจำตัวผู้เสียภาษี</label>
                                            <Input
                                                value={invoiceForm.taxId}
                                                onChange={(e) => setInvoiceForm({ ...invoiceForm, taxId: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-emerald-100 rounded-xl transition-all"
                                                placeholder="เช่น 1234567890123"
                                            />
                                        </div>
                                        <div className="space-y-1.5 md:col-span-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">ที่อยู่</label>
                                            <Input
                                                value={invoiceForm.address}
                                                onChange={(e) => setInvoiceForm({ ...invoiceForm, address: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-emerald-100 rounded-xl transition-all"
                                                placeholder="ที่อยู่สำหรับออกใบกำกับภาษี"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">เบอร์โทรศัพท์</label>
                                            <Input
                                                value={invoiceForm.phone}
                                                onChange={(e) => setInvoiceForm({ ...invoiceForm, phone: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-emerald-100 rounded-xl transition-all"
                                                placeholder="08x-xxx-xxxx"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">อีเมล</label>
                                            <Input
                                                value={invoiceForm.email}
                                                onChange={(e) => setInvoiceForm({ ...invoiceForm, email: e.target.value })}
                                                className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-emerald-100 rounded-xl transition-all"
                                                placeholder="email@example.com"
                                            />
                                        </div>
                                    </div>
                                    <div className="pt-2 flex justify-end">
                                        <Button type="submit" disabled={isSavingInvoice} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-8 h-12 shadow-lg shadow-emerald-200 transition-all">
                                            {isSavingInvoice ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
                                            บันทึกข้อมูลใบกำกับภาษี
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </section>

                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-1 bg-rose-500 rounded-full"></div>
                                <h2 className="text-lg font-bold text-slate-900">สมุดที่อยู่</h2>
                            </div>

                            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                                <div className="flex gap-3">
                                    <Input
                                        value={newAddress}
                                        onChange={(e) => setNewAddress(e.target.value)}
                                        placeholder="เพิ่มที่อยู่ใหม่ (บ้านเลขที่, ถนน, แขวง/ตำบล...)"
                                        className="h-12 bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-rose-100 rounded-xl transition-all"
                                    />
                                    <Button onClick={handleAddAddress} className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 px-5 shadow-lg shadow-rose-200 aspect-square md:aspect-auto md:w-auto flex items-center justify-center">
                                        <Plus size={24} className="md:mr-2" /> <span className="hidden md:inline font-bold">เพิ่ม</span>
                                    </Button>
                                </div>

                                <div className="space-y-3">
                                    {addresses.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
                                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-3">
                                                <MapPin size={24} />
                                            </div>
                                            <p className="text-slate-400 text-sm font-medium">ยังไม่มีที่อยู่ที่บันทึกไว้</p>
                                        </div>
                                    ) : (
                                        addresses.map((addr) => (
                                            <div key={addr.id} className={`group flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl border transition-all duration-200 ${addr.is_default ? 'bg-blue-50/30 border-blue-200 ring-1 ring-blue-100' : 'bg-white border-slate-100 hover:border-slate-300'}`}>

                                                <div className="flex gap-4 items-start mb-4 md:mb-0">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${addr.is_default ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                                                        {addr.is_default ? <Star size={18} fill="currentColor" /> : <MapPin size={18} />}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <span className={`text-sm font-bold ${addr.is_default ? 'text-blue-700' : 'text-slate-900'}`}>
                                                                {addr.is_default ? 'ที่อยู่หลัก (Default)' : 'ที่อยู่จัดส่ง'}
                                                            </span>
                                                            {!addr.is_default && (
                                                                <button onClick={() => handleSetDefault(addr.id)} className="text-[10px] font-bold text-blue-500 hover:underline cursor-pointer">
                                                                    ตั้งเป็นค่าเริ่มต้น
                                                                </button>
                                                            )}
                                                        </div>
                                                        <p className="text-slate-600 text-sm leading-relaxed">{addr.details}</p>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => handleDeleteAddress(addr.id)}
                                                    className="self-end md:self-center text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all"
                                                    title="ลบที่อยู่"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    );
}