export type PostStatus = 'draft' | 'scheduled' | 'published' | 'failed';
export type EventType = 'scheduled' | 'published' | 'error';

export interface Post {
  id: string;
  content: string;
  scheduled_at: string;
  status: PostStatus;
  created_at: string;
}

export interface Log {
  id: string;
  post_id: string;
  event_type: EventType;
  message: string;
  created_at: string;
}

export interface PostAnalytics {
  id: string;
  post_id: string;
  impressions: number;
  likes: number;
  retweets: number;
  clicks: number;
  ctr: number;
}

export interface AppSettings {
  api_key: string;
  api_secret: string;
  access_token: string;
  scheduler_frequency: string;
  scheduler_active: boolean;
}
