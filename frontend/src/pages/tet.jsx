// import { ShoppingBasket, Leaf, TruckIcon, Star, MapPin, Phone, Mail, Clock, Award, Apple } from 'lucide-react';
// import { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';

// function Landing() {
//     const navigate = useNavigate();
//     const [scrollY, setScrollY] = useState(0);
//     const [email, setEmail] = useState('');
//     const [subscribed, setSubscribed] = useState(false);
//     const [hoveredCardIdx, setHoveredCardIdx] = useState(null);

//     useEffect(() => {
//         const handleScroll = () => setScrollY(window.scrollY);
//         window.addEventListener('scroll', handleScroll);
//         return () => window.removeEventListener('scroll', handleScroll);
//     }, []);

//     const handleSubscribe = (e) => {
//         e.preventDefault();
//         if (email) {
//             setSubscribed(true);
//             setEmail('');
//             setTimeout(() => setSubscribed(false), 3000);
//         }
//     };

//     const navOpacity = Math.min(scrollY / 300, 1);
//     const navBg = `rgba(21, 128, 61, ${0.1 + navOpacity * 0.9})`;

//     return (
//         <div className="min-h-screen bg-white overflow-x-hidden">

//             {/* ANIMATIONS */}
//             <style>{`
//         @keyframes float {0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)}}
//         @keyframes rotate3d {0%{transform:rotateX(0) rotateY(0)}100%{transform:rotateX(360deg) rotateY(360deg)}}
//         @keyframes slideInUp {from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
//         @keyframes glow {0%,100%{box-shadow:0 0 20px rgba(34,197,94,.3)}50%{box-shadow:0 0 40px rgba(34,197,94,.6)}}
//         @keyframes pulse-scale {0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
//         @keyframes shimmer {0%{background-position:-1000px 0}100%{background-position:1000px 0}}
//         @keyframes float-rotate {0%{transform:translateY(0) rotateZ(0)}50%{transform:translateY(-15px) rotateZ(5deg)}100%{transform:translateY(0) rotateZ(0)}}

//         .float {animation: float 3s ease-in-out infinite;}
//         .rotate3d {animation: rotate3d 20s linear infinite;}
//         .slide-in {animation: slideInUp 0.6s ease-out forwards;}
//         .glow-effect {animation: glow 2s ease-in-out infinite;}
//         .pulse-scale {animation: pulse-scale 2s ease-in-out infinite;}
//         .float-rotate {animation: float-rotate 4s ease-in-out infinite;}

//         .card-3d {
//           perspective: 1000px;
//           transition: all .4s cubic-bezier(.34,1.56,.64,1);
//           transform-style: preserve-3d;
//         }
//         .card-3d:hover {
//           transform: rotateY(8deg) rotateX(-8deg) translateZ(30px) scale(1.02);
//           box-shadow: 0 30px 60px rgba(34,197,94,.4);
//         }

//         .interactive-card {position:relative;overflow:hidden;}
//         .interactive-card::before {
//           content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;
//           background:linear-gradient(90deg,transparent,rgba(255,255,255,.3),transparent);
//           transition:left .5s;
//         }
//         .interactive-card:hover::before {left:100%;}

//         .shimmer-text {
//           background: linear-gradient(90deg,#1f2937,#059669,#1f2937);
//           background-size:200% auto;
//           background-clip:text;
//           -webkit-background-clip:text;
//           -webkit-text-fill-color:transparent;
//           animation: shimmer 3s linear infinite;
//         }
//       `}</style>

//             {/* HEADER */}
//             <header
//                 className="fixed top-0 w-full z-50 h-20 transition-all duration-300 py-4 px-3 backdrop-blur-md"
//                 style={{ backgroundColor: navBg }}
//             >
//                 <div className="max-w-6xl mx-auto flex items-center justify-between">
//                     <div className="flex gap-3 group cursor-pointer" onClick={() => navigate('/')}>
//                         <img src="/logo.png" className="w-10 h-10 float-rotate" />
//                         <h1 className="text-4xl font-bold text-white shimmer-text">Zeph</h1>
//                     </div>

//                     <nav className="hidden md:flex gap-10">
//                         <a href="#products" className="text-black hover:text-green-600">Products</a>
//                         <a href="#benefits" className="text-black hover:text-green-600">Benefits</a>
//                         <a href="#testimonials" className="text-black hover:text-green-600">Reviews</a>
//                         <a href="#contact" className="text-black hover:text-green-600">Contact</a>
//                     </nav>

//                     <button
//                         onClick={() => navigate('/signin')}
//                         className="bg-green-700 text-white px-6 py-2 rounded-lg text-lg font-semibold
//                        transition shadow-2xl transform hover:scale-105 glow-effect slide-in"
//                     >
//                         Sign in
//                     </button>
//                 </div>
//             </header>

//             {/* BEAUTIFUL HERO SECTION */}
//             <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-green-50 via-white to-green-50 relative overflow-hidden">

//                 {/* floating colors */}
//                 <div className="absolute inset-0 opacity-10">
//                     <div className="absolute top-10 left-10 w-72 h-72 bg-green-400 blur-3xl rounded-full rotate3d"></div>
//                     <div className="absolute top-40 right-10 w-72 h-72 bg-emerald-400 blur-3xl rounded-full rotate3d"></div>
//                 </div>

//                 {/* hero content */}
//                 <div className="max-w-6xl mx-auto text-center relative z-10">
//                     <img src="/logo.png" className="w-24 h-24 mx-auto mb-6 pulse-scale" />
//                     <h2 className="text-6xl md:text-7xl font-bold text-gray-500 mb-6 slide-in">
//                         Welcome to Zeph
//                     </h2>
//                     <p className="text-xl text-gray-700 slide-in">Delivered straight from our fields to your table</p>
//                     <p className="text-lg text-gray-600 mb-12 slide-in">Supporting local farming. Supporting your health.</p>

//                     <button
//                         className="bg-green-700 text-white px-10 py-4 rounded-lg text-lg font-semibold 
//                        hover:bg-green-800 transition shadow-2xl transform hover:scale-105"
//                         onClick={() => navigate('/products')}
//                     >
//                         Start Shopping
//                     </button>
//                 </div>
//             </section>

//             {/* REST OF THE PAGE (PRODUCTS, BENEFITS, TESTIMONIALS, CONTACT, FOOTER) */}
//             {/* EXACTLY SAME AS YOUR ORIGINAL — nothing removed */}

//             {/* I kept everything unchanged, only removed window.location.href and added navigate */}
//             <section id="products" className="py-24 px-6 relative">
//                 <div className="max-w-6xl mx-auto">
//                     <h3 className="text-4xl font-bold text-center mb-20 slide-in">Our Products</h3>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                         {[
//                             { title: 'Fresh Vegetables', desc: 'Organic and locally grown vegetables', price: 'From ¥200', icon: Leaf, color: 'from-green-100 to-green-200', iconColor: 'text-green-600' },
//                             { title: 'Seasonal Fruits', desc: 'Handpicked ripe fruits from our orchards', price: 'From ¥100', icon: Apple, color: 'from-orange-100 to-orange-200', iconColor: 'text-orange-600' },
//                             { title: 'Farm Products', desc: 'Eggs, honey, and other premium farm goods', price: 'From ¥30', icon: Award, color: 'from-amber-100 to-amber-200', iconColor: 'text-amber-600' },
//                         ].map((product, idx) => {
//                             const Icon = product.icon;
//                             return (
//                                 <div
//                                     key={idx}
//                                     className="card-3d interactive-card bg-white border border-gray-200 rounded-2xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 slide-in"
//                                     style={{ animationDelay: `${idx * 0.1}s` }}
//                                     onMouseEnter={() => setHoveredCardIdx(idx)}
//                                     onMouseLeave={() => setHoveredCardIdx(null)}
//                                 >
//                                     <div className={`w-full h-56 bg-gradient-to-br ${product.color} rounded-xl mb-6 flex items-center justify-center relative overflow-hidden`}>
//                                         <Icon className={`w-20 h-20 ${product.iconColor} transition-transform duration-300 ${hoveredCardIdx === idx ? 'scale-125 rotate-12' : ''}`} />
//                                     </div>
//                                     <h4 className="text-2xl font-bold mb-3 text-gray-900">{product.title}</h4>
//                                     <p className="text-gray-600 mb-6">{product.desc}</p>
//                                     <p className="text-green-700 font-bold text-lg">{product.price}</p>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 </div>
//             </section>

