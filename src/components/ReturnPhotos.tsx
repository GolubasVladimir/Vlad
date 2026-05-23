import { useReturnPhotoUrls } from '@/lib/returnPhotos';

interface Props {
  images: string[];
  size?: 'sm' | 'md';
}

const ReturnPhotos = ({ images, size = 'sm' }: Props) => {
  const urls = useReturnPhotoUrls(images);
  if (!images || images.length === 0) return null;
  const dim = size === 'sm' ? 'w-16 h-16' : 'w-20 h-20';
  return (
    <div className="flex flex-wrap gap-2">
      {urls.map((url, i) => (
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noreferrer"
          className={`block ${dim} rounded-md overflow-hidden border border-border bg-muted hover:opacity-80 transition-opacity`}
        >
          <img src={url} alt={`Poza retur ${i + 1}`} className="w-full h-full object-cover" />
        </a>
      ))}
    </div>
  );
};

export default ReturnPhotos;
