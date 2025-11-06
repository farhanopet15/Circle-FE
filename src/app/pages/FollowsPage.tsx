import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../lib/api";
import FollowRow, { FollowUser } from "../../components/FollowRow";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome, faSearch, faHeart, faUser } from "@fortawesome/free-solid-svg-icons";

type Tab = "followers" | "following";

export default function FollowsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const tab: Tab = useMemo(() => {
    const t = new URLSearchParams(location.search).get("tab");
    return t === "following" ? "following" : "followers";
  }, [location.search]);

  const [users, setUsers] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<FollowUser[]>([]);

  const loadTab = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: { users: FollowUser[] } }>(`/api/follows?tab=${tab}`);
      setUsers(res.data.data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!q.trim()) loadTab();
  }, [tab]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const term = q.trim();
      if (!term) {
        setResults([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const res = await api.get<{ code: number; data: FollowUser[] }>(
          `/api/user/search?query=${encodeURIComponent(term)}`
        );
        setResults(res.data.data);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const switchTab = (t: Tab) => {
    const qy = new URLSearchParams(location.search);
    qy.set("tab", t);
    navigate(`/follows?${qy.toString()}`);
  };

  const listToShow = q.trim() ? results : users;
  const showLoading = q.trim() ? searching : loading;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 min-h-screen bg-black text-white">
      {/* LEFT NAV */}
      <aside className="hidden md:flex md:col-span-3 border-r border-zinc-800">
        <div className="flex flex-col justify-between w-full p-4">
          <div>
            <h1 className="text-3xl font-extrabold text-green-500 mb-8">circle</h1>
            <nav className="space-y-3">
              <Link to="/" className="flex items-center gap-3 text-lg hover:text-green-500">
                <FontAwesomeIcon icon={faHome} />
                <span>Home</span>
              </Link>
              <span className="flex items-center gap-3 text-lg text-green-500 font-medium">
                <FontAwesomeIcon icon={faHeart} />
                <span>Follows</span>
              </span>
              <Link to="/profile" className="flex items-center gap-3 text-lg hover:text-green-500">
                <FontAwesomeIcon icon={faUser} />
                <span>Profile</span>
              </Link>
            </nav>
          </div>
        </div>
      </aside>

      {/* CENTER */}
      <main className="md:col-span-6 border-r border-zinc-800">
        <div className="sticky top-0 bg-black/80 backdrop-blur border-b border-zinc-800 p-4">
          <h2 className="text-xl font-bold">Follows</h2>

          {/* Search bar */}
          <div className="relative mt-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users…"
              className="w-full bg-zinc-800 text-white rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
              <FontAwesomeIcon icon={faSearch} />
            </span>
          </div>

          {!q.trim() && (
            <div className="mt-3 flex border-b border-zinc-800">
              <button
                onClick={() => switchTab("followers")}
                className={`py-3 px-2 border-b-2 ${
                  tab === "followers" ? "border-green-500 text-white" : "border-transparent text-zinc-400"
                }`}
              >
                Followers
              </button>
              <button
                onClick={() => switchTab("following")}
                className={`py-3 px-2 ml-6 border-b-2 ${
                  tab === "following" ? "border-green-500 text-white" : "border-transparent text-zinc-400"
                }`}
              >
                Following
              </button>
            </div>
          )}
        </div>

        <div className="p-4">
          {showLoading ? (
            <div className="text-zinc-400">Loading…</div>
          ) : listToShow.length === 0 ? (
            <div className="text-zinc-400">Belum ada data.</div>
          ) : (
            listToShow.map((u) => <FollowRow key={u.id} u={u} />)
          )}
        </div>
      </main>

      <aside className="hidden md:block md:col-span-3 p-6" />
    </div>
  );
}