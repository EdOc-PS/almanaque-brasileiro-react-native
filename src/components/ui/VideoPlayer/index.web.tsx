import type { VideoPlayerProps } from './index';

export function VideoPlayer({ videoId, height }: VideoPlayerProps) {
  return (
    <iframe
      title="YouTube"
      src={`https://www.youtube-nocookie.com/embed/${videoId}`}
      style={{ width: '100%', height, border: 0 }}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  );
}
