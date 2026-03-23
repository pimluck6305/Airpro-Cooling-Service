import { useEffect, useRef, useState } from 'react';

export function useChatNotification(onNewMessage, userId, isAdmin = false) {
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    const fetchMessageCount = async () => {
      try {
        let url = '/api/messages';
        if (isAdmin) {
          url = '/api/admin/messages';
        } else if (userId) {
          url = `/api/messages?userId=${userId}`;
        }

        const options = isAdmin ? { method: 'POST', cache: 'no-store' } : { cache: 'no-store' };
        const res = await fetch(url, options);
        
        if (!res.ok) return;
        
        const data = await res.json();
        const messages = Array.isArray(data.data) ? data.data : [];
        
        // Count total replies across all messages
        const totalReplies = messages.reduce((sum, msg) => {
          return sum + (msg.replies?.length || 0);
        }, 0);

        // ถ้าเป็นครั้งแรก ให้ set count เท่านั้น
        if (lastMessageCount === 0) {
          setLastMessageCount(totalReplies);
          return;
        }

        // ถ้ามีข้อความใหม่เข้ามา
        if (totalReplies > lastMessageCount) {
          const newMessagesCount = totalReplies - lastMessageCount;
          
          // Get the latest message with new reply
          const latestMessage = messages.find(msg => msg.replies?.length > 0);
          
          onNewMessage?.(newMessagesCount, latestMessage);
          setLastMessageCount(totalReplies);
        }
      } catch (error) {
        console.error('Error fetching message count:', error);
      }
    };

    // Fetch immediately
    fetchMessageCount();

    // Set up polling every 5 seconds
    pollingIntervalRef.current = setInterval(fetchMessageCount, 5000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [lastMessageCount, onNewMessage, userId, isAdmin]);

  return {
    stop: () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    }
  };
}
