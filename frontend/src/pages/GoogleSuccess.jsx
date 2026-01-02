import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function GoogleSuccess({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const token = params.get("token");

    if (!token) {
      navigate("/login");
      return;
    }

    // 🔐 Save token
    localStorage.setItem("token", token);

    // (Optional) decode basic info if needed later
    // const payload = JSON.parse(atob(token.split(".")[1]));

    // ✅ Login success → redirect
    navigate("/products"); // or "/" or "/dashboard"
  }, [navigate, params]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-white">
  <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
</div>
  );
}