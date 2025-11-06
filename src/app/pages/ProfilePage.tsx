import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import UserAvatar from "../../components/UserAvatar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

type Me = {
  id: string;
  username: string;
  full_name: string;
  bio?: string | null;
  photo_profile?: string | null;
  cover_image?: string | null;
};

export default function ProfilePage() {
  const navigate = useNavigate();

  const [me, setMe] = useState<Me | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const avatarInput = useRef<HTMLInputElement>(null);

  const loadMe = async () => {
    const r = await api.get<{ data: { user: Me } }>("/api/user/me");
    const u = r.data.data.user;
    setMe(u);
    setFullName(u.full_name);
    setUsername(u.username);
    setBio(u.bio || "");
  };

  useEffect(() => {
    loadMe();
  }, []);

  const saveProfile = async () => {
    if (!me) return;
    setSaving(true);
    try {
      await api.put("/api/user/profile", { full_name: fullName, username, bio });
      await loadMe();
    } finally {
      setSaving(false);
    }
  };

  const uploadCover = async (file: File) => {
    const form = new FormData();
    form.append("photo", file);
    await api.put("/api/user/cover", form, { headers: { "Content-Type": "multipart/form-data" } });
  };

  const uploadAvatar = async (file: File) => {
    const form = new FormData();
    form.append("photo", file);
    await api.put("/api/user/avatar", form, { headers: { "Content-Type": "multipart/form-data" } });
  };

  const onPickCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverPreview(URL.createObjectURL(f));
    await uploadCover(f);
    await loadMe();
  };

  const onPickAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setAvatarPreview(URL.createObjectURL(f));
    await uploadAvatar(f);
    await loadMe();
  };

  return (
    <div className="max-w-3xl mx-auto text-white">
      {/* Header dengan Back */}
      <div className="sticky top-0 bg-black/80 backdrop-blur border-b border-zinc-800 p-4 flex items-center gap-4 z-10">
        <button onClick={() => navigate("/")} className="text-green-500 hover:text-green-400">
          <FontAwesomeIcon icon={faArrowLeft} size="lg" />
        </button>
        <h2 className="text-xl font-bold">Profile</h2>
      </div>

      {/* Card */}
      <div className="rounded-2xl overflow-hidden bg-zinc-900 shadow-lg mt-4">
        {/* Cover */}
        <div className="relative">
          {coverPreview ? (
            <img src={coverPreview} className="h-40 w-full object-cover" alt="cover" />
          ) : me?.cover_image ? (
            <img src={me.cover_image} className="h-40 w-full object-cover" alt="cover" />
          ) : (
            <div className="h-40 w-full bg-gradient-to-r from-green-400/30 to-green-500/20" />
          )}

          <button
            onClick={() => coverInput.current?.click()}
            className="absolute right-4 top-4 text-xs px-3 py-1 rounded-full bg-zinc-900/80 hover:bg-zinc-900"
          >
            Change Cover
          </button>
          <input
            ref={coverInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onPickCover}
          />
        </div>

        {/* Avatar + Save */}
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="-mt-16">
              <div onClick={() => avatarInput.current?.click()} className="cursor-pointer">
                <UserAvatar
                  size={88}
                  name={me?.full_name || "Me"}
                  src={avatarPreview || me?.photo_profile || undefined}
                />
              </div>
              <input
                ref={avatarInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickAvatar}
              />
              <div className="text-xs text-zinc-400 mt-1">Click avatar to change</div>
            </div>

            <button
              onClick={saveProfile}
              disabled={saving}
              className="ml-auto text-sm px-4 py-2 rounded-full bg-green-500 text-black hover:bg-green-600 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>

          {/* Form */}
          <div className="mt-6 grid gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Full name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-zinc-800 rounded-lg px-3 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-zinc-800 rounded-lg px-3 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-zinc-800 rounded-lg px-3 py-2 focus:outline-none min-h-[80px]"
              />
            </div>
          </div>

          <div className="mt-6 text-sm text-zinc-400">
            Changes to cover and avatar are saved immediately after you select a file.
          </div>
        </div>
      </div>
    </div>
  );
}