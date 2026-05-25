export interface Channel {
  id: string; // The YouTube channel ID
  url: string; // Original URL provided
  rssUrl: string; // Extracted RSS URL
  name: string; // Channel name
  avatarUrl?: string; // Channel avatar
  addedAt: number; // Timestamp
}

export interface StorageService {
  getChannels(): Promise<Channel[]>;
  addChannel(channel: Channel): Promise<void>;
  removeChannel(id: string): Promise<void>;
}
