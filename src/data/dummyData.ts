import { Thread } from "../types";

export const dummyThreads: Thread[] = [
  {
    id: "1",
    content: "Halo 👋 ini thread",
    number_of_replies: 3,
    created_at: new Date().toISOString(),
    user: {
      id: "u1",
      username: "mona",
      full_name: "Mona Lisa",
    },
  },
  {
    id: "2",
    content: "Hallo Eveyone!!! 🍀",
    number_of_replies: 1,
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    user: {
      id: "u2",
      username: "indra",
      full_name: "Indra Kusuma",
    },
  },
];
