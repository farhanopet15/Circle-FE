import React, { useState } from "react";

type Props = { name?: string | null; src?: string | null; size?: number; className?: string; };

function initials(name?: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map(p => p[0]?.toUpperCase() ?? "").join("") || "U";
}

export default function UserAvatar({ name, src, size = 40, className }: Props) {
  const [broken, setBroken] = useState(false);

  const base: React.CSSProperties = {
    width: size, height: size, borderRadius: "9999px", border: "1px solid #27272a",
  };

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={name || "User"}
        style={{ ...base, objectFit: "cover" }}
        className={className}
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <div
      style={{
        ...base,
        lineHeight: `${size}px`,
        textAlign: "center",
        background: "linear-gradient(135deg,#22c55e33,#22c55e55)",
        color: "#22c55e",
        fontWeight: 800,
        fontSize: Math.max(12, Math.floor(size * 0.42)),
        userSelect: "none",
      }}
      className={className}
      aria-label={name || "User"}
    >
      {initials(name)}
    </div>
  );
}