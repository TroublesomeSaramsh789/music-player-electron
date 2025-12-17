export interface Track {
  name: string;
  path: string;
  url: string;
}

declare global {
  interface Window {
    electronAPI?: {
      selectMusicFolder: () => Promise<{
        directory: string | null;
        tracks: Track[];
      }>;
    };
  }
}

export {};


