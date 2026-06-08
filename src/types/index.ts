export interface LyricLine {
  id: string;
  text: string;
  startTime: number | null;
}

export interface Metadata {
  title: string;
  artist: string;
  album: string;
  editby: string;
}
