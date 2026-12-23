export type PostStatus = "draft" | "published" | "archived" | "unlisted";

export interface Post {
  id: string;
  title: string;
  date: string;
  description: string;
  slug: string;
  tags: string[];
  status: PostStatus;
}
