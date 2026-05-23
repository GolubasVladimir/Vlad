import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

// Resolve a stored value (either legacy full URL or new storage path) to a viewable URL.
export const resolveReturnPhotoUrl = async (value: string): Promise<string> => {
  if (!value) return '';
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  const { data } = await supabase.storage
    .from('return-photos')
    .createSignedUrl(value, 60 * 60);
  return data?.signedUrl ?? '';
};

export const useReturnPhotoUrls = (values: string[] | undefined | null) => {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    let cancelled = false;
    if (!values || values.length === 0) {
      setUrls([]);
      return;
    }
    Promise.all(values.map(resolveReturnPhotoUrl)).then((resolved) => {
      if (!cancelled) setUrls(resolved.filter(Boolean));
    });
    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(values)]);
  return urls;
};
