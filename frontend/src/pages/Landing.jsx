import {
  ShoppingBasket,
  Leaf,
  TruckIcon,
  Star,
  Send,
  MapPin,
  Phone,
  Mail,
  Clock,
  Award,
  Apple,
  MessageCircle,
  Bot,
  X,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

function Landing() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [hoveredCardIdx, setHoveredCardIdx] = useState(null);
  const [predicting, setPredicting] = useState(false);
  // ⭐ TESTIMONIAL STATES (NEW)
  const [testimonials, setTestimonials] = useState([]);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);

  // seasonal price prediction (dummy)
  const [seasonalItem, setSeasonalItem] = useState("");
  const [seasonalMonth, setSeasonalMonth] = useState("");
  const [seasonalMessage, setSeasonalMessage] = useState(
    "- - -"
  );

  const currentYear = new Date().getFullYear();

  const [predictionYear, setPredictionYear] = useState(currentYear + 1);

  const monthMap = {
    January: 1,
    February: 2,
    March: 3,
    April: 4,
    May: 5,
    June: 6,
    July: 7,
    August: 8,
    September: 9,
    October: 10,
    November: 11,
    December: 12,
  };


  // chat bot drawer
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Hi! I'm Zeph. How can I help You? 😊",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const messagesEndRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, chatLoading]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    fetch(`${API_URL}/api/reviews/featured`)
      .then(res => res.json())
      .then(data => {
        setTestimonials(Array.isArray(data) ? data : []);
        setLoadingTestimonials(false);
      })
      .catch(() => setLoadingTestimonials(false));
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  const handleSeasonalSubmit = async (e) => {
    e.preventDefault();

    if (!seasonalItem || !seasonalMonth || !predictionYear) {
      setSeasonalMessage("Please select product, month and year.");
      return;
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    const selectedMonthNumber = monthMap[seasonalMonth];
    const selectedYearNumber = Number(predictionYear);

    if (
      selectedYearNumber === currentYear &&
      selectedMonthNumber < currentMonth
    ) {
      setSeasonalMessage("Please select current or future month.");
      return;
    }

    try {
      setPredicting(true);          // 🔥 start loader
      setSeasonalMessage("");

      const res = await fetch(`${API_URL}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: seasonalItem,
          month: selectedMonthNumber,
          year: selectedYearNumber,
        }),
      });

      if (!res.ok) throw new Error("Prediction API failed");

      const data = await res.json();
      setSeasonalMessage(`₹${data.price}`);
    } catch (err) {
      console.error(err);
      setSeasonalMessage("Prediction failed. Try again.");
    } finally {
      setPredicting(false);         // 🔥 stop loader
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || chatLoading) return;

    // user message dekhai
    setMessages((prev) => [...prev, { from: "user", text }]);
    setChatInput("");
    setChatLoading(true);

    try {
      // backend e dummy/chat API thakle ekhane hit korbe
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: data.reply || "Sorry, something went wrong.",
        },
      ]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "Server error, please try again later." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const navOpacity = Math.min(scrollY / 300, 1);
  const navBg = `rgba(21, 128, 61, ${0.1 + navOpacity * 0.9})`;

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* ANIMATIONS */}
      <style>{`
  @keyframes float {0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)}}
  @keyframes rotate3d {0%{transform:rotateX(0) rotateY(0)}100%{transform:rotateX(360deg) rotateY(360deg)}}
  @keyframes slideInUp {from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
  @keyframes glow {0%,100%{box-shadow:0 0 20px rgba(34,197,94,.3)}50%{box-shadow:0 0 40px rgba(34,197,94,.6)}}
  @keyframes pulse-scale {0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
  @keyframes shimmer {0%{background-position:-1000px 0}100%{background-position:1000px 0}}
  @keyframes float-rotate {0%{transform:translateY(0) rotateZ(0)}50%{transform:translateY(-15px) rotateZ(5deg)}100%{transform:translateY(0) rotateZ(0)}}

  .float {animation: float 3s ease-in-out infinite;}
  .rotate3d {animation: rotate3d 20s linear infinite;}
  .slide-in {animation: slideInUp 0.6s ease-out forwards;}
  .glow-effect {animation: glow 2s ease-in-out infinite;}
  .pulse-scale {animation: pulse-scale 2s ease-in-out infinite;}
  .float-rotate {animation: float-rotate 4s ease-in-out infinite;}

  .card-3d {
    perspective: 1000px;
    transition: all .4s cubic-bezier(.34,1.56,.64,1);
    transform-style: preserve-3d;
  }
  .card-3d:hover {
    transform: rotateY(8deg) rotateX(-8deg) translateZ(30px) scale(1.02);
    box-shadow: 0 30px 60px rgba(34,197,94,.4);
  }

  .interactive-card {position:relative;overflow:hidden;}
  .interactive-card::before {
    content:'';
    position:absolute;
    top:0;
    left:-100%;
    width:100%;
    height:100%;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.3),transparent);
    transition:left .5s;
  }
  .interactive-card:hover::before {left:100%;}

  .typing-indicator {
  display: flex;
  gap: 6px;
  align-items: center;
}

.typing-indicator span {
  width: 6px;
  height: 6px;
  background-color: #22c55e; /* green-500 */
  border-radius: 50%;
  animation: typingBounce 1.4s infinite ease-in-out both;
}

.typing-indicator span:nth-child(1) {
  animation-delay: -0.32s;
}
.typing-indicator span:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes typingBounce {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.3;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

  .zeph-green-outline {
    color: white;
    -webkit-text-stroke: 1.5px #22c55e;
    text-stroke: 1.5px #22c55e;
    text-shadow: 0 0 2px rgba(34,197,94,0.35);
  }
`}</style>

      {/* CHATBOT OVERLAY */}
      {showChat && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={() => setShowChat(false)}
        />
      )}

      {/* CHATBOT PANEL – half height, rounded */}
      <div
        className={`fixed right-4 bottom-4 w-full max-w-md z-50 transform transition-all duration-300 ${showChat
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4 pointer-events-none"
          }`}
      >
        <div className="h-[60vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* header */}
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-green-600" />
              <h2 className="text-lg font-semibold">Zeph Assistant</h2>
            </div>
            <button
              onClick={() => setShowChat(false)}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[80%] rounded-2xl px-3 py-2 ${m.from === "bot"
                  ? "self-start bg-green-50 border border-green-100"
                  : "self-end bg-gray-100 border border-gray-200"
                  }`}
              >
                <p className="font-semibold mb-1 text-[11px] text-gray-500">
                  {m.from === "bot" ? "Zeph" : "You"}
                </p>
                <p className="text-gray-800">{m.text}</p>
              </div>
            ))}

            {chatLoading && (
  <div className="self-start max-w-[60%] rounded-2xl bg-green-50 border border-green-100 px-4 py-3">
    <div className="typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
)}
          <div ref={messagesEndRef} />
          </div>

          {/* input */}
          <form
            onSubmit={handleChatSubmit}
            className="border-t px-3 py-2 bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask Zeph about products..."
                className="flex-1 px-3 py-2 rounded-full border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
              />
              <button
  type="submit"
  disabled={chatLoading}
  className="w-10 h-10 rounded-full bg-green-600 text-white
             flex items-center justify-center
             disabled:bg-gray-300 hover:bg-green-700 transition"
