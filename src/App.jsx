import React, { useState, useEffect, useContext } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";

import About from "./pages/about";
import Sticker from "./pages/Sticker";
import Poster from "./pages/Poster";
import Trending from "./pages/Trending";
import Goodies from "./pages/Goodies";
import MNv from "./components/Maninav";
import CartPage from "./pages/Cart";
import ImageDetails from "./pages/Details";
import User from "./pages/User";
import SearchPage from "./pages/SearchPage";
import SearchResults from "./pages/SearchResults";
import ViewOrders from "./pages/ViewOrders";
import Collaboration from "./pages/CollabPage";
import OrderDetails from "./pages/OrderDetails";
import HomePage from "./pages/HomePage";
import LearningProductsPage from "./pages/LearningProductsPage";
import InventoryUpload from "./pages/InventoryUpload";
import AdminOrders from "./pages/AdminOrders";
import MemoryGame from "./pages/MemoryGame";
import Story from "./pages/Story";
import Wishlist from "./pages/Wishlist";
import StickerPacks from "./pages/StickerPacks";
import { WishlistProvider } from "./contexAndhooks/WishlistContext";
// NEW COMPONENT IMPORT
import PromotionalPopup from "./components/PromotionalPopup";

import { CartProvider } from "./contexAndhooks/CartProvider";
import { CartContext } from "./contexAndhooks/CartContext";
import Leaderboard from "./pages/Leaderboard";

