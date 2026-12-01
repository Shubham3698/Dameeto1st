import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import StickerAdmin from "../components/StickerAdmin";
import AddressModal from "../components/AddressModal";

const MemoryGame = () => {
  const navigate = useNavigate();
  const boardRef = useRef(null);

  const API_BASE_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:3000"
      : "https://serdeptry1st.onrender.com";
  const email = localStorage.getItem("userEmail");
  const userName = localStorage.getItem("userName") || "Gamer";
  const isAdmin = email === "pandey0shubham3698@gmail.com";

  // States
  const [cards, setCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [solved, setSolved] = useState([]);
  const [disabled, setDisabled] = useState(false);
  const [moves, setMoves] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [currentTheme, setCurrentTheme] = useState("");
  const [userCredits, setUserCredits] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [hasClaimedReward, setHasClaimedReward] = useState(false);

  // Redeem Code States
  const [redeemCode, setRedeemCode] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);

  // Live Rank State (for Leaderboard Button)
  const [myRank, setMyRank] = useState(null);

  // --- LOGIN CHECK LOGIC ---
  useEffect(() => {
    if (!email) {
      setIsRedirecting(true);
      toast.error("Please login first to play! 🎮", {
        id: "login-error",
        duration: 3000,
        style: {
          border: "1px solid #fe3d00",
          padding: "16px",
          color: "#fe3d00",
          background: "#fff3eb",
        },
      });
      const timer = setTimeout(() => navigate("/account"), 2000);
      return () => clearTimeout(timer);
    }
  }, [email, navigate]);

  // 1. Fetch User Current Credits
  const fetchUserCredits = useCallback(async () => {
    if (!email) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/user-credits/${email}`);
      const data = await res.json();
      if (data.success) setUserCredits(data.credits);
    } catch (e) {
      console.error("Credit fetch error:", e);
    }
  }, [email, API_BASE_URL]);

  // Fetch User Rank
  const fetchMyRank = useCallback(async () => {
    if (!email) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/leaderboard?email=${encodeURIComponent(email)}`
      );
      const data = await res.json();
      if (data.success && data.myRank) setMyRank(data.myRank);
    } catch (e) {
      // Silent fallback
    }
  }, [email, API_BASE_URL]);

  // 2. Check Reward Status
  const checkRewardStatus = useCallback(async () => {
    if (!email) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer-orders/user/${email}`);
      const data = await res.json();
      if (data.success) {
        const alreadyClaimed = data.data.some(
          (order) => order.paymentStatus === "Game Reward (Paid via 1000 Coins)"
        );
        setHasClaimedReward(alreadyClaimed);
      }
    } catch (error) {
      console.error("Error checking reward status:", error);
    }
  }, [email, API_BASE_URL]);

  // 3. Initialize Game
  const initializeGame = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/get-stickers`);
      const data = await res.json();

      if (data.success && data.stickers.length > 0) {
        setCurrentTheme(data.categoryName || "Dameeto Special");
        const urls = data.stickers.map((s) => s.url);
        const generated = [...urls, ...urls]
          .sort(() => Math.random() - 0.5)
          .map((imgUrl, index) => ({ id: index, imgUrl }));
        setCards(generated);
      } else {
        toast.error("No stickers found! Please upload from Admin.");
      }
    } catch (e) {
      console.error("Game init error:", e);
      toast.error("Backend connection failed!");
    } finally {
      setLoading(false);
      setSolved([]);
      setFlippedCards([]);
      setMoves(0);
      setGameFinished(false);
      setTime(0);
      setGameStarted(false);
      setTimerActive(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    if (email) {
      initializeGame();
      fetchUserCredits();
      checkRewardStatus();
      fetchMyRank();
    }
  }, [initializeGame, fetchUserCredits, checkRewardStatus, fetchMyRank, email]);

  // Start Game + Smooth Slide to Board
  const handleStartGame = () => {
    setGameStarted(true);
    setTimerActive(true);
    setTimeout(() => {
      boardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  };

  // Stats Logic
  const accuracy = useMemo(
    () => (moves <= 12 ? 100 : Math.max(10, Math.round((12 / moves) * 100))),
    [moves]
  );

  const calculatedCredits = useMemo(() => {
    if (!gameFinished) return 0;
    let bonus = time < 40 ? 30 : time < 60 ? 20 : time < 120 ? 10 : 0;
    return Math.round(accuracy / 2) + bonus;
  }, [gameFinished, accuracy, time]);

  // Timer Logic
  useEffect(() => {
    let interval;
    if (timerActive) interval = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [timerActive]);

  const handleClick = (id) => {
    if (!gameStarted || disabled || flippedCards.includes(id) || solved.includes(id)) return;
    if (flippedCards.length === 1) {
      setMoves((m) => m + 1);
      setFlippedCards((p) => [...p, id]);
      setDisabled(true);
      const first = cards.find((c) => c.id === flippedCards[0]);
      const second = cards.find((c) => c.id === id);
      if (first.imgUrl === second.imgUrl) {
        const newSolved = [...solved, flippedCards[0], id];
        setSolved(newSolved);
        setFlippedCards([]);
        setDisabled(false);
        if (newSolved.length === cards.length) {
          setGameFinished(true);
          setTimerActive(false);
        }
      } else {
        setTimeout(() => {
          setFlippedCards([]);
          setDisabled(false);
        }, 700);
      }
    } else {
      setFlippedCards([id]);
    }
  };

  const claimCredits = async () => {
    if (!email) {
      navigate("/account");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/game-credit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, credits: calculatedCredits }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`🪙 ${calculatedCredits} Credits added to your wallet!`);
        fetchUserCredits();
        fetchMyRank();
        setGameFinished(false);
        initializeGame();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Redeem Code Handler
  const handleRedeemCode = async (e) => {
    e.preventDefault();
    if (!redeemCode.trim()) return toast.error("Please enter a code!");

    setIsRedeeming(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/redeem-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: redeemCode }),
      });
      const data = await res.json();

      if (data.success) {
        toast.success(data.message);
        setRedeemCode("");
        fetchUserCredits();
        fetchMyRank();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Something went wrong!");
    } finally {
      setIsRedeeming(false);
    }
  };

  // --- REWARD CLAIMING LOGIC ---
  const TARGET_COINS = 1000;
  const rewardProgress = Math.min((userCredits / TARGET_COINS) * 100, 100);
  const isRewardUnlocked = userCredits >= TARGET_COINS;

  const spidermanStickerImg =
    "https://i.pinimg.com/736x/a8/15/0d/a8150d75d4442a115b0ec3679daacc7a.jpg";

  const handleClaimPhysicalStickerClick = () => {
    if (hasClaimedReward) return;
    setShowAddressModal(true);
  };

  const handleAddressSaveForReward = async (addressData) => {
    setShowAddressModal(false);
    setIsClaiming(true);
    const generatedId = "RWD" + Date.now().toString().slice(-5);

    try {
      const res = await fetch(`${API_BASE_URL}/api/customer-orders/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shortOrderId: generatedId,
          userName: userName,
          userEmail: email,
          address: addressData,
          products: [
            {
              title: "Spiderman 6x6cm Sticker (Reward)",
              price: 0,
              quantity: 1,
              image: spidermanStickerImg,
            },
          ],
          subtotal: 0,
          total: 0,
          paymentStatus: "Game Reward (Paid via 1000 Coins)",
          customerNote: "Claimed through Memory Game Credits",
        }),
      });
      const data = await res.json();

      if (data.success) {
        toast.success("Reward Claimed! Check WhatsApp for details.");
        setHasClaimedReward(true);

        let waMsg = `Hello 👋\n\nI have successfully claimed my reward! 🎉\n\n*Reward*: Spiderman 6x6cm Sticker\n*Order ID*: ${generatedId}\n\n📍 *Delivery Address*:\n${addressData.fullName}, ${addressData.city}`;
        window.location.href = `https://wa.me/917080981033?text=${encodeURIComponent(waMsg)}`;
      }
    } catch (err) {
      toast.error("Failed to claim reward. Try again!");
    } finally {
      setIsClaiming(false);
    }
  };

  if (!email || isRedirecting) {
    return (
      <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#0f172a_60%)] flex items-center justify-center px-4">
        <div className="text-[#fe3d00] text-lg font-bold">Verifying access... 🎮</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#0f172a_60%)] flex items-center justify-center px-4">
        <div className="text-slate-300 text-base">Loading {currentTheme} Pack...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#0f172a_60%)] text-slate-50 px-3.5 pt-5 pb-12 lg:px-7 lg:py-9 lg:flex lg:items-center font-sans box-border">
      {/* Tiny keyframe only for staggered card deal-in animation */}
      <style>{`
        @keyframes cardDealPop {
          0% { opacity: 0; transform: translateY(18px) scale(0.85); }
          70% { opacity: 1; transform: translateY(-4px) scale(1.03); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-card-deal {
          animation: cardDealPop 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      <div className="w-full max-w-[440px] lg:max-w-[1080px] mx-auto flex flex-col lg:grid lg:grid-cols-[350px_1fr] gap-5 lg:gap-7 items-start">
        {/* LEFT SIDEBAR (Desktop) / TOP SECTION (Mobile) */}
        <div className="w-full flex flex-col gap-4 lg:sticky lg:top-6">
          {/* Header */}
          <div className="text-center lg:text-left">
            <h3 className="text-[#fe3d00] text-[26px] lg:text-[30px] font-extrabold tracking-tight m-0 mb-1.5">
              Dameeto Memory
            </h3>
            <span className="inline-block text-xs text-slate-400 bg-slate-800/85 border border-slate-700 px-3 py-1 rounded-full">
              Theme: <b className="text-white">{currentTheme}</b>
            </span>
          </div>

          {/* 🏆 LEADERBOARD BUTTON */}
          <button
            onClick={() => navigate("/leaderboard")}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-gradient-to-r from-[#fe3d00]/20 via-slate-800/90 to-slate-800/90 border border-[#fe3d00]/55 hover:border-[#fe3d00] shadow-lg hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#fe3d00] to-[#ff7b00] flex items-center justify-center text-lg shadow-md shadow-[#fe3d00]/35 shrink-0">
                🏆
              </div>
              <div>
                <div className="text-sm font-extrabold text-white flex items-center gap-1.5 leading-tight">
                  Live Leaderboard
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Check top coin holders &amp; rank
                </div>
              </div>
            </div>
            <span className="bg-slate-900/90 group-hover:bg-[#fe3d00] border border-[#fe3d00]/65 text-[#fe3d00] group-hover:text-white text-xs font-extrabold px-3 py-1.5 rounded-full transition-colors">
              {myRank ? `#${myRank} →` : "View →"}
            </span>
          </button>

          {/* REWARD BANNER */}
          <div className="bg-slate-800/70 backdrop-blur-md border border-[#fe3d00]/45 rounded-2xl p-4 text-center shadow-xl">
            <div className="mx-auto mb-2.5 w-[68px] h-[68px] rounded-xl overflow-hidden border-2 border-[#fe3d00] bg-white">
              <img
                src={spidermanStickerImg}
                alt="Spiderman Sticker"
                className="w-full h-full object-contain"
              />
            </div>

            {hasClaimedReward ? (
              <>
                <div className="text-emerald-500 font-bold text-base">🎉 Reward Claimed!</div>
                <div className="text-xs text-slate-300 mt-1">
                  You&apos;ve successfully claimed your free Spiderman sticker. Keep playing for fun! 🎮
                </div>
                <div className="text-xs mt-2.5 text-slate-400">
                  Your Wallet: <span className="text-[#fe3d00] font-bold">{userCredits} 🪙</span>
                </div>
              </>
            ) : isRewardUnlocked ? (
              <>
                <div className="text-emerald-500 font-bold text-base">🎉 Target Reached!</div>
                <div className="text-xs text-slate-300 mt-1">
                  Your FREE 6x6cm Spiderman sticker is ready for doorstep delivery! 🕷️
                </div>
                <button
                  onClick={handleClaimPhysicalStickerClick}
                  disabled={isClaiming}
                  className="mt-2.5 w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-70 text-white py-3 px-5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/30 transition cursor-pointer"
                >
                  {isClaiming ? "Processing..." : "Claim Home Delivery Now"}
                </button>
              </>
            ) : (
              <>
                <div className="text-[13px] text-slate-50 leading-snug">
                  🕷️ Reach <b>1000 🪙</b> for a FREE 6x6cm Spiderman Sticker delivered to your doorstep!
                </div>
                <div className="bg-slate-700 rounded-full h-2 w-full overflow-hidden mt-2.5">
                  <div
                    className="bg-gradient-to-r from-[#fe3d00] to-[#ff7b00] h-full transition-all duration-500 ease-in-out"
                    style={{ width: `${rewardProgress}%` }}
                  />
                </div>
                <div className="text-[11px] text-right mt-1.5 text-slate-400">
                  <span className="text-[#fe3d00] font-bold">{userCredits}</span> / 1000 🪙
                </div>

                {/* REDEEM CODE FORM */}
                <form onSubmit={handleRedeemCode} className="flex gap-2 mt-3">
                  <input
                    type="text"
                    placeholder="Have a redeem code?"
                    value={redeemCode}
                    onChange={(e) => setRedeemCode(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-700 focus:border-[#fe3d00] bg-slate-900 text-white text-xs outline-none transition"
                  />
                  <button
                    type="submit"
                    disabled={isRedeeming}
                    className="bg-[#fe3d00] hover:opacity-90 disabled:opacity-60 text-white rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer"
                  >
                    {isRedeeming ? "..." : "Apply"}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* STATS */}
          <div className="grid grid-cols-4 lg:grid-cols-2 gap-2 lg:gap-2.5">
            <div className="bg-slate-800/80 py-2.5 px-1.5 lg:p-3 rounded-xl border border-[#fe3d00]/35 text-center">
              <div className="text-[11px] text-slate-400 mb-0.5">Moves</div>
              <div className="text-sm lg:text-base font-bold text-white">{moves}</div>
            </div>
            <div className="bg-slate-800/80 py-2.5 px-1.5 lg:p-3 rounded-xl border border-[#fe3d00]/35 text-center">
              <div className="text-[11px] text-slate-400 mb-0.5">Acc</div>
              <div className="text-sm lg:text-base font-bold text-white">{accuracy}%</div>
            </div>
            <div className="bg-slate-800/80 py-2.5 px-1.5 lg:p-3 rounded-xl border border-[#fe3d00]/35 text-center">
              <div className="text-[11px] text-slate-400 mb-0.5">Time</div>
              <div className="text-sm lg:text-base font-bold text-white">{time}s</div>
            </div>
            <div className="bg-slate-800/80 py-2.5 px-1.5 lg:p-3 rounded-xl border border-[#fe3d00]/35 text-center">
              <div className="text-[11px] text-slate-400 mb-0.5">Wallet</div>
              <div className="text-sm lg:text-base font-bold text-[#fe3d00]">🪙 {userCredits}</div>
            </div>
          </div>

          {/* CONTROLS */}
          <div className="flex flex-col gap-2.5 items-center mt-1">
            {!gameStarted ? (
              <button
                onClick={handleStartGame}
                className="w-full py-3.5 px-9 rounded-full bg-gradient-to-r from-[#fe3d00] to-[#ff5e2b] text-white font-extrabold text-sm tracking-wide shadow-lg shadow-[#fe3d00]/35 hover:brightness-110 active:scale-[0.97] transition cursor-pointer"
              >
                START GAME
              </button>
            ) : (
              <button
                onClick={initializeGame}
                className="w-full py-2.5 px-5 rounded-full bg-slate-800/80 border border-slate-700 hover:border-[#fe3d00] text-slate-300 text-[13px] transition cursor-pointer"
              >
                🔄 New Group / Restart
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setShowAdmin(true)}
                className="text-slate-400 hover:text-white text-[11px] bg-transparent border border-dashed border-slate-700 px-3 py-1.5 rounded-lg cursor-pointer transition"
              >
                ⚙️ Manage Sticker Groups
              </button>
            )}
          </div>
        </div>

        {/* RIGHT GAME BOARD (Desktop) / BOTTOM BOARD (Mobile) */}
        <div
          ref={boardRef}
          className={`w-full rounded-[18px] lg:rounded-[22px] p-3.5 lg:p-5 border transition-all duration-500 ${
            gameStarted
              ? "bg-slate-800/55 border-[#fe3d00]/45 shadow-2xl shadow-[#fe3d00]/10"
              : "bg-slate-800/40 border-slate-400/15 opacity-80"
          }`}
        >
          <div className="grid grid-cols-4 lg:grid-cols-6 gap-2 lg:gap-3 w-full">
            {cards.map((card, index) => {
              const isFlipped = flippedCards.includes(card.id) || solved.includes(card.id);
              const isSolved = solved.includes(card.id);

              return (
                <div
                  key={`${card.id}-${gameStarted}`}
                  onClick={() => handleClick(card.id)}
                  style={{
                    perspective: "1000px",
                    animationDelay: gameStarted ? `${index * 35}ms` : "0ms",
                  }}
                  className={`cursor-pointer select-none transition-transform duration-200 ${
                    gameStarted ? "animate-card-deal hover:-translate-y-1 active:scale-95" : ""
                  }`}
                >
                  <div
                    className="aspect-square relative transition-transform duration-[450ms] ease-out"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* Card Back */}
                    <div
                      className="absolute inset-0 rounded-[10px] flex items-center justify-center bg-gradient-to-br from-[#fe3d00] to-[#d93200] text-white text-[22px] lg:text-[26px] font-extrabold border-2 border-slate-800 shadow-inner"
                      style={{ backfaceVisibility: "hidden" }}
                    >
                      ?
                    </div>

                    {/* Card Front */}
                    <div
                      className={`absolute inset-0 rounded-[10px] flex items-center justify-center bg-white overflow-hidden border-2 transition-shadow duration-300 ${
                        isSolved
                          ? "border-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.65)]"
                          : "border-[#fe3d00]"
                      }`}
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      <img
                        src={card.imgUrl}
                        alt="sticker"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ADMIN & ADDRESS MODALS */}
      {showAdmin && <StickerAdmin onClose={() => setShowAdmin(false)} API_BASE_URL={API_BASE_URL} />}
      <AddressModal
        show={showAddressModal}
        handleClose={() => setShowAddressModal(false)}
        handleSave={handleAddressSaveForReward}
      />

      {/* VICTORY MODAL */}
      {gameFinished && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 p-7 rounded-[20px] border-2 border-[#fe3d00] text-center w-full max-w-[340px] shadow-2xl">
            <div className="text-[50px] mb-2">🏆</div>
            <h2 className="text-[#fe3d00] text-2xl font-extrabold m-0">Victory!</h2>
            <p className="text-slate-400 text-sm mt-1">{currentTheme} Pack Cleared</p>
            <hr className="border-slate-700 my-4" />
            <div className="mb-5 space-y-1 text-sm">
              <p>
                Accuracy: <b className="text-white">{accuracy}%</b>
              </p>
              <p>
                Time: <b className="text-white">{time}s</b>
              </p>
              <h3 className="text-lg font-bold text-white pt-2">
                You Won: <span className="text-[#fe3d00]">🪙 {calculatedCredits}</span>
              </h3>
            </div>
            <button
              onClick={claimCredits}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#fe3d00] to-[#ff5e2b] text-white font-extrabold text-sm shadow-lg shadow-[#fe3d00]/35 active:scale-[0.98] transition cursor-pointer"
            >
              CLAIM &amp; SAVE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryGame;