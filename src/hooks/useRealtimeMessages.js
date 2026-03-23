import { useEffect, useState } from 'react';
import { useSocket } from '@/context/SocketContext';

export function useRealtimeMessages(userId) {
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/messages?userId=${userId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(Array.isArray(data.data) ? data.data : []);
        }
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [userId]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new messages from admin
    socket.on('message-received', (data) => {
      setMessages(prev => {
        const updated = prev.map(msg => {
          if (msg._id === data.messageId) {
            return {
              ...msg,
              replies: [...(msg.replies || []), data],
              status: 'replied'
            };
          }
          return msg;
        });
        return updated;
      });
    });

    return () => {
      socket.off('message-received');
    };
  }, [socket, isConnected]);

  return { messages, loading, setMessages };
}
