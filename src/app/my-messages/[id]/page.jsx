"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
    Send, Loader2, ArrowLeft, X, Check
} from "lucide-react";
import { Kanit } from 'next/font/google';
import { useSocket } from "@/context/SocketContext";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function ChatDetailPage() {
    const router = useRouter();
    const params = useParams();
    const messageId = params.id;
    const messagesEndRef = useRef(null);
    const { socket, isConnected } = useSocket();

    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState(null);
    const [isTyping, setIsTyping] = useState(false);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            router.push("/auth/login");
            return;
        }

        const user = JSON.parse(userStr);
        setCurrentUser(user);
        fetchMessage(messageId);
    }, [messageId, router]);

    useEffect(() => {
        if (!socket || !isConnected || !messageId) return;

        // Join chat room
        socket.emit('join-chat', { messageId, userId: currentUser?._id });

        // Listen for new messages
        socket.on('message-received', (data) => {
            setMessage(prev => ({
                ...prev,
                replies: [...(prev?.replies || []), data]
            }));
        });

        // Listen for typing indicator
        socket.on('user-typing', (data) => {
            if (data.userId !== currentUser?._id) {
                setIsTyping(true);
            }
        });

        socket.on('user-stop-typing', () => {
            setIsTyping(false);
        });

        return () => {
            socket.off('message-received');
            socket.off('user-typing');
            socket.off('user-stop-typing');
        };
    }, [socket, isConnected, messageId, currentUser]);

    useEffect(() => {
        scrollToBottom();
    }, [message]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchMessage = async (id) => {
        try {
            const res = await fetch(`/api/messages?messageId=${id}`);
            if (res.ok) {
                const data = await res.json();
                setMessage(data.data);
                setError(null);
            } else {
                setError("ไม่สามารถโหลดข้อความได้");
            }
        } catch (error) {
            console.error("Error fetching message:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        setIsSending(true);
        
        try {
            const res = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messageId: messageId,
                    replyText: replyText,
                    senderName: currentUser.name,
                    senderType: "user"
                })
            });

            if (res.ok) {
                const data = await res.json();
                setMessage(data.data);
                setReplyText("");
                
                // Emit via socket for real-time update
                if (socket && isConnected) {
                    socket.emit('new-message', {
                        messageId,
                        text: replyText,
                        sender: 'user',
                        senderName: currentUser.name,
                        createdAt: new Date()
                    });
                }
            }
        } catch (error) {
            console.error("Error sending reply:", error);
        } finally {
            setIsSending(false);
        }
    };

    const handleTyping = (e) => {
        setReplyText(e.target.value);
        
        if (socket && isConnected) {
            socket.emit('typing', { userId: currentUser?._id, name: currentUser?.name });
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            if (socket && isConnected) {
                socket.emit('stop-typing', { userId: currentUser?._id });
            }
        }, 1000);
    };

    const handleCloseConversation = async () => {
        if (!confirm("ต้องการจบการสนทนานี้?")) return;

        try {
            const res = await fetch("/api/messages", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messageId: messageId,
                    action: "close",
                    closedBy: "user"
                })
            });

            if (res.ok) {
                const data = await res.json();
                setMessage(data.data);
                setTimeout(() => router.push("/my-messages"), 1000);
            }
        } catch (error) {
            console.error("Error closing conversation:", error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FBFCFE] pt-32 flex justify-center">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    if (!message) {
        return (
            <div className="min-h-screen bg-[#FBFCFE] pt-32 flex justify-center">
                <div className="text-center">
                    <p className="text-slate-500">ไม่พบข้อความ</p>
                    {error && <p className="text-red-500 mt-2">{error}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen bg-[#FBFCFE] font-sans pb-20 ${kanit.className}`}>
            <Navbar />

            <div className="pt-28 lg:pt-36 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push("/my-messages")}
                            className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            <ArrowLeft size={20} className="text-slate-600" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900">{message.subject}</h1>
                            <p className="text-slate-500 text-sm">
                                {message.conversationClosed ? "การสนทนาปิดแล้ว" : "การสนทนาเปิดอยู่"}
                                {!isConnected && <span className="ml-2 text-red-500">(ออฟไลน์)</span>}
                            </p>
                        </div>
                    </div>
                    {!message.conversationClosed && (
                        <button
                            onClick={handleCloseConversation}
                            className="p-2 hover:bg-red-50 rounded-xl transition-colors text-red-600"
                            title="จบการสนทนา"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                {/* Chat Container */}
                <div className="bg-black rounded-3xl border border-slate-800 shadow-sm overflow-hidden flex flex-col h-[600px]">

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {/* ข้อความเริ่มต้น */}
                        <div className="flex justify-end">
                            <div className="max-w-xs bg-blue-600 text-white rounded-2xl rounded-tr-none p-4">
                                <p className="text-sm leading-relaxed">{message.message}</p>
                                <p className="text-xs text-blue-100 mt-2">
                                    {new Date(message.createdAt).toLocaleTimeString('th-TH', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </p>
                            </div>
                        </div>

                        {/* Replies */}
                        {message.replies && message.replies.map((reply, idx) => (
                            <div key={idx} className={`flex ${reply.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs rounded-2xl p-4 ${
                                    reply.sender === 'user'
                                        ? 'bg-blue-600 text-white rounded-tr-none'
                                        : 'bg-slate-700 text-white rounded-tl-none'
                                }`}>
                                    {reply.sender === 'admin' && (
                                        <p className="text-xs font-bold mb-1 opacity-75">{reply.senderName || 'ทีมงาน'}</p>
                                    )}
                                    <p className="text-sm leading-relaxed">{reply.text}</p>
                                    <p className={`text-xs mt-2 ${
                                        reply.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
                                    }`}>
                                        {new Date(reply.createdAt).toLocaleTimeString('th-TH', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-slate-700 text-white rounded-2xl rounded-tl-none p-4">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Closed Message */}
                        {message.conversationClosed && (
                            <div className="flex justify-center my-4">
                                <div className="bg-slate-100 text-slate-600 rounded-full px-4 py-2 text-xs font-medium flex items-center gap-2">
                                    <Check size={14} />
                                    การสนทนาปิดแล้ว โดย {message.closedBy === 'user' ? 'คุณ' : 'ทีมงาน'}
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    {!message.conversationClosed && (
                        <div className="border-t border-slate-800 p-4 bg-slate-900">
                            <form onSubmit={handleSendReply} className="flex gap-3">
                                <input
                                    type="text"
                                    value={replyText}
                                    onChange={handleTyping}
                                    placeholder="พิมพ์ข้อความ..."
                                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-white placeholder-slate-500"
                                    disabled={isSending}
                                />
                                <Button
                                    type="submit"
                                    disabled={isSending || !replyText.trim()}
                                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-2xl px-6 h-12 flex items-center gap-2"
                                >
                                    {isSending ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <Send size={18} />
                                    )}
                                </Button>
                            </form>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
