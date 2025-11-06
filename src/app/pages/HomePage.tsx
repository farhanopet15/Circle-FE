import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { socket } from "../../lib/socket";
import UserAvatar from "../../components/UserAvatar";
import FollowRow, { FollowUser } from "../../components/FollowRow";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome, faSearch, faHeart, faUser } from "@fortawesome/free-solid-svg-icons";

type ApiUser = {
  id: string;
  username: string;
  full_name: string;
  bio?: string | null;
  photo_profile?: string | null;
  cover_image?: string | null;
};

type ApiThread = {
  id: string;
  content: string;
  image?: string | null;
  created_at: string;
  user: ApiUser;
  likes: number;
  reply: number;
  isLiked: boolean;
};

type ThreadsIndexResponse = {
  code: number;
  status: string;
  message: string;
  data: { threads: ApiThread[] };
};

type UserResponse = {
  code: number;
  status: string;
  data: { user: ApiUser };
};

type MeStats = { followers: number; following: number };

export default function HomePage() {
  const navigate = useNavigate();

  const [me, setMe] = useState<ApiUser | null>(null);
  const [stats, setStats] = useState<MeStats>({ followers: 0, following: 0 });

  const [threads, setThreads] = useState<ApiThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [suggested, setSuggested] = useState<FollowUser[]>([]);

  const loadThreads = async () => {
    try {
      setLoading(true);
      const res = await api.get<ThreadsIndexResponse>("/api/threads");
      setThreads(res.data.data.threads);
      setError(null);
    } catch (e) {
      console.error(e);
      setError("Gagal mengambil data threads.");
    } finally {
      setLoading(false);
    }
  };

  const loadMe = async () => {
    try {
      const meRes = await api.get<UserResponse>("/api/user/me");
      setMe(meRes.data.data.user);

      const statsRes = await api.get<{ data: MeStats }>("/api/user/me/stats");
      setStats(statsRes.data.data);

      const sug = await api.get<{ data: FollowUser[] }>("/api/user/suggested");
      setSuggested(sug.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    loadMe();
    loadThreads();

    const onCreated = (thread: ApiThread) =>
      setThreads((prev) => [thread, ...prev]);

    socket.on("thread:created", onCreated);
    return () => {
      socket.off("thread:created", onCreated);
    };
  }, []);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const createPost = async () => {
    if (!content.trim() && !file) return;
    try {
      const form = new FormData();
      form.append("content", content.trim());
      if (file) form.append("image", file);
      await api.post("/api/threads", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setContent("");
      setFile(null);
      setPreview(null);
      await loadThreads();
    } catch (e) {
      console.error(e);
      alert("Gagal membuat thread.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 min-h-screen bg-black text-white">
      {/* LEFT NAV */}
      <aside className="hidden md:flex md:col-span-3 xl:col-span-3 border-r border-zinc-800">
        <div className="flex flex-col justify-between w-full p-4">
          <div>
            <h1 className="text-3xl font-extrabold text-green-500 mb-8">circle</h1>
            <nav className="space-y-3">
              <Link className="flex items-center gap-3 text-lg font-medium text-green-500" to="/">
                <FontAwesomeIcon icon={faHome} />
                <span>Home</span>
              </Link>
              <Link className="flex items-center gap-3 text-lg hover:text-green-500" to="/search">
                <FontAwesomeIcon icon={faSearch} />
                <span>Search</span>
              </Link>
              <Link className="flex items-center gap-3 text-lg hover:text-green-500" to="/follows?tab=followers">
                <FontAwesomeIcon icon={faHeart} />
                <span>Follows</span>
              </Link>
              <Link className="flex items-center gap-3 text-lg hover:text-green-500" to="/profile">
                <FontAwesomeIcon icon={faUser} />
                <span>Profile</span>
              </Link>
            </nav>
          </div>
          <button onClick={logout} className="self-start mt-8 text-zinc-400 hover:text-white">
            Logout
          </button>
        </div>
      </aside>

      {/* CENTER */}
      <main className="md:col-span-6 xl:col-span-6 border-r border-zinc-800">
        {/* Header */}
        <div className="sticky top-0 bg-black/80 backdrop-blur border-b border-zinc-800 p-4">
          <h2 className="text-xl font-bold">Home</h2>
        </div>

        {/* Composer */}
        <section className="p-4 border-b border-zinc-800">
          <div className="flex gap-3">
            <UserAvatar
              name={me?.full_name || "Me"}
              src={me?.photo_profile}
              size={40}
              className="shrink-0"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What is happening?!"
              className="flex-1 bg-transparent placeholder-zinc-500 focus:outline-none text-base"
            />
          </div>

          {preview && (
            <div className="mt-3">
              <img src={preview} alt="preview" className="max-h-64 rounded-lg object-cover" />
            </div>
          )}

          <div className="mt-3 flex items-center justify-between">
            <div>
              <input
                type="file"
                id="fileInput"
                className="hidden"
                accept="image/*"
                onChange={onPickFile}
              />
              <label htmlFor="fileInput" className="cursor-pointer text-green-500 text-sm">
                + Photo
              </label>
            </div>
            <button
              onClick={createPost}
              className="bg-green-500 text-black font-bold py-2 px-6 rounded-full hover:bg-green-600"
            >
              Post
            </button>
          </div>
        </section>

        {/* Threads list */}
        {loading ? (
          <p className="text-center p-6">Loading threads...</p>
        ) : error ? (
          <p className="text-center p-6 text-red-500">{error}</p>
        ) : threads.length === 0 ? (
          <p className="text-center p-6 text-zinc-500">Belum ada thread.</p>
        ) : (
          threads.map((t) => (
            <div key={t.id} className="p-4 border-b border-zinc-800">
              <div className="flex items-start gap-3">
                <UserAvatar
                  name={t.user.full_name}
                  src={t.user.photo_profile}
                  size={40}
                  className="shrink-0"
                />
                <div className="flex-1">
                  <div className="font-semibold">
                    {t.user.full_name}{" "}
                    <span className="text-zinc-400">@{t.user.username}</span>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap">{t.content}</div>

                  {t.image && (
                    <img
                      src={t.image}
                      alt="thread"
                      className="mt-3 rounded-xl max-h-[480px] object-cover"
                    />
                  )}

                  <div className="mt-2 text-sm text-zinc-500">
                    {new Date(t.created_at).toLocaleString()}
                  </div>
                  <div className="mt-2 text-sm flex gap-6 text-zinc-500">
                    <Link to={`/thread/${t.id}`} className="hover:text-green-500">
                      ❤️ {t.likes}
                    </Link>
                    <Link to={`/thread/${t.id}`} className="hover:text-green-500">
                      💬 {t.reply} Replies
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      {/* RIGHT */}
      <aside className="hidden md:block md:col-span-3 xl:col-span-3 p-6">
        <div className="bg-zinc-900 rounded-2xl overflow-hidden shadow-lg">
          {/* Cover */}
          {me?.cover_image ? (
            <div className="h-24 w-full">
              <img src={me.cover_image} alt="cover" className="h-24 w-full object-cover" />
            </div>
          ) : (
            <div className="h-24 w-full bg-gradient-to-r from-green-400/30 to-green-500/20" />
          )}

          <div className="p-4 -mt-8">
            <div className="flex items-center gap-3">
              <UserAvatar name={me?.full_name} src={me?.photo_profile} size={56} />
              <button className="ml-auto text-xs px-3 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700">
                <Link to="/profile">Edit Profile</Link>
              </button>
            </div>

            <div className="mt-3">
              <div className="font-semibold">{me?.full_name || "Your Name"}</div>
              <div className="text-zinc-400 text-sm">@{me?.username || "username"}</div>
            </div>

            {/* ✅ Tampilkan bio jika ada */}
            {me?.bio && (
              <div className="mt-3 text-sm text-zinc-400">
                {me.bio}
              </div>
            )}

            <div className="mt-3 flex gap-4 text-sm">
              <Link to="/follows?tab=following" className="hover:underline">
                <b>{stats.following}</b> Following
              </Link>
              <Link to="/follows?tab=followers" className="hover:underline">
                <b>{stats.followers}</b> Followers
              </Link>
            </div>
          </div>
        </div>

        {/* Suggested for you */}
        <div className="mt-6 bg-zinc-900 rounded-2xl p-4">
          <h3 className="text-lg font-bold mb-4">Suggested for you</h3>
          {suggested.length === 0 ? (
            <div className="text-zinc-400 text-sm">No suggestions.</div>
          ) : (
            suggested.map((u) => <FollowRow key={u.id} u={u} compact />)
          )}
        </div>
      </aside>
    </div>
  );
}