// ---------------- SIDEBAR COMPONENT ----------------
const Sidebar = ({ isOpen, onClose, navigate }) => (
  <>
    <div
      className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[5000] transition-opacity duration-300 ${
        isOpen ? "opacity-100 visible" : "opacity-0 invisible"
      }`}
      onClick={onClose}
    />
    <div
      className={`fixed top-0 right-0 h-full w-72 bg-white z-[5001] shadow-2xl transition-transform duration-500 ease-in-out ${
        isOpen ? "translate-x-0" : "translate-x-full"
      } p-6 flex flex-col`}
    >
      <div className="flex justify-between items-center border-b pb-4 mb-4">
        <h3 className="text-xl font-bold text-[#fe3d00]">Menu</h3>
        <button onClick={onClose} className="text-2xl text-gray-500 hover:text-black">
          ✖
        </button>
      </div>
      <nav className="flex flex-col gap-2">
        {[
          { name: "EXPLORE", path: "/explore" },
          { name: "Leaderboard 🏆", path: "/leaderboard" },
          { name: "Collaboration", path: "/collaboration" },
          { name: "Sticker Packs", path: "/sticker-packs" },
          { name: "Our Story", path: "/our-story" },
          { name: "About", path: "/about" },
          { name: "View Order", path: "/view-order" },
          { name: "My Wishlist ❤️", path: "/wishlist" },
          { name: "Account", path: "/account" },
        ].map((item) => (
          <div
            key={item.name}
            onClick={() => {
              navigate(item.path);
              onClose();
            }}
            className="p-3 text-lg font-medium text-gray-700 hover:bg-[#fff3eb] hover:text-[#fe3d00] rounded-xl cursor-pointer transition-all"
          >
            {item.name}
          </div>
        ))}
      </nav>
    </div>
  </>
);

// ---------------- 🏆 LEADERBOARD POPUP COMPONENT ----------------
const LeaderboardPopup = ({ loading, pathname, navigate }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (pathname === "/leaderboard" || pathname === "/memory-game") return;
    if (sessionStorage.getItem("lbPopupDismissed")) return;

    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, [loading, pathname]);

  const handleClose = () => {
    setVisible(false);
    sessionStorage.setItem("lbPopupDismissed", "true");
  };

  const handleGoToLeaderboard = () => {
    setVisible(false);
    sessionStorage.setItem("lbPopupDismissed", "true");
    navigate("/leaderboard");
  };

  if (!visible) return null;

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[15000] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[340px] rounded-3xl bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-[#fe3d00] p-6 text-center text-white shadow-2xl"
      >
        <button
          onClick={handleClose}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:border-[#fe3d00] flex items-center justify-center text-xs cursor-pointer transition"
        >
          ✕
        </button>

        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-[#fe3d00] to-[#ff7b00] flex items-center justify-center text-3xl shadow-lg shadow-[#fe3d00]/40">
          🏆
        </div>

        <span className="inline-block px-3 py-0.5 rounded-full bg-[#fe3d00]/20 border border-[#fe3d00]/40 text-[#fe3d00] text-[10px] font-extrabold uppercase tracking-wider mb-2">
          Live Competition
        </span>

        <h3 className="text-xl font-extrabold text-white m-0">
          Who&apos;s #1 on Dameeto?
        </h3>
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">
          Check the live coin rankings, see where you stand, and play Dameeto Memory to reach the top! 🪙
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={handleGoToLeaderboard}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#fe3d00] to-[#ff5e2b] text-white font-extrabold text-sm shadow-lg shadow-[#fe3d00]/35 active:scale-95 transition cursor-pointer"
          >
            View Live Leaderboard →
          </button>
          <button
            onClick={handleClose}
            className="w-full py-2 text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

// ---------------- PROTECTED ROUTE ----------------
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("userEmail");
  return isAuthenticated ? children : <Navigate to="/account" replace />;
};

function AppWrapper() {
  return (
    <WishlistProvider>
      <CartProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </CartProvider>
    </WishlistProvider>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const [fadeIn, setFadeIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { isGlobalLoading } = useContext(CartContext);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setTimeout(() => setFadeIn(true), 50);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const handleGameClick = () => {
    const isAuthenticated = localStorage.getItem("userEmail");
    setMenuOpen(false);
    if (!isAuthenticated) {
      toast.error("Please login to play! 🎮", {
        duration: 3000,
        style: {
          border: "1px solid rgba(254, 61, 0, 0.2)",
          padding: "8px 16px",
          color: "#fe3d00",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          fontSize: "14px",
          fontWeight: "500",
          borderRadius: "50px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
        },
      });
    } else {
      setIsChecking(true);
      setTimeout(() => {
        navigate("/memory-game");
        setIsChecking(false);
      }, 1000);
    }
  };

  // 👇 "/leaderboard" added here so FAB menu stays hidden on Leaderboard page
  const hiddenRoutes = [
    "/home",
    "/cart",
    "/search",
    "/search-results",
    "/about",
    "/view-order",
    "/account",
    "/memory-game",
    "/sticker-packs",
    "/collaboration",
    "/leaderboard",
  ];
  const isButtonHidden =
    hiddenRoutes.includes(location.pathname) ||
    location.pathname.startsWith("/order/") ||
    location.pathname.startsWith("/image/");

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-[#fff3eb] text-[#fe3d00] text-3xl">
        Loading...
        <div className="mt-4 w-12 h-12 border-4 border-[#fe3d00] border-t-[#fff3eb] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className={`bg-[#fff3eb] min-h-screen transition-opacity duration-1000 ${
        fadeIn ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* SCREEN BLOCKER */}
      {isChecking && <ScreenBlocker />}

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        navigate={navigate}
      />

      {/* GLOBAL LOADER */}
      {isGlobalLoading && <GlobalLoader />}

      <Toaster position="top-center" containerStyle={{ zIndex: 40000 }} />
      <MNv />

      {/* CLEAN POPUP COMPONENT CALL */}
      <PromotionalPopup loading={loading} navigate={navigate} />

      {/* 🏆 LEADERBOARD POPUP */}
      <LeaderboardPopup
        loading={loading}
        pathname={location.pathname}
        navigate={navigate}
      />

      <Routes>
        <Route path="/" element={<Trending />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/about" element={<About />} />
        <Route path="/explore" element={<Sticker />} />
        <Route path="/poster" element={<Poster />} />
        <Route path="/learning-products" element={<LearningProductsPage />} />
        <Route path="/goodies" element={<Goodies />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/image/:id" element={<ImageDetails />} />
        <Route path="/account" element={<User />} />
        <Route path="/inventory" element={<InventoryUpload />} />
        <Route path="/admin-orders" element={<AdminOrders />} />
        <Route
          path="/memory-game"
          element={
            <ProtectedRoute>
              <MemoryGame />
            </ProtectedRoute>
          }
        />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search-results" element={<SearchResults />} />
        <Route path="/view-order" element={<ViewOrders />} />
        <Route path="/sticker-packs" element={<StickerPacks />} />
        <Route path="/Our-story" element={<Story />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/collaboration" element={<Collaboration />} />
        <Route path="/order/:id" element={<OrderDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route
          path="*"
          element={
            <div className="text-center mt-24 text-2xl font-bold">
              404 - Not Found
            </div>
          }
        />
      </Routes>

      {/* FAB MENU */}
      {!isButtonHidden && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[2000]">
          <div
            onClick={handleGameClick}
            className={`absolute flex items-center justify-center w-14 h-14 bg-white rounded-full shadow-lg text-2xl cursor-pointer transition-all duration-300 ${
              menuOpen ? "-translate-x-20 -translate-y-12 scale-100" : "scale-0"
            }`}
          >
            🎮
          </div>
          <div
            onClick={() => {
              navigate("/home");
              setMenuOpen(false);
            }}
            className={`absolute flex items-center justify-center w-14 h-14 bg-white rounded-full shadow-lg text-2xl cursor-pointer transition-all duration-300 ${
              menuOpen ? "translate-y-[-110px] scale-100" : "scale-0"
            }`}
          >
            🏠
          </div>
          <div
            onClick={() => {
              setIsSidebarOpen(true);
              setMenuOpen(false);
            }}
            className={`absolute flex items-center justify-center w-14 h-14 bg-white rounded-full shadow-lg cursor-pointer transition-all duration-300 ${
              menuOpen ? "translate-x-20 -translate-y-12 scale-100" : "scale-0"
            }`}
          >
            <div className="flex flex-col gap-1">
              <div className="w-5 h-0.5 bg-[#fe3d00] rounded" />
              <div className="w-5 h-0.5 bg-[#fe3d00] rounded" />
              <div className="w-5 h-0.5 bg-[#fe3d00] rounded" />
            </div>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-16 h-16 bg-[#fe3d00] rounded-full flex items-center justify-center shadow-[0_8px_25px_rgba(254,61,0,0.5)] transition-transform active:scale-90"
          >
            <div className="grid grid-cols-2 gap-1.5 transition-transform duration-300">
              <div
                className={`w-2 h-2 bg-white rounded-sm transition-all ${
                  menuOpen ? "rotate-45 translate-x-1.5 translate-y-1.5" : ""
                }`}
              />
              <div
                className={`w-2 h-2 bg-white rounded-sm transition-all ${
                  menuOpen ? "-rotate-45 -translate-x-1.5 translate-y-1.5" : ""
                }`}
              />
              <div
                className={`w-2 h-2 bg-white rounded-sm transition-all ${
                  menuOpen ? "-rotate-45 translate-x-1.5 -translate-y-1.5" : ""
                }`}
              />
              <div
                className={`w-2 h-2 bg-white rounded-sm transition-all ${
                  menuOpen ? "rotate-45 -translate-x-1.5 -translate-y-1.5" : ""
                }`}
              />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

// --- HELPER COMPONENTS ---
const ScreenBlocker = () => (
  <div className="fixed inset-0 bg-[#fe3d00]/30 backdrop-blur-[3px] z-[30000] flex flex-col items-center justify-center transition-all text-white">
    <div className="w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin" />
    <p className="mt-4 font-bold text-xl tracking-widest animate-pulse">
      CHECKING ACCESS...
    </p>
  </div>
);

const GlobalLoader = () => (
  <div className="fixed inset-0 bg-[#fff3eb]/70 backdrop-blur-md flex flex-col justify-center items-center z-[20000]">
    <div className="w-12 h-12 border-4 border-[#fe3d00] border-t-transparent rounded-full animate-spin" />
    <p className="mt-4 text-[#fe3d00] font-bold">Opening Cart...</p>
  </div>
);

export default AppWrapper;