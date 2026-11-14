import YoutubePlayer from 'react-native-youtube-iframe';

export interface VideoPlayerProps {
  videoId: string;
  height: number;
}

export function VideoPlayer({ videoId, height }: VideoPlayerProps) {
  return <YoutubePlayer height={height} videoId={videoId} />;
}
