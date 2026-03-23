"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    ShoppingBag, Trash2, Plus, Minus, ArrowRight, Ticket, ChevronLeft,
    ShieldCheck, Loader2, Check, X, MapPin, Phone, Star, PlusCircle, ChevronDown
} from "lucide-react";

export default function CartPage() {
    const router = useRouter();
    const [cartItems, setCartItems] = useState([]);
    const [selectedItems, setSelectedItems] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState(null);
    const [isLocalCart, setIsLocalCart] = useState(false);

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

    const fetchData = async () => {
        const userStr = localStorage.getItem("user");
        
        if (!userStr) {
            // Load local cart
            const localCart = JSON.parse(localStorage.getItem("localCart") || "[]");
            setCartItems(localCart);
            setIsLocalCart(true);
            setLoading(false);
            return;
        }

        const user = JSON.parse(userStr);
        setUserId(user._id || user.id);
        setIsLocalCart(false);

        try {
            const userId = user._id || user.id;
            const cartRes = await fetch(`/api/cart?userId=${userId}`);
            const cartData = await cartRes.json();
            setCartItems(Array.isArray(cartData) ? cartData : []);

            // Fetch collected promotions as coupons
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
                // Show all coupons (both active and used)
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

        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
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
                    // Revert to previous quantity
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
            document.getElementById("shipping-info")?.scrollIntoView({ behavior: "smooth" });
            return;
        }

        if (isLocalCart) {
            // For local cart, redirect to login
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

        // Calculate total for selected items only
        let selectedSubtotal = selectedCheckoutItems.reduce((sum, item) => sum + ((item.sale_price || item.price) * item.quantity), 0);
        let selectedDiscountAmount = 0;
        if (selectedCoupon) {
            const val = parseFloat(selectedCoupon.discount_value);
            selectedDiscountAmount = selectedCoupon.discount_type === 'PERCENT' ? selectedSubtotal * (val / 100) : val;
            if (selectedDiscountAmount > selectedSubtotal) selectedDiscountAmount = selectedSubtotal;
        }
        const selectedTotal = selectedSubtotal - selectedDiscountAmount;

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
                    couponId: selectedCoupon?.id
                })
            });
            const result = await res.json();
            if (res.ok) router.push(`/payment?orderId=${result.orderId}&amount=${selectedTotal}`);
            else { alert(result.error || "Error"); setIsCheckingOut(false); }
        } catch (error) { alert("Connection Error"); setIsCheckingOut(false); }
    };

    if (loading) return <div className="min-h-screen bg-[#FBFCFE] pt-40 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;
    if (cartItems.length === 0) return <div className="min-h-screen bg-[#FBFCFE] pt-32 flex flex-col items-center justify-center"><ShoppingBag size={40} className="mb-4 text-slate-400" /><h1 className="text-xl font-bold mb-4">ตะกร้าว่างเปล่า</h1><Link href="/"><Button>เลือกซื้อสินค้า</Button></Link></div>;

    // Calculate totals for selected items only
    const selectedCheckoutItems = cartItems.filter(item => selectedItems.has(item.id));
    const subtotal = selectedCheckoutItems.reduce((sum, item) => sum + ((item.sale_price || item.price) * item.quantity), 0);
    let discountAmount = 0;
    if (selectedCoupon) {
        const val = parseFloat(selectedCoupon.discount_value);
        discountAmount = selectedCoupon.discount_type === 'PERCENT' ? subtotal * (val / 100) : val;
        if (discountAmount > subtotal) discountAmount = subtotal;
    }
    const total = subtotal - discountAmount;

    return (
        <div className="min-h-screen bg-[#FBFCFE] font-sans pb-20">
            <Navbar />
            <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <h1 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    ตะกร้าสินค้า <span className="text-lg font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full text-sm">{cartItems.length} รายการ</span>
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

                    <div className="lg:col-span-8 space-y-6">

                        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden p-6 space-y-6">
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
                                    <img src={item.image || "/placeholder.jpg"} className="w-20 h-20 rounded-xl object-cover bg-slate-100" />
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

                        <div id="shipping-info" className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-6 lg:p-8 space-y-6">
                            {isLocalCart ? (
                                <div className="text-center py-8">
                                    <p className="text-slate-600 mb-4">กรุณาเข้าสู่ระบบเพื่อดำเนินการชำระเงิน</p>
                                    <Link href={`/auth/login?redirect=/cart&hasLocalCart=true`}>
                                        <Button className="bg-blue-600 text-white hover:bg-blue-700">เข้าสู่ระบบ</Button>
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <h2 className="text-lg font-bold flex items-center gap-2"><MapPin className="text-blue-600" /> ข้อมูลการจัดส่ง</h2>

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

                            <Separator />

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
                    </div>

                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-6 lg:p-8 sticky top-32">
                            <h2 className="text-lg font-bold mb-4">สรุปคำสั่งซื้อ</h2>

                            <div className="mb-4">
                                <label className="text-xs font-bold text-slate-400 uppercase">คูปองส่วนลด</label>
                                <div
                                    className="flex gap-2 mt-2 cursor-pointer relative"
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
                                    <div className="mt-2 space-y-2 max-h-60 overflow-y-auto custom-scrollbar bg-white border border-slate-100 rounded-xl p-2 shadow-lg absolute z-10 w-full left-0 lg:static lg:shadow-none lg:border-0 lg:p-0 animate-in fade-in zoom-in-95 duration-200">
                                        {myCoupons.length > 0 ? (
                                            myCoupons.map(c => {
                                                const isUsed = c.is_used === 1;
                                                return (
                                                    <div
                                                        key={c.id}
                                                        onClick={() => !isUsed && handleSelectCoupon(c)}
                                                        className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center text-sm transition-all ${isUsed
                                                            ? 'border-slate-200 bg-slate-50 text-slate-400 opacity-60 cursor-not-allowed'
                                                            : selectedCoupon?.id === c.id
                                                            ? 'border-green-500 bg-green-50 text-green-800'
                                                            : 'border-slate-100 hover:border-blue-300 hover:bg-slate-50 text-slate-700'
                                                        }`}
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="font-bold">{c.code}</span>
                                                            <span className="text-[10px] text-slate-500">{c.description || "ส่วนลดพิเศษ"}</span>
                                                        </div>
                                                        <span className={`text-xs font-bold px-2 py-1 rounded-md shadow-sm border ${isUsed
                                                            ? 'bg-slate-100 text-slate-400 border-slate-200'
                                                            : 'bg-white text-slate-700 border-slate-100'
                                                        }`}>
                                                            {isUsed ? '✓ ใช้แล้ว' : `ลด ${c.discount_type === 'PERCENT' ? `${Math.round(c.discount_value)}%` : `฿${c.discount_value}`}`}
                                                        </span>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="text-center py-4 text-xs text-slate-400 bg-slate-50 rounded-lg">ไม่มีคูปองที่ใช้ได้</div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <Separator className="my-4" />
                            <div className="space-y-2 text-sm text-slate-600">
                                <div className="flex justify-between"><span>ยอดรวม</span><span>฿{subtotal.toLocaleString()}</span></div>
                                <div className="flex justify-between text-green-600"><span>ส่วนลด</span><span>-฿{discountAmount.toLocaleString()}</span></div>
                                <div className="flex justify-between text-slate-500 text-xs"><span>รายการที่เลือก</span><span>{selectedItems.size}/{cartItems.length}</span></div>
                            </div>
                            <Separator className="my-4" />
                            <div className="flex justify-between items-end mb-6">
                                <span className="font-bold text-lg">ยอดสุทธิ</span>
                                <span className="font-black text-2xl text-blue-600">฿{total.toLocaleString()}</span>
                            </div>
                            <Button 
                                onClick={handleCheckout} 
                                disabled={isCheckingOut || selectedItems.size === 0} 
                                className="w-full h-12 rounded-xl bg-slate-900 text-white font-bold shadow-lg hover:translate-y-[-2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isCheckingOut ? <Loader2 className="animate-spin" /> : <>ชำระรายการที่เลือก ({selectedItems.size}) <ArrowRight size={18} className="ml-2" /></>}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}