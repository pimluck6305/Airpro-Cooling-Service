import { useEffect, useRef, useState } from 'react';

export function useOrderNotification(onNewOrder) {
  const [lastOrderCount, setLastOrderCount] = useState(0);
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    const fetchOrderCount = async () => {
      try {
        const res = await fetch('/api/orders', { cache: 'no-store' });
        if (!res.ok) return;
        
        const data = await res.json();
        const currentCount = Array.isArray(data.data) ? data.data.length : 0;

        // ถ้าเป็นครั้งแรก ให้ set count เท่านั้น
        if (lastOrderCount === 0) {
          setLastOrderCount(currentCount);
          return;
        }

        // ถ้ามีออร์เดอร์เข้ามาใหม่
        if (currentCount > lastOrderCount) {
          const newOrdersCount = currentCount - lastOrderCount;
          onNewOrder?.(newOrdersCount, data.data);
          setLastOrderCount(currentCount);
        }
      } catch (error) {
        console.error('Error fetching order count:', error);
      }
    };

    // Fetch immediately
    fetchOrderCount();

    // Set up polling every 10 seconds
    pollingIntervalRef.current = setInterval(fetchOrderCount, 10000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [lastOrderCount, onNewOrder]);

  return {
    stop: () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    }
  };
}
