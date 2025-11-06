import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../redux/slices/hooks";
import { register } from "../redux/slices/authSlice";

const Register = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = await dispatch(register(formData) as any);
    if (register.fulfilled.match(result)) navigate("/");
  };

  return (
    <div className="min-h-screen bg-black text-white grid place-items-center">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-green-500 mb-6">circle</h1>
        <h2 className="text-2xl font-bold mb-6">Create account</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            name="full_name"
            placeholder="Full Name *"
            className="w-full p-3 rounded-md bg-zinc-800 border border-zinc-700"
            value={formData.full_name}
            onChange={handleChange}
          />
          <input
            type="text"
            name="username"
            placeholder="Username *"
            className="w-full p-3 rounded-md bg-zinc-800 border border-zinc-700"
            value={formData.username}
            onChange={handleChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Email *"
            className="w-full p-3 rounded-md bg-zinc-800 border border-zinc-700"
            value={formData.email}
            onChange={handleChange}
          />
          <input
            type="password"
            name="password"
            placeholder="Password *"
            className="w-full p-3 rounded-md bg-zinc-800 border border-zinc-700"
            value={formData.password}
            onChange={handleChange}
          />

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-green-500 text-black font-bold hover:bg-green-600"
          >
            Create account
          </button>
        </form>

        <p className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-green-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
