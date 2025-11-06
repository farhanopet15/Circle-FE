import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./app/pages/HomePage";
import ProfilePage from "./app/pages/ProfilePage";
import ThreadDetail from "./components/ThreadDetail";
import Login from "./components/Login";
import Register from "./components/Register";
import FollowsPage from "./app/pages/FollowsPage";
import SearchPage from "./app/pages/SearchPage"; // ⬅️ baru

import "./index.css";

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/thread/:id"
        element={
          <ProtectedRoute>
            <ThreadDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/follows"
        element={
          <ProtectedRoute>
            <FollowsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search"
        element={
          <ProtectedRoute>
            <SearchPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<div className="p-8 text-white">Not Found</div>} />
    </Routes>
  );
}