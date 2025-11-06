import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";
import { socket } from "../lib/socket";
import UserAvatar from "./UserAvatar";

type ApiUser = {
  id: string;
  username: string;
  full_name: string;
  photo_profile?: string | null;
};

type ApiThread = {
  id: string;
  content: string;
  user: ApiUser;
  created_at: string;
  likes: number;
  reply: number;
  isLiked: boolean;
  image?: string | null;
};

type ApiComment = {
  id: string;
  content: string;
  user: ApiUser;
  created_at: string;
  likes: number;
  isLiked: boolean;
  image?: string | null;
};

type ThreadDetailResponse = {
  code: number;
  status: string;
  message: string;
  data: { thread: ApiThread };
};

type CommentsResponse = {
  code: number;
  status: string;
  message: string;
  data: { comments: ApiComment[] };
};

type MeResponse = {
  code: number;
  status: string;
  data: { user: ApiUser };
};

const ThreadDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [me, setMe] = useState<ApiUser | null>(null); // ⬅️ NEW

  const [thread, setThread] = useState<ApiThread | null>(null);
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [reply, setReply] = useState("");
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyPreview, setReplyPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [sendingLike, setSendingLike] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMe = async () => {
    try {
      const r = await api.get<MeResponse>("/api/user/me");
      setMe(r.data.data.user);
    } catch (e) {
      console.error(e);
    }
  };

  const loadDetail = async () => {
    try {
      setLoading(true);
      const t = await api.get<ThreadDetailResponse>(`/api/threads/${id}`);
      setThread(t.data.data.thread);
      const c = await api.get<CommentsResponse>(`/api/threads/${id}/comments`);
      setComments(c.data.data.comments);
      setError(null);
    } catch (e: any) {
      console.error(e);
      setError(
        e?.response?.data?.message || "Gagal memuat detail thread. Coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    loadMe();
    loadDetail();
    socket.emit("join-thread", id);

    const onLiked = (p: { threadId: string }) => {
      if (p.threadId === id) loadDetail();
    };
    const onComment = (p: { threadId: string }) => {
      if (p.threadId === id) loadDetail();
    };

    socket.on("thread:liked", onLiked);
    socket.on("comment:created", onComment);

    return () => {
      socket.emit("leave-thread", id);
      socket.off("thread:liked", onLiked);
      socket.off("comment:created", onComment);
    };
  }, [id]);

  const handleLike = async () => {
    if (!id || sendingLike) return;
    try {
      setSendingLike(true);
      await api.post(`/api/threads/${id}/like`);
      await loadDetail();
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || "Gagal menyukai thread.");
    } finally {
      setSendingLike(false);
    }
  };

  const onPickReply = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setReplyFile(f);
    setReplyPreview(f ? URL.createObjectURL(f) : null);
  };

  const handleReply = async () => {
    const content = reply.trim();
    if (!id || (!content && !replyFile) || sendingReply) return;
    try {
      setSendingReply(true);
      const form = new FormData();
      form.append("content", content);
      if (replyFile) form.append("image", replyFile);
      await api.post(`/api/threads/${id}/comments`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setReply("");
      setReplyFile(null);
      setReplyPreview(null);
      await loadDetail();
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || "Gagal mengirim reply.");
    } finally {
      setSendingReply(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-400">{error}</div>;
  if (!thread) return <div className="p-6">Thread tidak ditemukan.</div>;

  return (
    <div className="md:col-span-6 xl:col-span-6 border-r border-zinc-800">
      {/* Thread utama */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-start gap-3">
          <UserAvatar
            name={thread.user.full_name}
            src={thread.user.photo_profile}
            size={48}
          />
          <div className="flex-1">
            <div className="font-semibold">
              {thread.user.full_name}{" "}
              <span className="text-zinc-400">@{thread.user.username}</span>
            </div>
            <div className="mt-1 whitespace-pre-wrap">{thread.content}</div>
            {thread.image && (
              <img
                src={thread.image}
                alt="thread"
                className="mt-3 rounded-xl max-h-[480px] object-cover"
              />
            )}
            <div className="mt-2 text-sm text-zinc-500">
              {new Date(thread.created_at).toLocaleString()}
            </div>
            <div className="mt-3 flex gap-6 text-sm text-zinc-500">
              <button
                onClick={handleLike}
                disabled={sendingLike}
                className={`hover:text-green-500 ${
                  thread.isLiked ? "text-green-500" : ""
                } ${sendingLike ? "opacity-50 cursor-not-allowed" : ""}`}
                title="Like"
              >
                ❤️ {thread.likes}
              </button>
              <span>💬 {thread.reply} Replies</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form reply (text + gambar) */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-start gap-3">
          <UserAvatar
            name={me?.full_name || "Me"}
            src={me?.photo_profile}
            size={40}
          />
          <div className="flex-1">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Tulis balasan kamu…"
              className="w-full bg-transparent border-b border-zinc-800 focus:outline-none pb-2"
            />
            {replyPreview && (
              <div className="mt-3">
                <img
                  src={replyPreview}
                  alt="preview"
                  className="max-h-64 rounded-lg object-cover"
                />
              </div>
            )}
            <div className="mt-3 flex items-center justify-between">
              <div>
                <input
                  id="replyImg"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onPickReply}
                />
                <label
                  htmlFor="replyImg"
                  className="cursor-pointer text-green-500 text-sm"
                >
                  + Photo
                </label>
              </div>
              <button
                onClick={handleReply}
                disabled={sendingReply || (!reply.trim() && !replyFile)}
                className={`bg-green-500 text-black font-bold py-1 px-4 rounded-full ${
                  sendingReply || (!reply.trim() && !replyFile)
                    ? "opacity-60 cursor-not-allowed"
                    : "hover:bg-green-600"
                }`}
              >
                {sendingReply ? "Sending..." : "Reply"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Replies */}
      {comments.map((c) => (
        <div key={c.id} className="p-4 border-b border-zinc-800">
          <div className="flex items-start gap-3">
            <UserAvatar
              name={c.user.full_name}
              src={c.user.photo_profile}
              size={40}
            />
            <div className="flex-1">
              <div className="font-semibold">
                {c.user.full_name}{" "}
                <span className="text-zinc-400">@{c.user.username}</span>
              </div>
              <div className="mt-1 whitespace-pre-wrap">{c.content}</div>
              {c.image && (
                <img
                  src={c.image}
                  alt="comment"
                  className="mt-2 rounded-xl max-h-[360px] object-cover"
                />
              )}
              <div className="mt-2 text-sm text-zinc-500">
                {new Date(c.created_at).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ThreadDetail;