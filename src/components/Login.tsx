import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../redux/slices/hooks";
import { login } from "../redux/slices/authSlice";

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await dispatch(login(formData) as any).unwrap();
      navigate("/");
    } catch (err: any) {
      setError(err?.toString?.() || "Login gagal. Periksa kredensial kamu.");
    } finally {
      setSubmitting(false);
    }
  };

  const isDisabled = !formData.email || !formData.password || submitting;

  return (
    <div className="min-h-screen bg-black text-white grid place-items-center">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-green-500 mb-6">circle</h1>
        <div className="bg-transparent">
          <h2 className="text-2xl font-bold mb-3">Login to Circle</h2>

          {error && (
            <div className="mb-4 text-sm text-red-400 bg-red-400/10 border border-red-500/30 rounded-md p-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              name="email"
              placeholder="Email/Username *"
              className="w-full p-3 rounded-md bg-zinc-800 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-green-500"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="username"
            />
            <input
              type="password"
              name="password"
              placeholder="Password *"
              className="w-full p-3 rounded-md bg-zinc-800 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-green-500"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
            <div className="text-right">
              <a href="#" className="text-sm text-green-500 hover:underline">
                Forgot password?
              </a>
            </div>
            <button
              type="submit"
              disabled={isDisabled}
              className={`w-full py-3 rounded-full font-bold ${
                isDisabled
                  ? "bg-zinc-700 text-zinc-400 cursor-not-allowed"
                  : "bg-green-500 text-black hover:bg-green-600"
              }`}
            >
              {submitting ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="mt-4 text-center text-sm">
            Don&apos;t have an account yet?{" "}
            <Link to="/register" className="text-green-500 hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;