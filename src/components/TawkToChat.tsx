import { useEffect } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/contexts/AuthContext';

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
  const { loading: authLoading } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();

  useEffect(() => {
    // Wait until we know whether the user is admin
    if (authLoading || adminLoading) return;

    // For admins: hide widget if already loaded, and never inject the script
    if (isAdmin) {
      if (window.Tawk_API?.hideWidget) {
        try { window.Tawk_API.hideWidget(); } catch (e) { /* noop */ }
      }
      return;
    }

    // Initialize Tawk_API for regular users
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
  }, [propertyId, widgetId, isAdmin, authLoading, adminLoading]);

  return null;
};

export default TawkToChat;
