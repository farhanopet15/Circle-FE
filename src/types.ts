export interface User {
  id: string;
  username: string;
  full_name: string;
  email: string;
  photo_profile?: string;
  bio?: string;
  created_at: string;
  avatar_url: string;
}

export interface Like {
  id: string;
  user_id: string;
  thread_id: string;
}

export interface Reply {
  id: string;
  user_id: string;
  thread_id: string;
  image?: string;
  content: string;
  created_at: string;
  user: User;
  thread: Thread;
}

export interface Thread {
  id: string;
  content: string;
  number_of_replies: number;
  created_at: string;
  user: {
    id: string;
    username: string;
    full_name: string;
  };
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ThreadsResponse {
  message: string;
  data: Thread[];
}