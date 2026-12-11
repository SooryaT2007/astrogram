export type FeedType = "community" | "trending";

export type PostCategory =
  | "Deep Sky"
  | "Planetary"
  | "Lunar"
  | "Milky Way"
  | "Aurora"
  | "Solar"
  | "Equipment"
  | "Mission";

export const POST_CATEGORIES: PostCategory[] = [
  "Deep Sky",
  "Planetary",
  "Lunar",
  "Milky Way",
  "Aurora",
  "Solar",
  "Equipment",
  "Mission",
];

export interface AstroProfile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string;
  telescope: string;
  location: string;
  bortle_class: number | null;
  role: "member" | "admin";
  preferred_units: "metric" | "imperial";
  high_res_media: boolean;
  sky_alerts: boolean;
  created_at?: string;
}

export interface AstroPost {
  id: string;
  author_id: string;
  feed_type: FeedType;
  title: string | null;
  caption: string;
  category: string;
  target_object: string | null;
  equipment: string | null;
  bortle_class: number | null;
  media_url: string | null;
  media_key: string | null;
  media_type: "image" | "video" | null;
  likes_count: number;
  comments_count: number;
  is_pinned: boolean;
  created_at: string;
  author: Pick<
    AstroProfile,
    "id" | "username" | "full_name" | "avatar_url" | "role" | "telescope"
  >;
  viewer_has_liked?: boolean;
  viewer_has_bookmarked?: boolean;
}

export interface AstroComment {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author: Pick<AstroProfile, "id" | "username" | "full_name" | "avatar_url" | "role">;
}
