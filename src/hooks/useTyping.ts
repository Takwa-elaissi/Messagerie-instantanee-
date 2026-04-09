'use client';

import { useRef, useCallback } from 'react';
import { useSocket } from './useSocket';

export function useTyping(roomId: string) {
  const { startTyping, stopTyping } = useSocket();
  const typingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTyping = useCallback(() => {
    if (!typingRef.current) {
      typingRef.current = true;
      startTyping(roomId);
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      typingRef.current = false;
      stopTyping(roomId);
    }, 500);
  }, [roomId, startTyping, stopTyping]);

  const cancelTyping = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (typingRef.current) {
      typingRef.current = false;
      stopTyping(roomId);
    }
  }, [roomId, stopTyping]);

  return { handleTyping, cancelTyping };
}
