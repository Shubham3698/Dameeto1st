import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const Leaderboard = () => {
  const navigate = useNavigate();
  const API_BASE_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:3000"
      : "https://serdeptry1st.onrender.com";

  const email = localStorage.getItem("userEmail");
  const userName = localStorage.getItem("userName") || "Gamer";

  const [leaderboard, setLeaderboard] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [myCredits, setMyCredits] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [lbRes, creditRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/leaderboard?email=${encodeURIComponent(email || "")}`),
        email ? fetch(`${API_BASE_URL}/api/user-credits/${email}`) : Promise.resolve(null),
      ]);

      const lbData = await lbRes.json();
      if (lbData.success) {
        setLeaderboard(lbData.leaderboard || []);
        setMyRank(lbData.myRank || null);
      }

      if (creditRes) {
        const creditData = await creditRes.json();
        if (creditData.success) setMyCredits(creditData.credits || 0);
      }
    } catch (err) {
      console.error("Leaderboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, email]);

  useEffect(() => {
    fetchLeaderboardData();
  }, [fetchLeaderboardData]);

  const getInitial = (name = "G") => name.trim().charAt(0).toUpperCase();
  const hasPodium = leaderboard.length >= 3;
  const podiumList = hasPodium ? [leaderboard[1], leaderboard[0], leaderboard[2]] : [];
  const tableList = hasPodium ? leaderboard.slice(3) : leaderboard;

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top_right,#1e293b_0%,#0f172a_65%)] text-slate-50 px-4 pt-5 pb-28 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-[#fe3d00] text-slate-200 text-xs font-bold transition cursor-pointer"
          >
            ← Back to Game
          </button>
          <button
            onClick={fetchLeaderboardData}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-[#fe3d00] text-slate-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Title */}
        <div className="text-center mb-7">
          <div className="inline-block px-3 py-1 rounded-full bg-[#fe3d00]/15 border border-[#fe3d00]/40 text-[#fe3d00] text-[11px] font-bold uppercase tracking-wider mb-2">
            Dameeto Coin Arena
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight m-0">
            🏆 Live Leaderboard
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1.5">
            Play Dameeto Memory, earn coins, and climb to #1
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            Loading rankings... ⏳
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="py-20 text-center bg-slate-800/50 border border-slate-700/70 rounded-2xl">
            <p className="text-slate-300 text-sm">Abhi koi player board par nahi hai.</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#fe3d00] text-white text-xs font-bold cursor-pointer"
            >
              Play Now & Claim #1 🚀
            </button>
          </div>
        ) : (
          <>
            {/* 🥇🥈🥉 TOP 3 PODIUM */}
            {hasPodium && (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end mb-6 pt-3">
                {podiumList.map((player) => {
                  const isFirst = player.rank === 1;
                  const isSecond = player.rank === 2;
                  const isMe = player.email === email;

                  return (
                    <div
                      key={player.email}
                      className={`rounded-2xl px-2 sm:px-4 text-center flex flex-col items-center border transition ${
                        isFirst
                          ? "py-5 sm:py-6 border-yellow-400 bg-gradient-to-b from-yellow-400/20 to-slate-800/90 shadow-xl shadow-yellow-400/10"
                          : isSecond
                          ? "py-3.5 sm:py-4 border-slate-300/60 bg-slate-800/80"
                          : "py-3.5 sm:py-4 border-orange-400/60 bg-slate-800/80"
                      }`}
                    >
                      <div className="text-xl sm:text-2xl mb-1.5">
                        {isFirst ? "👑" : isSecond ? "🥈" : "🥉"}
                      </div>
                      <div
                        className={`rounded-full flex items-center justify-center font-extrabold text-slate-900 mb-2 ${
                          isFirst
                            ? "w-14 h-14 text-xl bg-gradient-to-br from-yellow-300 to-yellow-500"
                            : isSecond
                            ? "w-11 h-11 text-base bg-gradient-to-br from-slate-200 to-slate-400"
                            : "w-11 h-11 text-base bg-gradient-to-br from-orange-300 to-orange-500"
                        }`}
                      >
                        {getInitial(player.name)}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white max-w-full truncate px-1">
                        {player.name} {isMe && "(You)"}
                      </div>
                      <div className="mt-2 text-xs font-extrabold text-[#fe3d00] bg-slate-900/90 px-3 py-1 rounded-full">
                        🪙 {player.credits}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 📋 RANKING LIST */}
            <div className="bg-slate-800/45 border border-slate-700/60 rounded-2xl p-3 sm:p-4 space-y-2.5">
              {tableList.map((player) => {
                const isMe = player.email === email;
                const rankBadge =
                  player.rank === 1
                    ? "🥇"
                    : player.rank === 2
                    ? "🥈"
                    : player.rank === 3
                    ? "🥉"
                    : `#${player.rank}`;

                return (
                  <div
                    key={player.email}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition ${
                      isMe
                        ? "border-[#fe3d00] bg-[#fe3d00]/15"
                        : "border-slate-700/70 bg-slate-800/75 hover:border-slate-600"
                    }`}
                  >
                    <span className="w-9 font-extrabold text-slate-400 text-center">
                      {rankBadge}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {getInitial(player.name)}
                    </div>
                    <span className="flex-1 font-semibold text-slate-100 truncate">
                      {player.name}{" "}
                      {isMe && (
                        <span className="text-[10px] font-bold bg-[#fe3d00] text-white px-2 py-0.5 rounded-full ml-1.5">
                          YOU
                        </span>
                      )}
                    </span>
                    <span className="font-extrabold text-[#fe3d00] shrink-0">
                      🪙 {player.credits}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* 📌 STICKY BOTTOM BAR: YOUR RANK */}
      {email && (
        <div className="fixed bottom-0 inset-x-0 bg-slate-950/95 backdrop-blur-md border-t border-[#fe3d00]/45 px-4 py-3 z-40">
          <div className="w-full max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="bg-[#fe3d00] text-white text-xs font-extrabold px-3 py-1.5 rounded-lg">
                {myRank ? `#${myRank}` : "--"}
              </span>
              <div>
                <div className="text-sm font-bold text-white leading-tight">
                  {userName} <span className="text-slate-400 font-normal">(You)</span>
                </div>
                <div className="text-[11px] text-slate-400">Your Current Position</div>
              </div>
            </div>
            <div className="text-base font-extrabold text-[#fe3d00]">🪙 {myCredits}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;