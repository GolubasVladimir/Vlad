import { useState, useCallback, useEffect } from 'react';
import { X, Image as ImageIcon, Loader2, CheckCircle } from 'lucide-react';
import { useDevicePhotos } from '@/hooks/useDevicePhotos';

interface DevicePhotoUploadProps {
  onPhotosUploaded: (urls: string[]) => void;
  maxPhotos?: number;
}

const DevicePhotoUpload = ({ onPhotosUploaded, maxPhotos = 5 }: DevicePhotoUploadProps) => {
  const [uploadedPaths, setUploadedPaths] = useState<string[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const { uploadPhotos, uploading } = useDevicePhotos();

  // Notify parent whenever uploaded paths change
  useEffect(() => {
    onPhotosUploaded(uploadedPaths);
  }, [uploadedPaths, onPhotosUploaded]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('[DevicePhotoUpload] File input changed');
    const files = Array.from(e.target.files || []);
    console.log('[DevicePhotoUpload] Files selected:', files.length);
    
    if (files.length === 0) {
      console.log('[DevicePhotoUpload] No files, returning');
      return;
    }

    const remainingSlots = maxPhotos - uploadedPaths.length;
    const filesToUpload = files.slice(0, remainingSlots);
    console.log('[DevicePhotoUpload] Files to upload:', filesToUpload.length);

    if (filesToUpload.length === 0) {
      console.log('[DevicePhotoUpload] No slots remaining');
      return;
    }

    // Auto-upload immediately when files are selected
    console.log('[DevicePhotoUpload] Starting upload...');
    const result = await uploadPhotos(filesToUpload);
    console.log('[DevicePhotoUpload] Upload result:', result);

    if (result.paths.length > 0) {
      setUploadedPaths((prev) => [...prev, ...result.paths]);
      setPreviewUrls((prev) => [...prev, ...result.signedUrls]);
    }

    // Reset input
    e.target.value = '';
  }, [uploadedPaths.length, maxPhotos, uploadPhotos]);

  const removePhoto = useCallback((index: number) => {
    setUploadedPaths((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const totalPhotos = uploadedPaths.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-foreground">Device Photos</h3>
          <p className="text-sm text-muted-foreground">
            Upload up to {maxPhotos} photos for condition verification
          </p>
        </div>
        {totalPhotos > 0 && (
          <div className="flex items-center gap-2 text-sm text-primary">
            <CheckCircle className="w-4 h-4" />
            {totalPhotos} photo{totalPhotos > 1 ? 's' : ''} uploaded
          </div>
        )}
      </div>

      {/* Upload Area */}
      {totalPhotos < maxPhotos && (
        <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-muted/30 transition-colors ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 mb-2 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </>
            ) : (
              <>
                <ImageIcon className="w-8 h-8 mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-primary">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
              </>
            )}
          </div>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            disabled={uploading}
          />
        </label>
      )}

      {/* Uploaded Photos Grid */}
      {previewUrls.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {previewUrls.map((url, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-lg overflow-hidden border border-primary/50"
            >
              <img
                src={url}
                alt={`Device photo ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => removePhoto(index)}
                className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90 transition-colors"
                type="button"
              >
                <X className="w-3 h-3" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-primary-foreground text-xs py-0.5 text-center">
                Uploaded
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DevicePhotoUpload;
