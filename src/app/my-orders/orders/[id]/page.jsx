"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
    Loader2, ChevronLeft, MapPin, Printer, Snowflake,
    CheckCircle, Clock, Truck, Package, XCircle, FileText,
    CreditCard
} from "lucide-react";
import { Kanit } from 'next/font/google';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

const ORDER_STEPS = [
    { status: 'PENDING', label: 'รอชำระเงิน', icon: Clock },
    { status: 'PAID', label: 'รอตรวจสอบ', icon: FileText },
    { status: 'COMPLETED', label: 'อนุมัติแล้ว', icon: CheckCircle },
    { status: 'SHIPPED', label: 'จัดส่งแล้ว', icon: Truck },
];

export default function OrderDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const orderId = params.id;

    const [order, setOrder] = useState(null);
    const [shopSettings, setShopSettings] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const orderRes = await fetch(`/api/orders/${orderId}`);
                if (orderRes.ok) {
                    const orderData = await orderRes.json();
                    setOrder(orderData);
                }

                const settingsRes = await fetch("/api/admin/settings");
                if (settingsRes.ok) {
                    const settingsData = await settingsRes.json();
                    setShopSettings(settingsData);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (orderId) fetchData();
    }, [orderId]);

    const isPaid = order?.status === 'COMPLETED' || order?.status === 'SHIPPED';
    const documentTitle = isPaid ? "ใบเสร็จรับเงิน (RECEIPT)" : "ใบเสนอราคา (QUOTATION)";

    const getStepStatus = (stepStatus) => {
        const statusOrder = ['PENDING', 'PAID', 'COMPLETED', 'SHIPPED'];
        if (order?.status === 'CANCELLED') return 'cancelled';

        const currentIdx = statusOrder.indexOf(order?.status);
        const stepIdx = statusOrder.indexOf(stepStatus);

        if (stepIdx < currentIdx) return 'completed'; 
        if (stepIdx === currentIdx) return 'current'; 
        return 'waiting'; 
    };

    if (loading) return <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
    if (!order) return <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-slate-400 font-medium">ไม่พบข้อมูลคำสั่งซื้อ</div>;

    return (
        <div className={`min-h-screen bg-[#F8FAFC] font-sans ${kanit.className}`}>

            <div className="print:hidden pb-20">
                <Navbar />

                <div className="pt-28 lg:pt-36 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <Button variant="ghost" onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 pl-0 hover:bg-transparent transition-colors">
                            <ChevronLeft size={20} /> ย้อนกลับ
                        </Button>
                        <div className="flex items-center gap-3">
                            {order.status === 'PENDING' && (
                                <Button
                                    onClick={() => router.push(`/payment?orderId=${order.id}&amount=${order.total}`)}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 rounded-xl font-bold"
                                >
                                    <CreditCard size={18} className="mr-2" /> แจ้งชำระเงิน
                                </Button>
                            )}
                            <Button variant="outline" onClick={() => window.print()} className="border-slate-200 text-slate-600 hover:bg-white hover:text-slate-900 shadow-sm rounded-xl">
                                <Printer size={18} className="mr-2" /> พิมพ์เอกสาร
                            </Button>
                        </div>
                    </div>

                    {order.status !== 'CANCELLED' ? (
                        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm mb-8 overflow-x-auto">
                            <div className="flex justify-between items-center min-w-[600px] relative">
                                <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -z-10 rounded-full"></div>
                                <div
                                    className="absolute top-1/2 left-0 h-1 bg-indigo-500 -z-10 rounded-full transition-all duration-500"
                                    style={{ width: `${(ORDER_STEPS.findIndex(s => s.status === order.status) / (ORDER_STEPS.length - 1)) * 100}%` }}
                                ></div>

                                {ORDER_STEPS.map((step) => {
                                    const status = getStepStatus(step.status);
                                    const isCompleted = status === 'completed';
                                    const isCurrent = status === 'current';

                                    return (
                                        <div key={step.status} className="flex flex-col items-center gap-3 bg-white px-2">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all duration-300 z-10
                                                ${isCompleted ? 'bg-indigo-600 border-indigo-100 text-white' :
                                                    isCurrent ? 'bg-white border-indigo-600 text-indigo-600 shadow-lg shadow-indigo-100 scale-110' :
                                                        'bg-slate-100 border-slate-50 text-slate-300'}`}
                                            >
                                                <step.icon size={20} strokeWidth={isCurrent ? 2.5 : 2} />
                                            </div>
                                            <span className={`text-xs font-bold uppercase tracking-wider transition-colors
                                                ${isCompleted || isCurrent ? 'text-slate-800' : 'text-slate-300'}`}
                                            >
                                                {step.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-red-50 border border-red-100 p-6 rounded-2xl mb-8 flex items-center gap-4 text-red-700 shadow-sm">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <XCircle size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">คำสั่งซื้อถูกยกเลิก</h3>
                                <p className="text-sm opacity-80">หากมีข้อสงสัยกรุณาติดต่อเจ้าหน้าที่</p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                                <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                                        <Package className="text-indigo-500" size={20} /> รายการสินค้า
                                    </h2>
                                    <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm">
                                        {order.items?.length || 0} รายการ
                                    </span>
                                </div>
                                <div className="p-6 space-y-6">
                                    {order.items?.map((item) => (
                                        <div key={item.id} className="flex items-start gap-4 group">
                                            <div className="w-20 h-20 bg-white rounded-xl border border-slate-100 overflow-hidden flex-shrink-0 p-1 shadow-sm">
                                                {item.product?.image ? (
                                                    <img src={item.product.image} alt="" className="w-full h-full object-cover rounded-lg" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-300 rounded-lg"><Package size={20} /></div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 pt-1">
                                                <p className="text-sm font-bold text-slate-800 line-clamp-2 mb-1 group-hover:text-indigo-600 transition-colors">{item.product?.name}</p>
                                                <p className="text-xs text-slate-500">จำนวน: {item.quantity} ชิ้น</p>
                                            </div>
                                            <div className="text-right pt-1">
                                                <p className="text-sm font-bold text-slate-900">฿{Number(item.price * item.quantity).toLocaleString()}</p>
                                                <p className="text-[10px] text-slate-400">@{Number(item.price).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="bg-slate-50 p-6 border-t border-slate-100 space-y-2">
                                    <div className="flex justify-between text-sm text-slate-600"><span>รวมยอดสินค้า</span><span>฿{Number(order.total).toLocaleString()}</span></div>
                                    <div className="flex justify-between text-sm text-slate-600"><span>ค่าจัดส่ง</span><span className="text-emerald-600 font-medium">ฟรี</span></div>
                                    <div className="border-t border-slate-200 my-2 pt-4 flex justify-between items-baseline">
                                        <span className="font-bold text-slate-900">ยอดสุทธิ</span>
                                        <span className="text-2xl font-black text-indigo-600">฿{Number(order.total).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-50 rounded-bl-[3rem] -mr-4 -mt-4 opacity-50"></div>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 relative z-10">ข้อมูลคำสั่งซื้อ</h3>
                                <div className="space-y-4 relative z-10">
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">หมายเลขคำสั่งซื้อ</p>
                                        <p className="text-sm font-bold text-slate-800 font-mono bg-slate-50 inline-block px-2 py-1 rounded border border-slate-100">#{order.id}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">วันที่สั่งซื้อ</p>
                                        <p className="text-sm font-medium text-slate-700">
                                            {new Date(order.created_at).toLocaleDateString('th-TH', {
                                                year: 'numeric', month: 'long', day: 'numeric',
                                                hour: '2-digit', minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <MapPin size={14} className="text-indigo-500" /> ที่อยู่จัดส่ง
                                </h3>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                        {order.address || 'ไม่ได้ระบุที่อยู่ (รับสินค้าเอง)'}
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <div className="hidden print:block bg-white p-8 text-black min-h-screen">
                <div className="flex justify-between items-start border-b border-black/10 pb-6 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center text-white print:bg-black print:text-white">
                            <Snowflake size={32} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">{shopSettings?.company_name || "Airpro."}</h1>
                            <p className="text-xs text-slate-500 whitespace-pre-wrap max-w-[350px] mt-1 leading-tight">
                                {shopSettings?.address || "ที่อยู่บริษัท..."}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                โทร: {shopSettings?.phone || "-"} | Tax ID: {shopSettings?.tax_id || "-"}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <h2 className="text-xl font-bold text-slate-900 uppercase tracking-widest">{documentTitle}</h2>
                        <div className="mt-3 space-y-1 text-sm text-slate-600">
                            <p>เลขที่เอกสาร: <span className="font-mono font-bold text-slate-900">INV-{order.id.toString().padStart(6, '0')}</span></p>
                            <p>วันที่: {new Date(order.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                    </div>
                </div>

                <div className="mb-8 p-4 border border-slate-200 rounded-lg bg-slate-50/30">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ลูกค้า / จัดส่งที่</h3>
                    <p className="text-sm font-bold text-slate-900 mb-1">คุณลูกค้า (Order #{order.id})</p>
                    <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">{order.address || "ไม่ระบุที่อยู่"}</p>
                </div>

                <table className="w-full text-sm mb-8 border-collapse">
                    <thead>
                        <tr className="border-b-2 border-slate-800 text-left">
                            <th className="py-3 w-16 text-center">ลำดับ</th>
                            <th className="py-3">รายการสินค้า</th>
                            <th className="py-3 text-right">ราคา/หน่วย</th>
                            <th className="py-3 text-center w-24">จำนวน</th>
                            <th className="py-3 text-right w-32">จำนวนเงิน</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items?.map((item, index) => (
                            <tr key={item.id} className="border-b border-slate-100">
                                <td className="py-3 text-slate-500 text-center">{index + 1}</td>
                                <td className="py-3 font-medium text-slate-800">{item.product?.name}</td>
                                <td className="py-3 text-right">฿{Number(item.price).toLocaleString()}</td>
                                <td className="py-3 text-center">{item.quantity}</td>
                                <td className="py-3 text-right font-bold text-slate-900">฿{(item.price * item.quantity).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="flex justify-end mb-16">
                    <div className="w-64">
                        <div className="flex justify-between py-2 border-b border-slate-200 text-sm">
                            <span className="text-slate-600">รวมเป็นเงิน</span>
                            <span>฿{Number(order.total).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-200 text-sm">
                            <span className="text-slate-600">ส่วนลด</span>
                            <span>฿0.00</span>
                        </div>
                        <div className="flex justify-between py-3 border-b-2 border-black font-bold text-lg">
                            <span>ยอดสุทธิ</span>
                            <span>฿{Number(order.total).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-20 mt-auto pt-10">
                    <div className="text-center">
                        <div className="h-px bg-slate-300 w-3/4 mx-auto mb-2"></div>
                        <p className="text-sm font-medium text-slate-900">ผู้รับสินค้า</p>
                        <p className="text-xs text-slate-400 mt-1">วันที่ ...../...../.....</p>
                    </div>
                    <div className="text-center">
                        <div className="h-px bg-slate-300 w-3/4 mx-auto mb-2"></div>
                        <p className="text-sm font-medium text-slate-900">ผู้มีอำนาจลงนาม</p>
                        <p className="text-xs text-slate-400 mt-1">{shopSettings?.company_name}</p>
                    </div>
                </div>
            </div>

        </div>
    );
}