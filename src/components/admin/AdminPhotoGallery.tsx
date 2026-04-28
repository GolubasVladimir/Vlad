import { useState, useEffect } from 'react';
import { Image as ImageIcon, Loader2, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AdminPhotoGalleryProps {
  imagePaths: string[];
  compact?: boolean;
}

const AdminPhotoGallery = ({ imagePaths, compact = false }: AdminPhotoGalleryProps) => {
  const [signedUrls, setSignedUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const generateSignedUrls = async () => {
      if (!imagePaths || imagePaths.length === 0) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(false);
      const urls: string[] = [];

      for (const path of imagePaths) {
        // Check if it's already a signed URL (legacy data) or a path
        if (path.startsWith('http')) {
          urls.push(path);
        } else {
          // Generate signed URL from path
          const { data, error: signError } = await supabase.storage
            .from('device-photos')
            .createSignedUrl(path, 60 * 60); // 1 hour expiry

          if (data?.signedUrl) {
            urls.push(data.signedUrl);
          } else if (signError) {
            console.error('Error generating signed URL:', signError);
          }
        }
      }

      setSignedUrls(urls);
      setLoading(false);

      if (urls.length === 0 && imagePaths.length > 0) {
        setError(true);
      }
    };

    generateSignedUrls();
  }, [imagePaths]);

  if (!imagePaths || imagePaths.length === 0) {
    return compact ? (
      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
        <ImageIcon className="w-5 h-5 text-muted-foreground" />
      </div>
    ) : null;
  }

  if (loading) {
    return compact ? (
      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
      </div>
    ) : (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error || signedUrls.length === 0) {
    return compact ? (
      <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center">
        <ImageIcon className="w-5 h-5 text-destructive" />
      </div>
    ) : (
      <div className="text-sm text-muted-foreground">Nu se pot încărca pozele</div>
    );
  }

  // Compact mode: show first image as thumbnail with count
  if (compact) {
    return (
      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-border">
        <img
          src={signedUrls[0]}
          alt="Device"
          className="w-full h-full object-cover"
        />
        {imagePaths.length > 1 && (
          <span className="absolute bottom-0 right-0 bg-background/80 text-xs px-1 rounded-tl">
            +{imagePaths.length - 1}
          </span>
        )}
      </div>
    );
  }

  // Full gallery mode
  return (
    <div className="bg-muted/50 rounded-xl p-4">
      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
        <ImageIcon className="w-4 h-4" />
        Device Photos ({signedUrls.length})
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {signedUrls.map((url, idx) => (
          <a
            key={idx}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative aspect-square rounded-lg overflow-hidden border border-border hover:border-primary transition-colors group"
          >
            <img
              src={url}
              alt={`Device photo ${idx + 1}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
            <span className="absolute bottom-1 right-1 bg-background/80 text-xs px-2 py-0.5 rounded flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              {idx + 1}/{signedUrls.length}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default AdminPhotoGallery;
