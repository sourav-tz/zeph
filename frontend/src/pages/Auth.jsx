import { useState, useRef,useEffect } from "react";
import { Mail, Eye, EyeOff, User } from "lucide-react";

export function Auth({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // login | signup | changePassword
  const [step, setStep] = useState("send"); // send | otp | newPassword

  const [resendTimer, setResendTimer] = useState(30); // resend otp
const [canResend, setCanResend] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;
  const otpRefs = useRef([]);

  useEffect(() => {
  if (error || successMsg) {
    const timer = setTimeout(() => {
      setError("");
      setSuccessMsg("");
    }, 3000); // ⏱️ 2 seconds

    return () => clearTimeout(timer);
  }
}, [error, successMsg]);

useEffect(() => {
  if (step === "otp" && !canResend) {
    const timer = setInterval(() => {
      setResendTimer((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setCanResend(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }
}, [step, canResend]);

  /* ================= SIGNUP (Direct - No OTP) ================= */
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");

    if (!fullName.trim()) {
      setError("Full name is required");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Account created! Please login.");
      setMode("login");
      setFullName("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOGIN - SEND OTP ================= */
const handleLoginSendOtp = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  setSuccessMsg("");

  try {
    const res = await fetch(`${API_URL}/api/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    setStep("otp");
    setSuccessMsg("OTP sent to your email");

    // 🔥 ADD THESE
    setResendTimer(30);
    setCanResend(false);
    setOtp(Array(6).fill(""));

    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  /* ================= LOGIN - VERIFY OTP ================= */
  const handleLoginVerifyOtp = async (e) => {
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

  /* ================= CHANGE PASSWORD - SEND OTP ================= */
const handleChangePasswordSendOtp = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  setSuccessMsg("");

  try {
    const res = await fetch(`${API_URL}/api/auth/forgot-password-send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    setStep("otp");
    setSuccessMsg("OTP sent to your email");

    // 🔥 ADD THESE
    setResendTimer(30);
    setCanResend(false);
    setOtp(Array(6).fill(""));

    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  /* ================= CHANGE PASSWORD - VERIFY OTP ================= */
  const handleChangePasswordVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/forgot-password-verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: otp.join(""),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setStep("newPassword");
      setSuccessMsg("OTP verified! Set your new password.");
      setOtp(Array(6).fill(""));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CHANGE PASSWORD - SET NEW PASSWORD ================= */
  const handleSetNewPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Password changed successfully! Please login.");
      setMode("login");
      setStep("send");
      setEmail("");
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };



  const handleResendOtpLogin = async () => {
  setLoading(true);
  setError("");
  setSuccessMsg("");

  try {
    const res = await fetch(`${API_URL}/api/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    setSuccessMsg("OTP resent successfully");
    setOtp(Array(6).fill(""));
    otpRefs.current[0]?.focus();

    setResendTimer(30);
    setCanResend(false);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

const handleResendOtpChangePassword = async () => {
  setLoading(true);
  setError("");
  setSuccessMsg("");

  try {
    const res = await fetch(
      `${API_URL}/api/auth/forgot-password-send-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }
    );

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    setSuccessMsg("OTP resent successfully");
    setOtp(Array(6).fill(""));
    otpRefs.current[0]?.focus();

    setResendTimer(30);
    setCanResend(false);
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

  /* ================= SWITCH MODE ================= */
  const switchMode = (newMode) => {
    setMode(newMode);
    setStep("send");
    setError("");
    setSuccessMsg("");
    setOtp(Array(6).fill(""));
    setFullName("");
    setPassword("");
    setConfirmPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">
        
        {/* ================= TITLE ================= */}
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          {mode === "signup" ? (
            "Create Account"
          ) : mode === "changePassword" ? (
            "Change Password"
          ) : (
            <>
              Welcome to <span className="text-green-600">Zeph</span>
            </>
          )}
        </h1>

        {/* ================= SIGNUP ================= */}
        {mode === "signup" && (
          <form onSubmit={handleSignup} className="space-y-5">
            <Input
              icon={<User />}
              value={fullName}
              setValue={setFullName}
              placeholder="Full Name"
            />
            <Input
              icon={<Mail />}
              value={email}
              setValue={setEmail}
              placeholder="Email address"
              type="email"
            />
            <PasswordInput
              value={password}
              setValue={setPassword}
              placeholder="Password"
            />
            <PasswordInput
              value={confirmPassword}
              setValue={setConfirmPassword}
              placeholder="Confirm Password"
            />

            {error && <ErrorBox text={error} />}
            {successMsg && <SuccessBox text={successMsg} />}

            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}

        {/* ================= LOGIN - SEND OTP ================= */}
        {mode === "login" && step === "send" && (
          <form onSubmit={handleLoginSendOtp} className="space-y-5">
            <Input
              icon={<Mail />}
              value={email}
              setValue={setEmail}
              placeholder="Email address"
              type="email"
            />
            <PasswordInput
              value={password}
              setValue={setPassword}
              placeholder="Password"
            />

            {error && <ErrorBox text={error} />}
            {successMsg && <SuccessBox text={successMsg} />}

            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

            {/* Change Password Link */}
            <button
              type="button"
              onClick={() => switchMode("changePassword")}
              className="w-full text-center text-green-600 font-semibold underline text-sm"
            >
              Change Password?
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

        {/* ================= LOGIN - VERIFY OTP ================= */}
{mode === "login" && step === "otp" && (
  <form onSubmit={handleLoginVerifyOtp} className="space-y-6">
    <p className="text-center text-gray-600 text-sm">
      Enter the <b>6-digit</b> OTP sent to <b>{email}</b>
    </p>

    {/* OTP INPUTS */}
    <div className="flex justify-center gap-3">
      {otp.map((d, i) => (
        <input
          key={i}
          ref={(el) => (otpRefs.current[i] = el)}
          maxLength={1}
          inputMode="numeric"
          pattern="[0-9]*"
          value={d}
          onChange={(e) => handleOtpChange(e.target.value, i)}
          onKeyDown={(e) => handleBackspace(e, i)}
          className="
            w-12 h-14
            text-center text-xl font-bold
            rounded-2xl
            border-2 border-gray-300
            focus:border-green-500
            focus:ring-2 focus:ring-green-200
            outline-none transition
          "
        />
      ))}
    </div>

    {/* ERROR / SUCCESS */}
    {error && <ErrorBox text={error} />}
    {successMsg && <SuccessBox text={successMsg} />}

    {/* VERIFY BUTTON */}
    <button type="submit" disabled={loading} className={primaryBtn}>
      {loading ? "Verifying..." : "Verify & Login"}
    </button>

    {/* 🔁 RESEND OTP */}
    <div className="text-center text-sm">
      {canResend ? (
        <button
          type="button"
          onClick={handleResendOtpLogin}
          className="text-green-600 font-semibold underline"
        >
          Resend OTP
        </button>
      ) : (
        <span className="text-gray-400">
          Resend OTP in {resendTimer}s
        </span>
      )}
    </div>
  </form>
)}

        {/* ================= CHANGE PASSWORD - SEND OTP ================= */}
        {mode === "changePassword" && step === "send" && (
          <form onSubmit={handleChangePasswordSendOtp} className="space-y-5">
            <Input
              icon={<Mail />}
              value={email}
              setValue={setEmail}
              placeholder="Email address"
              type="email"
            />

            {error && <ErrorBox text={error} />}
            {successMsg && <SuccessBox text={successMsg} />}

            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

{/* ================= CHANGE PASSWORD - VERIFY OTP ================= */}
{mode === "changePassword" && step === "otp" && (
  <form
    onSubmit={handleChangePasswordVerifyOtp}
    className="space-y-5 sm:space-y-6"
  >
    {/* INFO TEXT */}
    <p className="text-center text-gray-600 text-xs sm:text-sm leading-relaxed">
      Enter the <b>6-digit</b> OTP sent to <br />
      <b className="break-all">{email}</b>
    </p>

    {/* OTP INPUTS */}
    <div className="flex justify-center gap-2 sm:gap-3">
      {otp.map((d, i) => (
        <input
          key={i}
          ref={(el) => (otpRefs.current[i] = el)}
          maxLength={1}
          inputMode="numeric"
          pattern="[0-9]*"
          value={d}
          onChange={(e) => handleOtpChange(e.target.value, i)}
          onKeyDown={(e) => handleBackspace(e, i)}
          className="
            w-10 h-12 sm:w-12 sm:h-14
            text-center
            text-lg sm:text-xl font-bold
            rounded-xl sm:rounded-2xl
            border-2 border-gray-300
            focus:border-green-500
            focus:ring-2 focus:ring-green-200
            outline-none
            transition
          "
        />
      ))}
    </div>

    {/* ERROR / SUCCESS */}
    {error && <ErrorBox text={error} />}
    {successMsg && <SuccessBox text={successMsg} />}

    {/* VERIFY BUTTON */}
    <button
      type="submit"
      disabled={loading}
      className={`${primaryBtn} mt-2`}
    >
      {loading ? "Verifying..." : "Verify OTP"}
    </button>

    {/* 🔁 RESEND OTP */}
    <div className="text-center text-sm">
      {canResend ? (
        <button
          type="button"
          onClick={handleResendOtpChangePassword}
          className="text-green-600 font-semibold underline"
        >
          Resend OTP
        </button>
      ) : (
        <span className="text-gray-400">
          Resend OTP in {resendTimer}s
        </span>
      )}
    </div>
  </form>
)}

        {/* ================= CHANGE PASSWORD - SET NEW PASSWORD ================= */}
        {mode === "changePassword" && step === "newPassword" && (
          <form onSubmit={handleSetNewPassword} className="space-y-5">
            <PasswordInput
              value={newPassword}
              setValue={setNewPassword}
              placeholder="New Password"
            />
            <PasswordInput
              value={confirmNewPassword}
              setValue={setConfirmNewPassword}
              placeholder="Confirm New Password"
            />

            {error && <ErrorBox text={error} />}
            {successMsg && <SuccessBox text={successMsg} />}

            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading ? "Changing Password..." : "Change Password"}
            </button>
          </form>
        )}

        {/* ================= FOOTER LINKS ================= */}
        <p className="text-center text-gray-600 mt-6 text-sm">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                className="text-green-600 font-semibold underline"
                onClick={() => switchMode("login")}
              >
                Login
              </button>
            </>
          ) : mode === "changePassword" ? (
            <>
              Remember your password?{" "}
              <button
                type="button"
                className="text-green-600 font-semibold underline"
                onClick={() => switchMode("login")}
              >
                Login
              </button>
            </>
          ) : (
            <>
              New here?{" "}
              <button
                type="button"
                className="text-green-600 font-semibold underline"
                onClick={() => switchMode("signup")}
              >
                Sign Up
              </button>
            </>
          )}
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

const PasswordInput = ({ value, setValue, placeholder = "Password" }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="flex items-center gap-3 border-2 border-gray-300 p-4 rounded-2xl bg-gray-50 focus-within:border-green-500 transition">
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="text-gray-500"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>

      <input
        className="flex-1 bg-transparent outline-none text-sm"
        type={show ? "text" : "password"}
        placeholder={placeholder}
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

const SuccessBox = ({ text }) => (
  <p className="bg-green-100 text-green-700 border border-green-300 p-3 rounded-lg text-sm text-center">
    {text}
  </p>
);

const primaryBtn =
  "w-full py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-semibold text-base shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed";