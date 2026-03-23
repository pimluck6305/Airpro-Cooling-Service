"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    ShoppingBag, Trash2, Plus, Minus, ArrowRight, Ticket,
    ShieldCheck, Loader2, Check, X, MapPin, Phone, Star, PlusCircle, ChevronDown,
    Settings, Package, Heart, TicketPercent, LogOut, ChevronRight, MessageSquare
} from "lucide-react";
import InvoiceOptions from "@/components/InvoiceOptions";
import { Kanit } from 'next/font/google';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function CartPage() {
    const router = useRouter();
    const [cartItems, setCartItems] = useState([]);
    const [selectedItems, setSelectedItems] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState(null);
    const [isLocalCart, setIsLocalCart] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    const [myCoupons, setMyCoupons] = useState([]);
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const [couponInput, setCouponInput] = useState("");
    const [showCouponList, setShowCouponList] = useState(false);

    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
    const [newAddressDetails, setNewAddressDetails] = useState("");

    const [isCheckingOut, setIsCheckingOut] = useState(false);

    // Shipping & Services
    const [shippingMethods, setShippingMethods] = useState([]);
    const [selectedShipping, setSelectedShipping] = useState(null);
    const [availableServices, setAvailableServices] = useState([]);
    const [selectedServices, setSelectedServices] = useState([]);

    // Invoice / Receipt
    const [invoiceData, setInvoiceData] = useState({ issueInvoice: false, issueReceipt: false });
    const [invoiceProfile, setInvoiceProfile] = useState(null);

    const fetchData = async () => {
        const userStr = localStorage.getItem("user");
        
        if (!userStr) {
            const localCart = JSON.parse(localStorage.getItem("localCart") || "[]");
            setCartItems(localCart);
            setIsLocalCart(true);
            setLoading(false);
            return;
        }

        const user = JSON.parse(userStr);
        setCurrentUser(user);
        setUserId(user._id || user.id);
        setIsLocalCart(false);

        try {
            const userId = user._id || user.id;
            const cartRes = await fetch(`/api/cart?userId=${userId}`);
            const cartData = await cartRes.json();
            setCartItems(Array.isArray(cartData) ? cartData : []);

            const couponRes = await fetch(`/api/coupons?userId=${userId}`);
            if (couponRes.ok) {
                const promotions = await couponRes.json();
                const formattedCoupons = (Array.isArray(promotions) ? promotions : []).map(p => ({
                    id: p.id,
                    code: p.code,
                    description: p.title,
                    discount_value: parseFloat(p.discount.replace(/[%฿]/g, '')),
                    discount_type: p.discount.includes('%') ? 'PERCENT' : 'FIXED',
                    is_used: p.status === 'expired' || p.status === 'used' ? 1 : 0,
                    status: p.status
                }));
                setMyCoupons(formattedCoupons);
            }

            const addressRes = await fetch(`/api/user/address?userId=${userId}`);
            if (addressRes.ok) {
                const data = await addressRes.json();
                setSavedAddresses(data.addresses || []);
                if (!phone) setPhone(data.phone || "");

                if (!selectedAddressId && data.addresses && data.addresses.length > 0) {
                    const defaultAddr = data.addresses.find(a => a.is_default) || data.addresses[0];
                    handleSelectAddress(defaultAddr);
                } else if (!selectedAddressId && data.addresses?.length === 0) {
                    setIsAddingNewAddress(true);
                }
            }

            // Fetch invoice profile
            const profileRes = await fetch(`/api/user/profile?userId=${userId}`);
            if (profileRes.ok) {
                const profileData = await profileRes.json();
                const userData = profileData.user || profileData;
                if (userData.invoiceProfile) {
                    setInvoiceProfile(userData.invoiceProfile);
                }
            }

        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        fetchSettings();
    }, []);

    const updateQuantity = async (itemId, currentQty, change, maxStock) => {
        const newQty = currentQty + change;
        if (newQty < 1) return;
        if (newQty > maxStock) { 
            alert(`สินค้ามีจำกัด ${maxStock} ชิ้น`); 
            return; 
        }
        
        const updatedItems = cartItems.map(item => item.id === itemId ? { ...item, quantity: newQty } : item);
        setCartItems(updatedItems);
        
        if (isLocalCart) {
            localStorage.setItem("localCart", JSON.stringify(updatedItems));
            window.dispatchEvent(new Event("cart-updated"));
        } else {
            try { 
                const res = await fetch("/api/cart", { 
                    method: "PUT", 
                    headers: { "Content-Type": "application/json" }, 
                    body: JSON.stringify({ cartItemId: itemId, quantity: newQty }) 
                });
                if (!res.ok) {
                    const errorData = await res.json();
                    alert(errorData.error || "ไม่สามารถอัปเดตจำนวนได้");
                    setCartItems(cartItems);
                }
            } catch (error) { 
                alert("เกิดข้อผิดพลาดในการเชื่อมต่อ");
                setCartItems(cartItems);
            }
        }
    };

    const removeItem = async (itemId) => {
        if (!confirm("ลบสินค้านี้?")) return;
        
        const updatedItems = cartItems.filter(item => item.id !== itemId);
        setCartItems(updatedItems);
        setSelectedItems(prev => {
            const newSet = new Set(prev);
            newSet.delete(itemId);
            return newSet;
        });
        
        if (isLocalCart) {
            localStorage.setItem("localCart", JSON.stringify(updatedItems));
            window.dispatchEvent(new Event("cart-updated"));
        } else {
            try { await fetch(`/api/cart?id=${itemId}`, { method: "DELETE" }); } catch (error) { }
        }
    };

    const toggleItemSelection = (itemId) => {
        setSelectedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            } else {
                newSet.add(itemId);
            }
            return newSet;
        });
    };

    const toggleSelectAll = () => {
        if (selectedItems.size === cartItems.length) {
            setSelectedItems(new Set());
        } else {
            setSelectedItems(new Set(cartItems.map(item => item.id)));
        }
    };

    const handleSelectCoupon = (coupon) => {
        if (selectedCoupon?.id === coupon.id) {
            setSelectedCoupon(null);
            setCouponInput("");
        } else {
            setSelectedCoupon(coupon);
            setCouponInput(coupon.code);
            setShowCouponList(false);
        }
    };

    const handleSelectAddress = (addr) => {
        setSelectedAddressId(addr.id);
        setAddress(addr.details);
        setIsAddingNewAddress(false);
    };

    const handleSaveNewAddress = async () => {
        if (!newAddressDetails.trim()) return alert("กรุณากรอกรายละเอียดที่อยู่");
        try {
            const res = await fetch("/api/user/address", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, details: newAddressDetails, label: "ที่อยู่ใหม่" })
            });
            if (res.ok) {
                await fetchData();
                setNewAddressDetails("");
                setIsAddingNewAddress(false);
            }
        } catch (error) { alert("บันทึกไม่สำเร็จ"); }
    };

    const handleDeleteAddress = async (e, id) => {
        e.stopPropagation();
        if (!confirm("ต้องการลบที่อยู่นี้?")) return;
        try {
            await fetch(`/api/user/address?id=${id}&userId=${userId}`, { method: "DELETE" });
            setSavedAddresses(prev => prev.filter(addr => addr.id !== id));
            if (selectedAddressId === id) {
                setSelectedAddressId(null);
                setAddress("");
            }
        } catch (error) { alert("ลบไม่สำเร็จ"); }
    };

    const handleCheckout = async () => {
        if (selectedItems.size === 0) {
            alert("กรุณาเลือกสินค้าที่ต้องการชำระ");
            return;
        }

        if (!isLocalCart && (!address.trim() || !phone.trim())) {
            alert("กรุณาระบุที่อยู่และเบอร์โทรศัพท์");
            return;
        }

        if (isLocalCart) {
            alert("กรุณาเข้าสู่ระบบเพื่อชำระเงิน");
            router.push("/auth/login");
            return;
        }

        setIsCheckingOut(true);

        const selectedCheckoutItems = cartItems
            .filter(item => selectedItems.has(item.id))
            .map(item => ({
                ...item,
                id: item.product_id || item.id, 
            }));

        let selectedSubtotal = selectedCheckoutItems.reduce((sum, item) => sum + ((item.sale_price || item.price) * item.quantity), 0);
        let selectedDiscountAmount = 0;
        if (selectedCoupon) {
            const val = parseFloat(selectedCoupon.discount_value);
            selectedDiscountAmount = selectedCoupon.discount_type === 'PERCENT' ? selectedSubtotal * (val / 100) : val;
            if (selectedDiscountAmount > selectedSubtotal) selectedDiscountAmount = selectedSubtotal;
        }
        const selectedShippingCost = selectedShipping ? (selectedShipping.basePrice || 0) : 0;
        const selectedServicesCost = selectedServices.reduce((sum, s) => sum + (s.price || 0), 0);
        const selectedTotal = selectedSubtotal - selectedDiscountAmount + selectedShippingCost + selectedServicesCost;

        try {
            const res = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    total: selectedTotal,
                    items: selectedCheckoutItems,
                    address,
                    phone,
                    couponId: selectedCoupon?.id,
                    shippingMethod: selectedShipping,
                    shippingCost: selectedShippingCost,
                    services: selectedServices,
                    issueInvoice: invoiceData.issueInvoice,
                    issueReceipt: invoiceData.issueReceipt,
                    invoiceCustomerName: invoiceData.customerName,
                    invoiceCustomerEmail: invoiceData.customerEmail,
                    invoiceCustomerPhone: invoiceData.customerPhone,
                    invoiceCustomerAddress: invoiceData.customerAddress,
                    invoiceCustomerTaxId: invoiceData.customerTaxId,
                })
            });
            const result = await res.json();
            if (res.ok) router.push(`/payment?orderId=${result.orderId}&amount=${selectedTotal}`);
            else { alert(result.error || "Error"); setIsCheckingOut(false); }
        } catch (error) { alert("Connection Error"); setIsCheckingOut(false); }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("local-storage-update"));
        router.push("/");
    };

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();
            if (data.success) {
                const methods = (data.data.shippingMethods || []).filter(m => m.isActive);
                setShippingMethods(methods);
                if (methods.length > 0) setSelectedShipping(methods[0]);
                const services = (data.data.services || []).filter(s => s.isActive);
                setAvailableServices(services);
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        }
    };

    const toggleService = (service) => {
        setSelectedServices(prev => {
            const exists = prev.find(s => s.name === service.name);
            if (exists) return prev.filter(s => s.name !== service.name);
            return [...prev, service];
        });
    };

    if (loading) return <div className="min-h-screen bg-[#FBFCFE] pt-40 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

    const selectedCheckoutItems = cartItems.filter(item => selectedItems.has(item.id));
    const subtotal = selectedCheckoutItems.reduce((sum, item) => sum + ((item.sale_price || item.price) * item.quantity), 0);
    let discountAmount = 0;
    if (selectedCoupon) {
        const val = parseFloat(selectedCoupon.discount_value);
        discountAmount = selectedCoupon.discount_type === 'PERCENT' ? subtotal * (val / 100) : val;
        if (discountAmount > subtotal) discountAmount = subtotal;
    }
    const shippingCost = selectedShipping ? (selectedShipping.basePrice || 0) : 0;
    const servicesCost = selectedServices.reduce((sum, s) => sum + (s.price || 0), 0);
    const total = subtotal - discountAmount + shippingCost + servicesCost;

    return (
        <div className={`min-h-screen bg-[#FBFCFE] font-sans pb-20 ${kanit.className}`}>
            <Navbar />
            <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">ตะกร้าสินค้า</h1>
                        <p className="text-slate-500 mt-1">เลือกสินค้าและชำระเงิน</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Sidebar */}
                    <div className="lg:col-span-3 space-y-6">

                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden hidden lg:block">
                            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>

                            <div className="relative flex flex-col items-center">
                                <div className="relative w-24 h-24 mb-3">
                                    <div className="w-full h-full bg-white rounded-full p-1 shadow-md">
                                        <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-slate-300 text-2xl font-bold border border-slate-100">
                                            {currentUser?.avatar ? (
                                                <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : "US"
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <h2 className="font-bold text-slate-900 text-lg">{currentUser?.name}</h2>
                                <p className="text-slate-500 text-sm mb-3">{currentUser?.email}</p>
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider border border-blue-100">
                                    {currentUser?.role === 'admin' ? 'Administrator' : 'Member'}
                                </span>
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

                                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-600 shadow-sm"><ShoppingBag size={16} /></div>
                                        ตะกร้าสินค้า
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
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

                        {cartItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[2rem] border border-slate-100 shadow-sm px-4">
                                <div className="w-24 h-24 bg-blue-50 text-blue-400 rounded-full flex items-center justify-center mb-6">
                                    <ShoppingBag size={48} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">ตะกร้าว่างเปล่า</h2>
                                <p className="text-slate-500 mb-8 max-w-sm px-4">
                                    คุณยังไม่มีสินค้าในตะกร้า ลองไปเลือกดูสินค้าที่ชอบ
                                </p>
                                <Link href="/">
                                    <Button className="rounded-xl px-8 h-12 bg-slate-900 hover:bg-blue-600 gap-2 shadow-lg shadow-slate-200 transition-all">
                                        <ShoppingBag size={18} /> ไปช้อปปิ้งเลย
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <>
                        {/* Cart Items */}
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden p-6 space-y-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-1 bg-blue-500 rounded-full"></div>
                                <h2 className="text-lg font-bold text-slate-900">รายการสินค้า</h2>
                            </div>

                            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedItems.size === cartItems.length && cartItems.length > 0}
                                        onChange={toggleSelectAll}
                                        className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer"
                                    />
                                    <span className="text-sm font-medium text-slate-700">เลือกทั้งหมด ({selectedItems.size}/{cartItems.length})</span>
                                </label>
                            </div>

                            {cartItems.map((item) => (
                                <div key={item.id} className="flex gap-4 items-center border-b border-slate-50 pb-6 last:border-0 last:pb-0">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedItems.has(item.id)}
                                        onChange={() => toggleItemSelection(item.id)}
                                        className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer mt-2 shrink-0"
                                    />
                                    <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0 border border-slate-200">
                                        <img 
                                            src={item.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&q=80'} 
                                            alt={item.name} 
                                            className="w-full h-full object-cover" 
                                            onError={(e) => {
                                              console.error('Image failed to load:', item.image);
                                              e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&q=80';
                                            }} 
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-900">{item.name}</h3>
                                        <p className="text-sm text-slate-500">เหลือ {item.stock}</p>
                                        <div className="flex items-center gap-4 mt-2">
                                            <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1">
                                                <button onClick={() => updateQuantity(item.id, item.quantity, -1, item.stock)} className="p-1 hover:bg-white rounded shadow-sm" disabled={item.quantity <= 1}><Minus size={14} /></button>
                                                <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity, 1, item.stock)} className="p-1 hover:bg-white rounded shadow-sm" disabled={item.quantity >= item.stock}><Plus size={14} /></button>
                                            </div>
                                            <span className="font-bold text-blue-600">฿{((item.sale_price || item.price) * item.quantity).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => removeItem(item.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
                                </div>
                            ))}
                        </div>

                        {/* Coupon Section */}
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-1 bg-orange-500 rounded-full"></div>
                                <h2 className="text-lg font-bold text-slate-900">เลือกคูปองส่วนลด</h2>
                            </div>

                            <div
                                className="flex gap-2 cursor-pointer relative"
                                onClick={() => setShowCouponList(!showCouponList)}
                            >
                                <div className="relative flex-1">
                                    <Ticket className="absolute left-3 top-3 text-slate-400" size={16} />
                                    <Input
                                        readOnly
                                        value={couponInput}
                                        placeholder="เลือกคูปอง"
                                        className="pl-10 pr-10 h-11 rounded-xl bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors pointer-events-none"
                                    />
                                    <ChevronDown className="absolute right-3 top-3 text-slate-400" size={16} />
                                </div>
                                {selectedCoupon && (
                                    <Button
                                        variant="ghost"
                                        onClick={(e) => { e.stopPropagation(); setSelectedCoupon(null); setCouponInput(""); }}
                                        className="h-11 w-11 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl"
                                    >
                                        <X size={18} />
                                    </Button>
                                )}
                            </div>

                            {showCouponList && (
                                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto bg-white border border-slate-100 rounded-xl p-2 shadow-lg animate-in fade-in zoom-in-95 duration-200">
                                    {myCoupons.filter(c => c.is_used === 0).length > 0 ? (
                                        myCoupons.filter(c => c.is_used === 0).map(c => (
                                            <div
                                                key={c.id}
                                                onClick={() => handleSelectCoupon(c)}
                                                className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center text-sm transition-all
                                                    ${selectedCoupon?.id === c.id
                                                        ? 'border-green-500 bg-green-50 text-green-800'
                                                        : 'border-slate-100 hover:border-blue-300 hover:bg-slate-50 text-slate-700'
                                                    }`}
                                            >
                                                <div className="flex flex-col">
                                                    <span className="font-bold">{c.code}</span>
                                                    <span className="text-[10px] text-slate-500">{c.description || "ส่วนลดพิเศษ"}</span>
                                                </div>
                                                <span className="text-xs font-bold bg-white px-2 py-1 rounded-md shadow-sm border border-slate-100">
                                                    ลด {c.discount_type === 'PERCENT' ? `${Math.round(c.discount_value)}%` : `฿${c.discount_value}`}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-4 text-xs text-slate-400 bg-slate-50 rounded-lg">ไม่มีคูปองที่ใช้ได้</div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Shipping Info */}
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-6">
                            {isLocalCart ? (
                                <div className="text-center py-8">
                                    <p className="text-slate-600 mb-4">กรุณาเข้าสู่ระบบเพื่อดำเนินการชำระเงิน</p>
                                    <Link href={`/auth/login?redirect=/cart&hasLocalCart=true`}>
                                        <Button className="bg-blue-600 text-white hover:bg-blue-700">เข้าสู่ระบบ</Button>
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-1 bg-rose-500 rounded-full"></div>
                                        <h2 className="text-lg font-bold text-slate-900">ข้อมูลการจัดส่ง</h2>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-slate-700 mb-1 block">เบอร์โทรศัพท์ <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                            <Input
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200"
                                                placeholder="08x-xxx-xxxx"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <label className="text-sm font-medium text-slate-700">เลือกที่อยู่จัดส่ง <span className="text-red-500">*</span></label>
                                            {!isAddingNewAddress && (
                                                <Button variant="ghost" size="sm" onClick={() => setIsAddingNewAddress(true)} className="text-blue-600 hover:text-blue-700 h-auto p-0 font-medium flex items-center gap-1">
                                                    <PlusCircle size={16} /> เพิ่มที่อยู่ใหม่
                                                </Button>
                                            )}
                                        </div>

                                        {isAddingNewAddress ? (
                                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 animate-in fade-in slide-in-from-top-2">
                                                <Textarea
                                                    value={newAddressDetails}
                                                    onChange={(e) => setNewAddressDetails(e.target.value)}
                                                    className="min-h-[100px] bg-white border-slate-200 focus:border-blue-500 rounded-xl resize-none mb-3 p-3"
                                                    placeholder="บ้านเลขที่, หมู่, ซอย, ถนน, แขวง/ตำบล, เขต/อำเภอ, จังหวัด, รหัสไปรษณีย์..."
                                                    autoFocus
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <Button variant="ghost" onClick={() => setIsAddingNewAddress(false)} className="text-slate-500">ยกเลิก</Button>
                                                    <Button size="sm" onClick={handleSaveNewAddress} className="bg-blue-600 text-white hover:bg-blue-700">บันทึก</Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="grid gap-4">
                                                {savedAddresses.map((addr) => {
                                                    const isSelected = selectedAddressId === addr.id;
                                                    return (
                                                        <div
                                                            key={addr.id}
                                                            onClick={() => handleSelectAddress(addr)}
                                                            className={`group relative flex items-start gap-4 p-5 rounded-2xl border cursor-pointer transition-all duration-200 
                                                                ${isSelected
                                                                    ? 'bg-blue-50/60 border-blue-200 ring-1 ring-blue-200 shadow-sm'
                                                                    : 'bg-white border-slate-100 hover:border-slate-300'
                                                                }`}
                                                        >
                                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors
                                                                ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}
                                                            >
                                                                {isSelected ? <Check size={20} strokeWidth={3} /> : (addr.is_default ? <Star size={18} fill="currentColor" /> : <MapPin size={18} />)}
                                                            </div>
                                                            <div className="flex-1 pr-8">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className={`text-base font-bold ${isSelected ? 'text-blue-700' : 'text-slate-900'}`}>
                                                                        {addr.label || 'ที่อยู่จัดส่ง'}
                                                                    </span>
                                                                    {addr.is_default === 1 && <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-medium">(Default)</span>}
                                                                </div>
                                                                <p className="text-sm text-slate-600 leading-relaxed font-light">{addr.details}</p>
                                                            </div>
                                                            <button
                                                                onClick={(e) => handleDeleteAddress(e, addr.id)}
                                                                className="absolute top-4 right-4 text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all"
                                                                title="ลบที่อยู่"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                                {savedAddresses.length === 0 && (
                                                    <div className="text-center py-8 text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">ยังไม่มีที่อยู่บันทึกไว้</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Shipping Method */}
                        {!isLocalCart && shippingMethods.length > 0 && (
                            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="h-8 w-1 bg-blue-500 rounded-full"></div>
                                    <h2 className="text-lg font-bold text-slate-900">วิธีจัดส่ง</h2>
                                </div>
                                <div className="space-y-3">
                                    {shippingMethods.map((method, idx) => (
                                        <label key={idx} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${selectedShipping?.name === method.name ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="radio"
                                                    name="shipping"
                                                    checked={selectedShipping?.name === method.name}
                                                    onChange={() => setSelectedShipping(method)}
                                                    className="w-4 h-4 text-blue-600"
                                                />
                                                <div>
                                                    <p className="font-semibold text-slate-900">{method.name}</p>
                                                    {method.description && <p className="text-xs text-slate-500">{method.description}</p>}
                                                    {method.estimatedDays && <p className="text-xs text-slate-400">ระยะเวลา: {method.estimatedDays}</p>}
                                                </div>
                                            </div>
                                            <span className="font-bold text-blue-600">
                                                {method.basePrice === 0 ? 'ฟรี' : `฿${method.basePrice?.toLocaleString()}`}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Installation Services */}
                        {!isLocalCart && availableServices.length > 0 && (
                            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="h-8 w-1 bg-indigo-500 rounded-full"></div>
                                    <h2 className="text-lg font-bold text-slate-900">บริการเสริม</h2>
                                </div>
                                <div className="space-y-3">
                                    {availableServices.map((service, idx) => (
                                        <label key={idx} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${selectedServices.find(s => s.name === service.name) ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={!!selectedServices.find(s => s.name === service.name)}
                                                    onChange={() => toggleService(service)}
                                                    className="w-4 h-4 text-indigo-600 rounded"
                                                />
                                                <div>
                                                    <p className="font-semibold text-slate-900">{service.name}</p>
                                                    {service.description && <p className="text-xs text-slate-500">{service.description}</p>}
                                                    {service.estimatedTime && <p className="text-xs text-slate-400">ระยะเวลา: {service.estimatedTime}</p>}
                                                </div>
                                            </div>
                                            <span className="font-bold text-indigo-600">฿{service.price?.toLocaleString()}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Invoice / Receipt Options */}
                        {!isLocalCart && (
                            <InvoiceOptions onInvoiceChange={setInvoiceData} defaultData={invoiceProfile} />
                        )}

                        {/* Order Summary */}
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sticky top-32">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-1 bg-green-500 rounded-full"></div>
                                <h2 className="text-lg font-bold text-slate-900">สรุปคำสั่งซื้อ</h2>
                            </div>

                            <div className="space-y-2 text-sm text-slate-600 mb-4">
                                <div className="flex justify-between"><span>ยอดรวม</span><span>฿{subtotal.toLocaleString()}</span></div>
                                {discountAmount > 0 && <div className="flex justify-between text-green-600"><span>ส่วนลด</span><span>-฿{discountAmount.toLocaleString()}</span></div>}
                                {shippingCost > 0 && <div className="flex justify-between"><span>ค่าจัดส่ง ({selectedShipping?.name})</span><span>฿{shippingCost.toLocaleString()}</span></div>}
                                {shippingCost === 0 && selectedShipping && <div className="flex justify-between text-green-600"><span>ค่าจัดส่ง ({selectedShipping?.name})</span><span>ฟรี</span></div>}
                                {servicesCost > 0 && <div className="flex justify-between"><span>บริการเสริม</span><span>฿{servicesCost.toLocaleString()}</span></div>}
                                <div className="flex justify-between text-slate-500 text-xs"><span>รายการที่เลือก</span><span>{selectedItems.size}/{cartItems.length}</span></div>
                            </div>

                            <div className="border-t border-slate-100 pt-4 mb-6">
                                <div className="flex justify-between items-end">
                                    <span className="font-bold text-lg">ยอดสุทธิ</span>
                                    <span className="font-black text-2xl text-blue-600">฿{total.toLocaleString()}</span>
                                </div>
                            </div>

                            <Button 
                                onClick={handleCheckout} 
                                disabled={isCheckingOut || selectedItems.size === 0} 
                                className="w-full h-12 rounded-xl bg-slate-900 text-white font-bold shadow-lg hover:translate-y-[-2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isCheckingOut ? <Loader2 className="animate-spin" /> : <>ชำระรายการที่เลือก ({selectedItems.size}) <ArrowRight size={18} className="ml-2" /></>}
                            </Button>
                        </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
