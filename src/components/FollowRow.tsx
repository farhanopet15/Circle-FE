import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import UserAvatar from "./UserAvatar";

export type FollowUser = {
  id: string;
  username: string;
  full_name: string;
  photo_profile?: string | null;
  isFollowedByMe?: boolean;
};

type Props = {
  u: FollowUser;
  compact?: boolean; // untuk Suggested list
};

export default function FollowRow({ u, compact }: Props) {
  const [isFollowed, setIsFollowed] = useState(!!u.isFollowedByMe);
  const [loading, setLoading] = useState(false);

  const toggleFollow = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (isFollowed) {
        await api.delete(`/api/follows/${u.id}`);
        setIsFollowed(false);
      } else {
        await api.post(`/api/follows/${u.id}`);
        setIsFollowed(true);
      }
    } catch (e) {
      console.error("toggle follow error", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex items-center justify-between ${compact ? "py-2" : "py-3"}`}>
      <div className="flex items-center gap-3 min-w-0">
        <UserAvatar size={compact ? 32 : 40} name={u.full_name} src={u.photo_profile} />
        <div className="truncate leading-tight">
          <Link to={`/profile/${u.username}`} className="font-semibold hover:underline truncate">
            {u.full_name}
          </Link>
          <div className="text-zinc-400 text-sm truncate">@{u.username}</div>
        </div>
      </div>

      <button
        onClick={toggleFollow}
        disabled={loading}
        className={`px-4 py-1 rounded-full text-sm border transition ${
          isFollowed
            ? "bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700"
            : "bg-green-500 text-black border-transparent hover:bg-green-600"
        } disabled:opacity-50`}
      >
        {isFollowed ? "Following" : "Follow"}
      </button>
    </div>
  );
}