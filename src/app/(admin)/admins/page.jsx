"use client";

import { useState, useEffect } from "react";
import { Kanit } from 'next/font/google';
import {
    UserPlus, Search, Trash2, Edit3, ShieldCheck,
    Mail, Loader2, Lock, User, Eye, EyeOff, Users2,
    CheckCircle2
} from 'lucide-react';

import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600'] });

export default function AdminManagement() {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [formData, setFormData] = useState({ name: "", email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchAdmins = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/auth/admins");
            const data = await res.json();
            setAdmins(data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAdmins(); }, []);

    const openEditModal = (admin) => {
        setIsEditing(true);
        setCurrentId(admin.id);
        setFormData({ name: admin.name, email: admin.email, password: "" });
        setShowPassword(false);
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setIsEditing(false);
        setFormData({ name: "", email: "", password: "" });
        setShowPassword(false);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const method = isEditing ? "PUT" : "POST";
        const body = isEditing ? { ...formData, id: currentId } : formData;

        try {
            const res = await fetch("/api/auth/admins", {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (res.ok) {
                setIsModalOpen(false);
                fetchAdmins();
            }
        } catch (err) { console.error(err); }
        finally { setIsSubmitting(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm("ยืนยันการลบผู้ดูแลระบบ?")) return;
        await fetch(`/api/auth/admins?id=${id}`, { method: "DELETE" });
        fetchAdmins();
    };

    const filteredAdmins = admins.filter(admin =>
        admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset className={`${kanit.className} bg-[#FBFCFE]`}>

                <header className="flex h-14 shrink-0 items-center px-6 sticky top-0 z-20 bg-white/70 backdrop-blur-md border-b border-slate-100">
                    <SidebarTrigger className="text-slate-500 hover:bg-slate-100" />
                    <Separator orientation="vertical" className="h-4 mx-2" />
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-kanit">การจัดการระบบทีมผู้ดูเเล</span>
                </header>

                <main className="p-6 md:p-10 w-full space-y-8">

                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 bg-[#0057FF] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                                <Users2 size={28} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">ทีมผู้ดูแลระบบ</h2>
                                <p className="text-slate-400 text-sm mt-1 font-light">ทั้งหมด <span className="text-blue-600 font-bold">{admins.length}</span> บัญชีในระบบ</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    placeholder="ค้นหาแอดมิน..."
                                    className="w-full pl-10 h-12 rounded-xl bg-slate-50 border-none text-sm outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Button onClick={openAddModal} className="bg-[#0057FF] hover:bg-[#0046CC] h-12 px-6 rounded-xl gap-2 text-white font-bold shadow-lg shadow-blue-200 transition-all active:scale-95 shrink-0">
                                <UserPlus size={18} />
                                <span className="hidden sm:inline">เพิ่มผู้ดูแล</span>
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] overflow-hidden w-full">
                        <Table className="w-full">
                            <TableHeader className="bg-slate-50/50">
                                <TableRow className="border-none hover:bg-transparent">
                                    <TableHead className="py-6 pl-12 font-bold text-slate-400 text-[10px] uppercase tracking-[0.2em]">ชื่อผู้ดูแลระบบ</TableHead>
                                    <TableHead className="py-6 font-bold text-slate-400 text-[10px] uppercase tracking-[0.2em]">อีเมลใช้งาน</TableHead>
                                    <TableHead className="py-6 font-bold text-slate-400 text-[10px] uppercase tracking-[0.2em]">สิทธิ์การเข้าถึง</TableHead>
                                    <TableHead className="py-6 pr-12 text-right font-bold text-slate-400 text-[10px] uppercase tracking-[0.2em]">จัดการ</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="animate-spin mx-auto text-blue-500 opacity-20 size-10" /></TableCell></TableRow>
                                ) : filteredAdmins.map((admin) => (
                                    <TableRow key={admin.id} className="group border-b border-slate-50 last:border-0 hover:bg-blue-50/20 transition-all duration-300">
                                        <TableCell className="py-5 pl-12">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-lg shadow-sm border border-slate-200 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 transition-all duration-300">
                                                    {admin.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-700 text-base">{admin.name}</span>
                                                    <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest flex items-center gap-1">
                                                        <CheckCircle2 size={10} /> Active
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-slate-50 rounded-lg text-slate-400 group-hover:text-blue-500 transition-colors">
                                                    <Mail size={16} />
                                                </div>
                                                <span className="text-sm font-medium text-slate-600">{admin.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className="bg-blue-50 text-blue-600 border-none px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest uppercase">
                                                <ShieldCheck size={12} className="mr-1.5" /> Administrator
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-5 pr-12 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                                <Button onClick={() => openEditModal(admin)} variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-white shadow-sm border border-transparent hover:border-slate-100 transition-all"><Edit3 size={18} /></Button>
                                                <Button onClick={() => handleDelete(admin.id)} variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-slate-400 hover:text-red-500 hover:bg-white shadow-sm border border-transparent hover:border-slate-100 transition-all"><Trash2 size={18} /></Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </main>

                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent className={`${kanit.className} sm:max-w-[450px] rounded-[2rem] p-0 border-none shadow-2xl overflow-hidden bg-[#F8F9FC] [&>button]:hidden`}>

                        <div className="relative bg-gradient-to-r from-[#0057FF] to-[#00A3FF] px-8 py-6 text-white overflow-hidden shrink-0">
                            <div className="relative z-10 flex items-center gap-4">
                                <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-md shadow-sm">
                                    {isEditing ? <Edit3 size={20} className="text-white" /> : <UserPlus size={20} className="text-white" />}
                                </div>
                                <div>
                                    <DialogTitle className="text-xl font-bold tracking-tight">
                                        {isEditing ? "แก้ไขข้อมูล" : "เพิ่มผู้ดูแลใหม่"}
                                    </DialogTitle>
                                    <p className="text-blue-100 text-[11px] font-light opacity-90 mt-0.5">
                                        จัดการบัญชีผู้ใช้งานสำหรับเข้าสู่ระบบหลังบ้าน
                                    </p>
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10 blur-2xl"></div>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col">
                            <div className="p-8 space-y-5 bg-white m-4 rounded-2xl border border-slate-100 shadow-sm">

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">ชื่อผู้ดูแล</label>
                                    <div className="relative">
                                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                                        <Input
                                            required
                                            placeholder="ระบุชื่อ-นามสกุล"
                                            className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-medium text-sm"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">อีเมลใช้งาน</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                                        <Input
                                            required
                                            type="email"
                                            placeholder="email@airpro.com"
                                            className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-medium text-sm"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">รหัสผ่าน</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder={isEditing ? "เว้นว่างไว้หากไม่เปลี่ยน" : "กำหนดรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"}
                                            className="pl-10 pr-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all font-medium text-sm"
                                            required={!isEditing}
                                            value={formData.password}
                                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors">
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 bg-white border-t border-slate-100 flex items-center justify-end gap-3">
                                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="h-10 px-5 rounded-lg text-slate-500 hover:bg-slate-50 text-sm font-medium">ยกเลิก</Button>
                                <Button disabled={isSubmitting} type="submit" className="h-10 px-6 rounded-lg bg-[#0057FF] hover:bg-[#0046CC] text-white font-bold shadow-md shadow-blue-500/20 text-sm transition-all active:scale-95">
                                    {isSubmitting ? <Loader2 className="animate-spin size-4" /> : "บันทึกข้อมูล"}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>

            </SidebarInset>
        </SidebarProvider>
    );
}