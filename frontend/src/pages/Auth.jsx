import { useState, useRef } from "react";
import { Mail, Eye, EyeOff } from "lucide-react";

export function Auth({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [step, setStep] = useState("send"); // send | otp

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;
  const otpRefs = useRef([]);

  /* ================= SEND OTP ================= */
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setStep("otp");
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= VERIFY OTP ================= */
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/verify-otp-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          otp: otp.join(""),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem("token", data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= SIGN UP ================= */
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMode("login");
      setStep("send");
      setError("Account created successfully. Please login.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= OTP INPUT ================= */
  const handleOtpChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;

    const next = [...otp];
    next[idx] = val;
    setOtp(next);

    if (val && idx < 5) otpRefs.current[idx + 1].focus();
  };

  const handleBackspace = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1].focus();
    }
  };

  /* ================= GOOGLE LOGIN ================= */
  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/api/auth/google`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">

        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          {mode === "signup"
            ? "Create Account"
            : <>Welcome to <span className="text-green-600">Zeph</span></>}
        </h1>

        {/* ================= SIGN UP ================= */}
        {mode === "signup" && (
          <form onSubmit={handleSignup} className="space-y-5">
            <Input icon={<Mail />} value={email} setValue={setEmail} placeholder="Email address" />
            <PasswordInput value={password} setValue={setPassword} />

            {error && <ErrorBox text={error} />}

            <button className={primaryBtn}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}

        {/* ================= SEND OTP ================= */}
        {mode === "login" && step === "send" && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <Input icon={<Mail />} value={email} setValue={setEmail} placeholder="Email address" />
            <PasswordInput value={password} setValue={setPassword} />

            {error && <ErrorBox text={error} />}

            <button className={primaryBtn}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

            <div className="flex items-center gap-3 my-2">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">OR</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full py-3 rounded-2xl border-2 border-gray-300 text-gray-700 font-semibold flex items-center justify-center gap-3 hover:bg-gray-50 transition"
            >
              <img
                src="https://developers.google.com/identity/images/g-logo.png"
                alt="Google"
                className="w-5 h-5"
              />
              Continue with Google
            </button>
          </form>
        )}

        {/* ================= VERIFY OTP ================= */}
        {mode === "login" && step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <p className="text-center text-gray-600 text-sm">
              Enter the <b>6-digit</b> OTP sent to <b>{email}</b>
            </p>

            <div className="flex justify-center gap-3">
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (otpRefs.current[i] = el)}
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleOtpChange(e.target.value, i)}
                  onKeyDown={(e) => handleBackspace(e, i)}
                  className="w-12 h-14 text-center text-xl font-bold rounded-2xl border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                />
              ))}
            </div>

            {error && <ErrorBox text={error} />}

            <button className={primaryBtn}>
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
          </form>
        )}

        <p className="text-center text-gray-600 mt-6 text-sm">
          {mode === "signup" ? "Already have an account?" : "New here?"}
          <button
            className="ml-1 text-green-600 font-semibold underline"
            onClick={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setStep("send");
              setError("");
            }}
          >
            {mode === "signup" ? "Send OTP Login" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}

/* ================= UI COMPONENTS ================= */

const Input = ({ icon, value, setValue, placeholder, type = "text" }) => (
  <div className="flex items-center gap-3 border-2 border-gray-300 p-4 rounded-2xl bg-gray-50 focus-within:border-green-500 transition">
    <span className="text-gray-400">{icon}</span>
    <input
      className="flex-1 bg-transparent outline-none text-sm"
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      required
    />
  </div>
);

/* 🔐 PASSWORD INPUT — EYE ON LEFT, NO LOCK */
const PasswordInput = ({ value, setValue }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="flex items-center gap-3 border-2 border-gray-300 p-4 rounded-2xl bg-gray-50 focus-within:border-green-500 transition">
      
      {/* 👁️ EYE ICON (LEFT SIDE) */}
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="text-gray-500"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>

      {/* PASSWORD INPUT */}
      <input
        className="flex-1 bg-transparent outline-none text-sm"
        type={show ? "text" : "password"}
        placeholder="Password"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        required
      />
    </div>
  );
};

const ErrorBox = ({ text }) => (
  <p className="bg-red-100 text-red-700 border border-red-300 p-3 rounded-lg text-sm text-center">
    {text}
  </p>
);

const primaryBtn =
  "w-full py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-semibold text-base shadow-lg transition";