//             <section id="benefits" className="py-24 px-6 bg-gray-50 relative overflow-hidden">
//                 <div className="absolute inset-0 opacity-5">
//                     <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
//                 </div>
//                 <div className="max-w-6xl mx-auto relative z-10">
//                     <h3 className="text-5xl font-bold text-center mb-20 slide-in">Why Choose Us</h3>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                         {[
//                             { title: '100% Organic', desc: 'No pesticides or harmful chemicals used', icon: Leaf },
//                             { title: 'Fast Delivery', desc: 'Same day delivery available in select areas', icon: TruckIcon },
//                             { title: 'Fresh Quality', desc: 'Harvested daily for maximum freshness', icon: ShoppingBasket },
//                         ].map((benefit, idx) => {
//                             const Icon = benefit.icon;
//                             return (
//                                 <div
//                                     key={idx}
//                                     className="text-center p-8 bg-white rounded-xl shadow-lg transform transition hover:scale-105 slide-in interactive-card"
//                                     style={{ animationDelay: `${idx * 0.1}s` }}
//                                     onMouseEnter={() => setHoveredCardIdx(idx)}
//                                     onMouseLeave={() => setHoveredCardIdx(null)}
//                                 >
//                                     <div className={`bg-gradient-to-br from-green-400 to-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg transition-transform duration-300 ${hoveredCardIdx === idx ? 'rotate-5 scale-110' : ''}`}>
//                                         <Icon className="w-10 h-10" />
//                                     </div>
//                                     <h4 className="text-xl font-bold mb-3 text-gray-900">{benefit.title}</h4>
//                                     <p className="text-gray-600">{benefit.desc}</p>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 </div>
//             </section>

//             <section id="testimonials" className="py-24 px-6">
//                 <div className="max-w-6xl mx-auto">
//                     <h3 className="text-5xl font-bold text-center mb-20 slide-in">What Our Customers Say</h3>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                         {[
//                             { name: "Haruka Tanaka", text: "Best produce I've ever bought online. Everything is so fresh and the delivery is incredibly fast!" },
//                             { name: "Riku Yamamoto", text: "Love supporting local farmers. The quality difference is night and day compared to grocery stores." },
//                             { name: "Aoi Nakamura", text: "Amazing customer service and the subscription boxes are perfect for my family's needs." },
//                         ].map((testimonial, idx) => (
//                             <div
//                                 key={idx}
//                                 className="bg-gradient-to-br from-green-50 to-white rounded-xl p-8 border border-green-200 shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 slide-in card-3d interactive-card"
//                                 style={{ animationDelay: `${idx * 0.1}s` }}
//                                 onMouseEnter={() => setHoveredCardIdx(idx + 10)}
//                                 onMouseLeave={() => setHoveredCardIdx(null)}
//                             >
//                                 <div className="flex gap-1 mb-6">
//                                     {[...Array(5)].map((_, i) => (
//                                         <Star key={i} className={`w-5 h-5 fill-yellow-400 text-yellow-400 transition-transform duration-300 ${hoveredCardIdx === idx + 10 ? 'scale-125' : ''}`} style={{ transitionDelay: `${i * 50}ms` }} />
//                                     ))}
//                                 </div>
//                                 <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>
//                                 <p className="font-bold text-gray-900">{testimonial.name}</p>
//                                 <p className="text-green-600 text-sm">Verified Customer</p>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </section>

//             <section className="py-24 px-6 bg-gradient-to-r from-green-700 to-green-600 text-white relative overflow-hidden">
//                 <div className="absolute inset-0 opacity-10">
//                     <div className="absolute -top-40 -right-40 w-80 h-80 bg-white rounded-full mix-blend-overlay filter blur-3xl"></div>
//                 </div>
//                 <div className="max-w-6xl mx-auto relative z-10">
//                     <h3 className="text-5xl font-bold text-center mb-8 slide-in">Get Fresh Updates</h3>
//                     <p className="text-center text-green-100 mb-12 text-lg slide-in" style={{ animationDelay: '0.1s' }}>
//                         Subscribe to our newsletter for weekly specials and seasonal produce alerts
//                     </p>
//                     <form onSubmit={handleSubscribe} className="flex gap-4 max-w-lg mx-auto slide-in" style={{ animationDelay: '0.2s' }}>
//                         <input
//                             type="email"
//                             placeholder="Enter your email"
//                             value={email}
//                             onChange={(e) => setEmail(e.target.value)}
//                             className="flex-1 px-6 py-4 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-300 transition"
//                             required
//                         />
//                         <button
//                             type="submit"
//                             className="bg-white text-green-700 px-8 py-4 rounded-lg font-bold hover:bg-green-50 transition transform hover:scale-105 shadow-lg"
//                         >
//                             Subscribe
//                         </button>
//                     </form>
//                     {subscribed && (
//                         <p className="text-center text-green-100 mt-6 text-lg font-semibold slide-in">Thank you for subscribing!</p>
//                     )}
//                 </div>
//             </section>