>
  <Send className="w-5 h-5 rotate-45" />
</button>
            </div>
          </form>
        </div>
      </div>

      {/* FLOATING CHAT BUTTON */}
      {!showChat && (
        <button
          type="button"
          onClick={() => setShowChat(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-green-600 text-white flex items-center justify-center shadow-xl hover:bg-green-700 hover:scale-105 transition-all"
        >
          <MessageCircle className="w-7 h-7" />
        </button>
      )}

      {/* HEADER */}
      {/* HEADER - replace your current header with this */}
      <header
        className="fixed top-0 w-full z-30 h-20 transition-all duration-300 py-4 px-3 backdrop-blur-md"
        style={{ backgroundColor: navBg }}
      >
        <div className="relative h-full">
          {/* LOGO - absolute left edge */}
          <div
            className="absolute left-4 top-1/2 transform -translate-y-1/2 flex gap-3 items-center cursor-pointer"
            onClick={() => navigate("/")}
            style={{ zIndex: 40 }}
          >
            <img src="/logo.png" className="w-10 h-10 float-rotate" />
            <h1 className="text-4xl font-bold zeph-green-outline">
              Zeph
            </h1>
          </div>

          {/* optional centered content (keeps header height consistent) */}
          <div className="mx-auto h-full flex items-center justify-center pointer-events-none">
            {/* leave empty or put center items, but pointer-events-none prevents blocking clicks */}
          </div>

          {/* SIGN IN - absolute right edge */}
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2" style={{ zIndex: 40 }}>
            <button
              onClick={() => navigate("/signin")}
              className="bg-green-700 text-white px-6 py-2 rounded-lg text-lg font-semibold
                   transition shadow-2xl transform hover:scale-105 glow-effect slide-in"
            >
              Sign in
            </button>
          </div>
        </div>
        
      </header>

      {/* HERO */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-green-50 via-white to-green-50 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-green-400 blur-3xl rounded-full rotate3d"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-emerald-400 blur-3xl rounded-full rotate3d"></div>
        </div>

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <img src="/logo.png" className="w-24 h-24 mx-auto mb-6 pulse-scale" />
          <h2 className="text-6xl md:text-7xl font-bold text-gray-500 mb-6 slide-in">
            Welcome to Zeph
          </h2>
          <p className="text-xl text-gray-700 slide-in">
            Delivered straight from our fields to your table
          </p>
          <p className="text-lg text-gray-600 mb-12 slide-in">
            Supporting local farming. Supporting your health.
          </p>

          <button
  onClick={() => navigate("/products")}
  className="
    bg-green-700 text-white
    px-10 py-4 rounded-lg
    text-lg font-semibold
    shadow-2xl

    transform
    transition-all duration-300 ease-out
    hover:bg-green-800
    hover:scale-108
    active:scale-105
  "
>
  Start Shopping
</button>
        </div>
        
      </section>

      {/* PRODUCTS + SEASONAL PREDICTION */}
      <section id="products" className="py-24 px-6 relative">
        <div className="max-w-6xl mx-auto">
          {/* seasonal prediction card */}
          {/* 🌾 SEASONAL PRICE PREDICTION */}
          <div className="mb-12 max-w-2xl mx-auto">
            <div
              className="bg-green-50/60
               border border-green-200
               rounded-2xl
               p-4 md:p-5"
            >
              {/* header */}
              <div className="mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  Price Prediction
                </h3>
                <p className="text-[11px] text-gray-600">
                  Based On Historical Seasonal Trends
                </p>
              </div>

              {/* form */}
              <form
                onSubmit={handleSeasonalSubmit}
                className="grid grid-cols-1 md:grid-cols-4 gap-3"
              >
                {/* PRODUCT */}
                <div>
                  <label className="text-[11px] font-medium text-gray-600 block mb-1">
                    Product
                  </label>

                  <select
                    value={seasonalItem}
                    onChange={(e) => setSeasonalItem(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg
               border border-gray-300 bg-white
               text-sm focus:ring-1 focus:ring-green-500"
                  >
                    <option value="">Select</option>

                    {[
                      "Wheat",
                      "Rice",
                      "Jowar",
                      "Gram",
                      "Arhar",
                      "Rajma",
                      "Potato",
                      "Onion",
                      "Tomato",
                      "Milk",
                      "Moong",
                      "Peas",
                      "Soyabean",
                      "Cabbage",
                      "Black Pepper",
                      "Turmeric",
                      "Carrot",
                      "Beans",
                      "Cucumber",
                      "Banana",
                      "Mustard oil",
                      "Sugar",
                      "Maida",
                      "Butter",
                    ].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* MONTH */}
                <div>
                  <label className="text-[11px] font-medium text-gray-600 block mb-1">
                    Month
                  </label>
                  <select
                    value={seasonalMonth}
                    onChange={(e) => setSeasonalMonth(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg
                     border border-gray-300 bg-white
                     text-sm focus:ring-1 focus:ring-green-500"
                  >
                    <option value="">Select</option>
                    {[
                      "January", "February", "March", "April", "May", "June",
                      "July", "August", "September", "October", "November", "December"
                    ]
                      .filter((_, idx) => {
                        const now = new Date();
                        const selectedYear =
                          predictionYear;
                        // block past months for current year
                        return selectedYear > now.getFullYear()
                          || idx >= now.getMonth();
                      })
                      .map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                  </select>
                </div>

                {/* YEAR */}
                <div>
                  <label className="text-[11px] font-medium text-gray-600 block mb-1">
                    Year
                  </label>
                  <select
                    value={predictionYear}
                    onChange={(e) => setPredictionYear(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg
                     border border-gray-300 bg-white
                     text-sm focus:ring-1 focus:ring-green-500"
                  >
                    <option value={new Date().getFullYear()}>
                      {new Date().getFullYear()}
                    </option>
                    <option value={new Date().getFullYear() + 1}>
                      {new Date().getFullYear() + 1}
                    </option>
                  </select>
                </div>

                {/* BUTTON */}
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full px-4 py-2 rounded-lg
                     bg-green-600 text-white
                     text-sm font-medium
                     hover:bg-green-700 transition"
                  >
                    Predict
                  </button>
                </div>
              </form>

              {/* RESULT */}
              {/* RESULT */}
              <div className="mt-3 flex justify-center">
                <div
                  className="
      bg-white
      border border-green-300
      rounded-lg
      px-5 py-3
      min-w-[180px]
      flex items-center justify-center
      gap-3
    "
                >
                  {predicting ? (
                    <div
                      className="
          w-6 h-6
          border-4 border-green-500/30
          border-t-green-600
          rounded-full
          animate-spin
        "
                    />
                  ) : (
                    <>
                      <p className="text-[10px] uppercase tracking-wide text-gray-500">
                        Predicted Price :
                      </p>
                      <p className="text-lg font-semibold text-green-700">
                        {seasonalMessage || "- - -"}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
          <h3 className="text-4xl font-bold text-center mb-20 slide-in">
            Our Products
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Fresh Vegetables",
                desc: "Organic and locally grown vegetables",
                price: "From ₹200",
                icon: Leaf,
                color: "from-green-100 to-green-200",
                iconColor: "text-green-600",
              },
              {
                title: "Seasonal Fruits",
                desc: "Handpicked ripe fruits from our orchards",
                price: "From ₹100",
                icon: Apple,
                color: "from-orange-100 to-orange-200",
                iconColor: "text-orange-600",
              },
              {
                title: "Farm Products",
                desc: "Eggs, honey, and other premium farm goods",
                price: "From ₹30",
                icon: Award,
                color: "from-amber-100 to-amber-200",
                iconColor: "text-amber-600",
              },
            ].map((product, idx) => {
              const Icon = product.icon;
              return (
                <div
                  key={idx}
                  className="card-3d interactive-card bg-white border border-gray-200 rounded-2xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 slide-in"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                  onMouseEnter={() => setHoveredCardIdx(idx)}
                  onMouseLeave={() => setHoveredCardIdx(null)}
                >
                  <div
                    className={`w-full h-56 bg-gradient-to-br ${product.color} rounded-xl mb-6 flex items-center justify-center relative overflow-hidden`}
                  >
                    <Icon
                      className={`w-20 h-20 ${product.iconColor} transition-transform duration-300 ${hoveredCardIdx === idx ? "scale-125 rotate-12" : ""
                        }`}
                    />
                  </div>
                  <h4 className="text-2xl font-bold mb-3 text-gray-900">
                    {product.title}
                  </h4>
                  <p className="text-gray-600 mb-6">{product.desc}</p>
                  <p className="text-green-700 font-bold text-lg">
                    {product.price}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-5xl font-bold text-center mb-20 slide-in">
            What Our Customers Say
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loadingTestimonials ? (
              <div className="col-span-3 flex items-center justify-center py-16">
                <div
                  className="
          w-10 h-10
          border-4 border-green-500/30
          border-t-green-600
          rounded-full
          animate-spin
        "
                />
              </div>
            ) : (
              testimonials.map((t, idx) => (
                <div
                  key={t._id}
                  className="bg-gradient-to-br from-green-50 to-white
                       rounded-xl p-8 border border-green-200
                       shadow-lg hover:shadow-xl transition
                       transform hover:-translate-y-1
                       slide-in card-3d interactive-card"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                  onMouseEnter={() => setHoveredCardIdx(idx + 10)}
                  onMouseLeave={() => setHoveredCardIdx(null)}
                >
                  {/* ⭐ STARS */}
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 transition-transform duration-300
                    ${i < t.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                          }
                    ${hoveredCardIdx === idx + 10 ? "scale-125" : ""}`}
                      />
                    ))}
                  </div>

                  <p className="text-gray-700 mb-6 italic line-clamp-8">
                    "{t.comment}"
                  </p>

                  <p className="font-bold text-gray-900">
                    {t.profileId?.full_name || "Verified Customer"}
                  </p>

                  <p className="text-green-600 text-sm">
                    Verified Customer
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white py-8 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-600 text-sm">
            © 2026 Zeph. All rights reserved & love from Sourav Oz 🦚
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;