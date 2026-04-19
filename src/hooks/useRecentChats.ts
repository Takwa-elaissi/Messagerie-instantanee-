'use client';

import { useState, useEffect, useCallback } from 'react';
import type { RecentChat } from '@/types/chat';

export function useRecentChats() {
  const [chats, setChats] = useState<RecentChat[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchChats = useCallback(async () => {
    try {
      const res = await fetch('/api/chat/recent');
      if (res.ok) {
        const data = await res.json();
        setChats(data.chats || []);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  return { chats, loading, refetch: fetchChats };
}