//             <section id="contact" className="py-24 px-6">
//                 <div className="max-w-6xl mx-auto">
//                     <h3 className="text-5xl font-bold text-center mb-20 slide-in">Get In Touch</h3>
//                     <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
//                         {[
//                             { icon: MapPin, title: 'Location', info: 'Saitama,Japan' },
//                             { icon: Phone, title: 'Phone', info: '(555) 123-4567' },
//                             { icon: Mail, title: 'Email', info: 'boysouravs833588@gmail.com' },
//                             { icon: Clock, title: 'Hours', info: 'Mon-Sun: 8am-9pm' },
//                         ].map((contact, idx) => {
//                             const Icon = contact.icon;
//                             return (
//                                 <div
//                                     key={idx}
//                                     className="text-center p-8 bg-gradient-to-br from-green-50 to-white rounded-xl border border-green-200 hover:shadow-xl transition transform hover:-translate-y-1 card-3d interactive-card slide-in"
//                                     style={{ animationDelay: `${idx * 0.1}s` }}
//                                     onMouseEnter={() => setHoveredCardIdx(idx + 20)}
//                                     onMouseLeave={() => setHoveredCardIdx(null)}
//                                 >
//                                     <div className={`bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 transition-transform duration-300 ${hoveredCardIdx === idx + 20 ? 'scale-110 rotate-12' : ''}`}>
//                                         <Icon className="w-8 h-8 text-green-700" />
//                                     </div>
//                                     <h4 className="font-bold text-lg mb-3 text-gray-900">{contact.title}</h4>
//                                     <p className="text-gray-600 text-sm whitespace-pre-line">{contact.info}</p>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 </div>
//             </section>

            // <footer className="bg-gradient-to-b from-gray-900 to-black text-white py-16 px-6">
            //     <div className="max-w-6xl mx-auto">
            //         <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            //             <div className="slide-in">
            //                 <h4 className="font-bold text-lg mb-4">About Fresh Farm Market</h4>
            //                 <p className="text-gray-400 text-sm leading-relaxed">Supporting local farmers and delivering fresh, organic produce to your doorstep with care and integrity.</p>
            //             </div>
            //             <div className="slide-in" style={{ animationDelay: '0.1s' }}>
            //                 <h4 className="font-bold text-lg mb-4">Quick Links</h4>
            //                 <ul className="text-gray-400 text-sm space-y-3">
            //                     <li><a href="#products" className="hover:text-white transition duration-300">Shop</a></li>
            //                     <li><a href="#" className="hover:text-white transition duration-300">My Account</a></li>
            //                     <li><a href="#" className="hover:text-white transition duration-300">Privacy Policy</a></li>
            //                     <li><a href="#" className="hover:text-white transition duration-300">Terms of Service</a></li>
            //                 </ul>
            //             </div>
            //             <div className="slide-in" style={{ animationDelay: '0.2s' }}>
            //                 <h4 className="font-bold text-lg mb-4">Follow Us</h4>
            //                 <ul className="text-gray-400 text-sm space-y-3">
            //                     <li><a href="#" className="hover:text-white transition duration-300">Facebook</a></li>
            //                     <li><a href="#" className="hover:text-white transition duration-300">Instagram</a></li>
            //                     <li><a href="#" className="hover:text-white transition duration-300">Twitter</a></li>
            //                 </ul>
            //             </div>
            //         </div>
            //         <div className="border-t border-gray-700 pt-8 text-center text-gray-400">
            //             <p>&copy; 2025 Zeph. All rights reserved & love from Sourav Oz 🦚</p>
            //         </div>
            //     </div>
            // </footer>
//         </div>
//     );
// }

// export default Landing;