import React from "react";
import { Thread } from "../types";

type ThreadCompat = Thread & {
  likes?: number;
  like_count?: number;
  replies?: number;
  image?: string;
  user: Thread["user"] & {
    photo_profile?: string;
    avatar?: string;
    avatar_url?: string;
  };
};

const ThreadCard = ({ thread }: { thread: ThreadCompat }) => {
  const { content, created_at, user } = thread;

  const likes = thread.likes ?? thread.like_count ?? 0;
  const replies = thread.replies ?? thread.number_of_replies ?? 0;

  const avatar =
    user.photo_profile ??
    user.avatar ??
    user.avatar_url ??
    `https://i.pravatar.cc/150?u=${encodeURIComponent(user.id || user.username)}`;

  const image = thread.image;

  return (
    <div className="p-4 flex space-x-4 border-b border-zinc-800">
      <div className="flex-shrink-0">
        <img
          src={avatar}
          alt={user.username}
          className="w-10 h-10 rounded-full object-cover"
        />
      </div>

      <div className="flex-grow">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{user.full_name}</span>
          <span className="text-sm text-zinc-400">@{user.username}</span>
          <span className="text-sm text-zinc-500">·</span>
          <span className="text-sm text-zinc-500">
            {new Date(created_at).toLocaleString()}
          </span>
        </div>

        <p className="mt-1 text-sm whitespace-pre-wrap">{content}</p>

        {image ? (
          <img
            src={image}
            alt="Thread"
            className="mt-3 rounded-lg border border-zinc-800"
          />
        ) : null}

        <div className="mt-2 flex gap-6 text-zinc-500 text-sm">
          <div className="hover:text-green-500 transition-colors cursor-default">
            ❤️ {likes}
          </div>
          <div className="hover:text-green-500 transition-colors cursor-default">
            💬 {replies}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreadCard;
