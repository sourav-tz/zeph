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
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-600 text-lg">
        Signing you in with Google...
      </p>
    </div>
  );
}