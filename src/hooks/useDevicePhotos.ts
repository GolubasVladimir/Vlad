import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const useDevicePhotos = () => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const uploadPhotos = async (files: File[]): Promise<string[]> => {
    if (!user) {
      toast.error('You must be logged in to upload photos');
      return [];
    }

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('device-photos')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

        // Get the signed URL for the uploaded file
        // Use 30-day expiry for security - reduces exposure window if URLs leak
        const { data: signedUrlData } = await supabase.storage
          .from('device-photos')
          .createSignedUrl(fileName, 60 * 60 * 24 * 30); // 30 day expiry

        if (signedUrlData?.signedUrl) {
          uploadedUrls.push(signedUrlData.signedUrl);
        }
      }

      return uploadedUrls;
    } catch (error) {
      console.error('Error uploading photos:', error);
      toast.error('Failed to upload some photos');
      return uploadedUrls;
    } finally {
      setUploading(false);
    }
  };

  return { uploadPhotos, uploading };
};
