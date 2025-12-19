import { useState } from "react";
import { Mail, Lock, LogIn } from "lucide-react";

export function Auth({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const API_URL = import.meta.env.VITE_API_URL; // <-- Here we use env variable

      let url = isSignUp
        ? `${API_URL}/api/auth/signup`
        : `${API_URL}/api/auth/login`;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Authentication failed");

      onAuthSuccess(data.user); // Pass user data to parent component
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md animate-[slideInUp_0.6s_ease-out]">

        <h1 className="text-3xl font-bold text-gray-800 text-center mb-8">
          {isSignUp ? "Create Account" : "Welcome to Zeph"}
        </h1>

        <form onSubmit={handleEmailAuth} className="space-y-5">
          <div className="flex items-center gap-3 border-2 border-gray-300 p-3 rounded-xl bg-gray-50">
            <Mail className="text-gray-400" />
            <input
              className="flex-1 bg-transparent outline-none text-sm"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center gap-3 border-2 border-gray-300 p-3 rounded-xl bg-gray-50">
            <Lock className="text-gray-400" />
            <input
              className="flex-1 bg-transparent outline-none text-sm"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="bg-red-100 text-red-700 border border-red-300 p-3 rounded-lg text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold shadow-lg flex items-center justify-center gap-2"
          >
            {loading ? "Loading..." : isSignUp ? "Create Account" : (<><LogIn size={18}/> Sign In</>)}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6 text-sm">
          {isSignUp ? "Already have an account?" : "New here?"}
          <button
            className="ml-1 text-green-600 font-semibold underline"
            onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}