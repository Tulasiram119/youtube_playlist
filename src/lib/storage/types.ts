export interface Channel {
  id: string; // The YouTube channel ID
  url: string; // Original URL provided
  rssUrl: string; // Extracted RSS URL
  name: string; // Channel name
  avatarUrl?: string; // Channel avatar
  addedAt: number; // Timestamp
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
