import React, { useState, useEffect } from "react";

const PromotionalPopup = ({ loading, navigate }) => {
  const [popupIndex, setPopupIndex] = useState(0);
  const [showPopup, setShowPopup] = useState(false);

  const popupList = [
{
  badge: "1st Jan Grand Prize",
  title: "Win This Fighter Drone",
  text: "Hit #1 on the Leaderboard by 1st January and get this LED Fighter Jet RC Drone delivered to your doorstep for FREE! ✈️🔥",
  image: "https://i.pinimg.com/736x/72/36/18/723618d71f275f85c4292c34c31ddce9.jpg",
  isLeaderboard: true,
  link: "/leaderboard",
  buttonText: "Check Live Rankings",
},
    {
      badge: "Limited Drop",
      title: "10 DTF Sticker Pack",
      text: "The wait is over. Grab our first-ever Exclusive 10 DTF Sticker Pack — waterproof, ultra-crisp, pure madness.",
      image: "https://i.pinimg.com/736x/cb/06/9e/cb069e70b3e556abd90693efb343c87f.jpg",
      link: "/sticker-packs",
      buttonText: "Grab Pack",
    },
    {
      badge: "Zero Cost Rewards",
      title: "Get Free Stickers",
      text: "Play Dameeto Memory, collect coins, or hit shopping targets to unlock Premium DTF Stickers for ₹0.",
      image: "https://i.pinimg.com/736x/94/9b/e9/949be92bdc0fce7693370d4c340df5ec.jpg",
      link: "/memory-game",
      buttonText: "Play & Earn",
    },
    {
      badge: "New Arrival",
      title: "Learning is Plenty",
      text: "Discover our brand new waterproof Board Books and Play Mats designed for little explorers.",
      image: "https://i.pinimg.com/736x/ee/81/4e/ee814ed3908c65832b96e51dae1910d6.jpg",
      link: "/learning-products",
      buttonText: "Explore Collection",
    },
  ];

  // Popup trigger logic
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setShowPopup(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  const handleNextOrClose = () => {
    if (popupIndex < popupList.length - 1) {
      setPopupIndex((prev) => prev + 1);
    } else {
      setShowPopup(false);
    }
  };

  if (!showPopup) return null;

  const currentPopup = popupList[popupIndex];

  return (
    <div
      onClick={handleNextOrClose}
      className="fixed inset-0 bg-black/75 backdrop-blur-md flex justify-center items-center z-[10000] p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[350px] rounded-[2rem] overflow-hidden bg-slate-950 border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.85)]"
      >
        {/* Top Progress Bars (Story Style) */}
        <div className="absolute top-3.5 inset-x-5 z-30 flex gap-1.5">
          {popupList.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setPopupIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="h-1 flex-1 rounded-full overflow-hidden bg-white/25 cursor-pointer"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  idx <= popupIndex ? "w-full bg-[#fe3d00]" : "w-0"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Floating Badge + Clean SVG Close Button */}
        <div className="absolute top-7 inset-x-4 z-30 flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-widest text-white">
            {currentPopup.badge}
          </span>

          <button
            onClick={handleNextOrClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-black/45 hover:bg-[#fe3d00] backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* 4:5 Hero Media with Smooth Bottom Gradient */}
        <div className="relative w-full aspect-[4/4.4] bg-slate-900 overflow-hidden">
          {currentPopup.isLeaderboard ? (
            <div className="w-full h-full bg-[radial-gradient(circle_at_50%_35%,rgba(254,61,0,0.35),#0f172a_72%)] flex items-center justify-center p-6">
              <img
                src={currentPopup.image}
                alt={currentPopup.title}
                className="w-full h-full object-contain drop-shadow-[0_18px_30px_rgba(254,61,0,0.35)] scale-105"
              />
            </div>
          ) : (
            <img
              src={currentPopup.image}
              alt={currentPopup.title}
              className="w-full h-full object-cover"
            />
          )}

          {/* Smooth fade into dark card body */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent pointer-events-none" />
        </div>

        {/* Sleek Glass Content Area */}
        <div className="relative -mt-6 px-6 pb-6 pt-1 text-center bg-slate-950">
          <h2 className="text-[22px] font-extrabold text-white tracking-tight leading-snug mb-1.5">
            {currentPopup.title}
          </h2>
          <p className="text-slate-400 text-xs leading-relaxed mb-5 px-1">
            {currentPopup.text}
          </p>

          {/* Primary CTA */}
          {currentPopup.link && (
            <button
              onClick={() => {
                navigate(currentPopup.link);
                setShowPopup(false);
              }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#fe3d00] to-[#ff5e2b] text-white font-bold text-sm tracking-wide shadow-[0_10px_28px_rgba(254,61,0,0.4)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
            >
              {currentPopup.buttonText || "View More"} →
            </button>
          )}

          {/* Subtle Footer Navigation */}
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>
              {popupIndex + 1} / {popupList.length}
            </span>
            <button
              onClick={handleNextOrClose}
              className="text-slate-400 hover:text-white font-medium transition cursor-pointer"
            >
              {popupIndex < popupList.length - 1 ? "Next →" : "Dismiss"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromotionalPopup;