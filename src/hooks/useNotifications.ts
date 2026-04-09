'use client';

import { useEffect, useRef, useCallback } from 'react';

export function useNotifications() {
  const permissionRef = useRef<NotificationPermission>('default');

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    permissionRef.current = Notification.permission;

    if (Notification.permission === 'default') {
      Notification.requestPermission().then((perm) => {
        permissionRef.current = perm;
      });
    }
  }, []);

  const sendNotification = useCallback((title: string, body: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (permissionRef.current !== 'granted') return;

    // Only show when tab is not focused
    if (document.visibilityState === 'visible') return;

    new Notification(title, {
      body,
      icon: '/favicon.ico',
      tag: 'chat-message',
    });
  }, []);

  return { sendNotification };
}
