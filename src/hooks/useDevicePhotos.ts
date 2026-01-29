import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface UploadResult {
  paths: string[];
  signedUrls: string[];
}

export const useDevicePhotos = () => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const uploadPhotos = async (files: File[]): Promise<UploadResult> => {
    console.log('[useDevicePhotos] uploadPhotos called with', files.length, 'files');
    
    if (!user) {
      console.log('[useDevicePhotos] No user, aborting upload');
      toast.error('You must be logged in to upload photos');
      return { paths: [], signedUrls: [] };
    }

    console.log('[useDevicePhotos] User authenticated:', user.id);

    setUploading(true);
    const paths: string[] = [];
    const signedUrls: string[] = [];

    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        // Store path relative to bucket: userId/timestamp-random.ext
        const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('device-photos')
          .upload(filePath, file);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

        // Store the file path (not signed URL) for database storage
        paths.push(filePath);

        // Get signed URL for immediate preview
        const { data: signedUrlData } = await supabase.storage
          .from('device-photos')
          .createSignedUrl(filePath, 60 * 60 * 24 * 30); // 30 day expiry for preview

        if (signedUrlData?.signedUrl) {
          signedUrls.push(signedUrlData.signedUrl);
        }
      }

      if (paths.length > 0) {
        toast.success(`${paths.length} photo${paths.length > 1 ? 's' : ''} uploaded successfully`);
      }

      return { paths, signedUrls };
    } catch (error) {
      console.error('Error uploading photos:', error);
      toast.error('Failed to upload some photos');
      return { paths, signedUrls };
    } finally {
      setUploading(false);
    }
  };

  // Generate signed URLs for stored paths (for admin viewing)
  const getSignedUrls = async (paths: string[]): Promise<string[]> => {
    const signedUrls: string[] = [];

    for (const path of paths) {
      const { data } = await supabase.storage
        .from('device-photos')
        .createSignedUrl(path, 60 * 60); // 1 hour expiry for viewing

      if (data?.signedUrl) {
        signedUrls.push(data.signedUrl);
      }
    }

    return signedUrls;
  };

  return { uploadPhotos, getSignedUrls, uploading };
};
