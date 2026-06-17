/**
 * Types definition for Glimpse (Instagram Clone)
 */

export interface User {
  id: string;
  email: string;
  phone?: string;
  fullName: string;
  username: string;
  bio?: string;
  website?: string;
  avatarUrl?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatarUrl?: string;
  imageUrl: string;
  caption: string;
  likes: string[]; // List of user IDs who liked
  commentsCount: number;
  createdAt: string;
  isSaved?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  username: string;
  userAvatarUrl?: string;
  text: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
