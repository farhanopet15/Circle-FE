import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import FollowRow, { FollowUser } from "../../components/FollowRow";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome, faSearch, faHeart, faUser } from "@fortawesome/free-solid-svg-icons";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const id = setTimeout(async () => {
      const term = q.trim();
      if (!term) { setUsers([]); return; }
      setLoading(true);
      try {
        const res = await api.get<{ code:number; data: FollowUser[] }>(
          `/api/user/search?query=${encodeURIComponent(term)}`
        );
        setUsers(res.data.data);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(id);
  }, [q]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 min-h-screen bg-black text-white">
      {/* LEFT NAV */}
      <aside className="hidden md:flex md:col-span-3 border-r border-zinc-800">
        <div className="flex flex-col justify-between w-full p-4">
          <div>
            <h1 className="text-3xl font-extrabold text-green-500 mb-8">circle</h1>
            <nav className="space-y-3">
              <Link to="/" className="flex items-center gap-3 text-lg hover:text-green-500">
                <FontAwesomeIcon icon={faHome} /><span>Home</span>
              </Link>
              <span className="flex items-center gap-3 text-lg text-green-500 font-medium">
                <FontAwesomeIcon icon={faSearch} /><span>Search</span>
              </span>
              <Link to="/follows?tab=followers" className="flex items-center gap-3 text-lg hover:text-green-500">
                <FontAwesomeIcon icon={faHeart} /><span>Follows</span>
              </Link>
              <Link to="/profile" className="flex items-center gap-3 text-lg hover:text-green-500">
                <FontAwesomeIcon icon={faUser} /><span>Profile</span>
              </Link>
            </nav>
          </div>
        </div>
      </aside>

      {/* CENTER */}
      <main className="md:col-span-6 border-r border-zinc-800">
        <div className="sticky top-0 bg-black/80 backdrop-blur border-b border-zinc-800 p-4">
          <h2 className="text-xl font-bold">Search</h2>
          <div className="relative mt-3">
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users by name or @username…"
              className="w-full bg-zinc-800 text-white rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
              <FontAwesomeIcon icon={faSearch} />
            </span>
          </div>
        </div>

        <div className="p-4">
          {!q.trim() ? (
            <div className="text-zinc-400">Mulai ketik untuk mencari akun…</div>
          ) : loading ? (
            <div className="text-zinc-400">Loading…</div>
          ) : users.length === 0 ? (
            <div className="text-zinc-400">Tidak ada akun yang cocok.</div>
          ) : (
            users.map((u) => <FollowRow key={u.id} u={u} />)
          )}
        </div>
      </main>

      <aside className="hidden md:block md:col-span-3 p-6" />
    </div>
  );
}