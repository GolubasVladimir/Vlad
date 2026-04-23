import { useEffect } from 'react';
import { useAdmin } from '@/hooks/useAdmin';

declare global {
  interface Window {
    Tawk_API?: any;
    Tawk_LoadStart?: Date;
  }
}

interface TawkToChatProps {
  propertyId: string;
  widgetId: string;
}

const TawkToChat = ({ propertyId, widgetId }: TawkToChatProps) => {
  useEffect(() => {
    // Initialize Tawk_API - show widget for everyone (including admins)
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();

    window.Tawk_API.onLoad = function () {
      window.Tawk_API?.showWidget?.();
    };

    // Check if script already exists
    const existingScript = document.querySelector(`script[src*="embed.tawk.to"]`);
    if (existingScript) {
      if (window.Tawk_API?.showWidget) {
        window.Tawk_API.showWidget();
      }
      return;
    }

    const s1 = document.createElement('script');
    const s0 = document.getElementsByTagName('script')[0];

    s1.async = true;
    s1.src = `https://embed.tawk.to/${propertyId}/${widgetId}`;
    s1.charset = 'UTF-8';

    s1.onload = () => console.info('[Tawk.to] script loaded');
    s1.onerror = () => console.error('[Tawk.to] failed to load script');

    if (s0 && s0.parentNode) {
      s0.parentNode.insertBefore(s1, s0);
    } else {
      document.head.appendChild(s1);
    }

    return () => {
      // Don't remove on cleanup to prevent flickering during React re-renders
    };
  }, [propertyId, widgetId]);

  return null;
};

export default TawkToChat;
