import { useState, useCallback } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDevicePhotos } from '@/hooks/useDevicePhotos';

interface DevicePhotoUploadProps {
  onPhotosUploaded: (urls: string[]) => void;
  maxPhotos?: number;
}

const DevicePhotoUpload = ({ onPhotosUploaded, maxPhotos = 5 }: DevicePhotoUploadProps) => {
  const [previews, setPreviews] = useState<{ file: File; preview: string }[]>([]);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const { uploadPhotos, uploading } = useDevicePhotos();

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = maxPhotos - previews.length;
    const filesToAdd = files.slice(0, remainingSlots);

    const newPreviews = filesToAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setPreviews((prev) => [...prev, ...newPreviews]);
  }, [previews.length, maxPhotos]);

  const removePreview = useCallback((index: number) => {
    setPreviews((prev) => {
      const newPreviews = [...prev];
      URL.revokeObjectURL(newPreviews[index].preview);
      newPreviews.splice(index, 1);
      return newPreviews;
    });
  }, []);

  const handleUpload = async () => {
    if (previews.length === 0) return;

    const files = previews.map((p) => p.file);
    const urls = await uploadPhotos(files);

    if (urls.length > 0) {
      const allUrls = [...uploadedUrls, ...urls];
      setUploadedUrls(allUrls);
      onPhotosUploaded(allUrls);

      // Clear previews after successful upload
      previews.forEach((p) => URL.revokeObjectURL(p.preview));
      setPreviews([]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-foreground">Device Photos</h3>
          <p className="text-sm text-muted-foreground">
            Upload up to {maxPhotos} photos for condition verification
          </p>
        </div>
        {previews.length > 0 && (
          <Button
            onClick={handleUpload}
            disabled={uploading}
            size="sm"
            variant="hero"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Upload {previews.length} Photo{previews.length > 1 ? 's' : ''}
              </>
            )}
          </Button>
        )}
      </div>

      {/* Upload Area */}
      {previews.length < maxPhotos && (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-muted/30 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <ImageIcon className="w-8 h-8 mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-primary">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
          </div>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
          />
        </label>
      )}

      {/* Preview Grid */}
      {(previews.length > 0 || uploadedUrls.length > 0) && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {/* Uploaded images */}
          {uploadedUrls.map((url, index) => (
            <div
              key={`uploaded-${index}`}
              className="relative aspect-square rounded-lg overflow-hidden border border-primary/50"
            >
              <img
                src={url}
                alt={`Uploaded ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                <span className="text-xs font-medium text-primary bg-background/80 px-2 py-1 rounded">
                  Uploaded
                </span>
              </div>
            </div>
          ))}

          {/* Pending previews */}
          {previews.map((preview, index) => (
            <div
              key={`preview-${index}`}
              className="relative aspect-square rounded-lg overflow-hidden border border-border"
            >
              <img
                src={preview.preview}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => removePreview(index)}
                className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DevicePhotoUpload;
