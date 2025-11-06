import React from "react";
import ThreadCard from "./ThreadCard";

const ThreadList = ({ threads }: { threads: any[] }) => {
  if (!threads || threads.length === 0) {
    return <p className="text-center p-4 text-zinc-500">Tidak ada thread yang tersedia.</p>;
  }

  return (
    <div className="divide-y divide-zinc-800">
      {threads.map((thread) => (
        <ThreadCard key={thread.id} thread={thread} />
      ))}
    </div>
  );
};

export default ThreadList;