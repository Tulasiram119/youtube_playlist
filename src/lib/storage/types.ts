export interface Channel {
  id: string; // The YouTube channel ID (UC…)
  url: string; // Original URL provided by the user
  /** Uploads playlist ID from YouTube API (UU… or from contentDetails). Falls back to "UU" + id. */
  uploadsPlaylistId?: string;
  name: string; // Channel display name
  avatarUrl?: string; // Channel avatar URL
  addedAt: number; // Unix timestamp
  // rssUrl kept for backward compatibility with already-saved channels
  rssUrl?: string;
}

export interface SavedVideo {
  id: string; // YouTube video ID
  url: string; // Full watch URL
  title: string;
  thumbnailUrl: string;
  channelName: string;
  publishedAt: string; // ISO date string
  savedAt: number; // Timestamp when user saved it
}

export interface StorageService {
  getChannels(): Promise<Channel[]>;
  addChannel(channel: Channel): Promise<void>;
  removeChannel(id: string): Promise<void>;

  getSavedVideos(): Promise<SavedVideo[]>;
  saveVideo(video: SavedVideo): Promise<void>;
  unsaveVideo(id: string): Promise<void>;
  isVideoSaved(id: string): Promise<boolean>;
}
