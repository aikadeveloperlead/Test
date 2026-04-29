"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type SessionMode = "FULL" | "FULL_PTT" | "LITE";

export default function Home() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [manualMode, setManualMode] = useState<SessionMode>("FULL");

  const proceedToSession = (token: string, mode: SessionMode) => {
    // Store token and mode in sessionStorage for hydration/survival across reloads
    sessionStorage.setItem("liveavatar_session", JSON.stringify({ token, mode }));
    router.push("/session");
  };

  const handleStartFullSession = async (pushToTalk: boolean = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/start-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pushToTalk }),
      });
      if (!res.ok) {
        const error = await res.json();
        console.error("Failed to start full session", error);
        setError(error.error || "Failed to start session");
        return;
      }
      const { session_token } = await res.json();
      proceedToSession(session_token, pushToTalk ? "FULL_PTT" : "FULL");
    } catch (error: unknown) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartLiteSession = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/start-lite-session", {
        method: "POST",
      });
      if (!res.ok) {
        const error = await res.json();
        setError(error.error || "Failed to start lite session");
        return;
      }
      const { session_token } = await res.json();
      proceedToSession(session_token, "LITE");
    } catch (error: unknown) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartWithToken = () => {
    const trimmed = manualToken.trim();
    if (!trimmed) {
      setError("Please enter a session token.");
      return;
    }
    proceedToSession(trimmed, manualMode);
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-zinc-950 p-6">
      <div className="w-full max-w-md flex flex-col items-center gap-8 p-10 rounded-2xl bg-zinc-900/50 border border-white/5 shadow-2xl backdrop-blur-xl">
        <div className="text-center">
          <h1 className="text-3xl font-light text-zinc-100 tracking-wide mb-2">
            LiveAvatar<span className="font-semibold text-emerald-400">.</span>
          </h1>
          <p className="text-xs text-zinc-400 uppercase tracking-widest">
            Control Center
          </p>
        </div>

        {error && (
          <div className="w-full px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <div className="w-full flex flex-col gap-3">
          <button
            onClick={() => handleStartFullSession(false)}
            disabled={loading}
            className="w-full px-6 py-3 rounded-xl bg-zinc-800 text-zinc-200 font-medium text-sm border border-zinc-700/50 hover:bg-zinc-700 hover:text-white hover:border-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Initializing..." : "Start Full Session"}
          </button>
          <button
            onClick={() => handleStartFullSession(true)}
            disabled={loading}
            className="w-full px-6 py-3 rounded-xl bg-zinc-800 text-zinc-200 font-medium text-sm border border-zinc-700/50 hover:bg-zinc-700 hover:text-white hover:border-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Initializing..." : "Start Push-to-Talk"}
          </button>
          <button
            onClick={handleStartLiteSession}
            disabled={loading}
            className="w-full px-6 py-3 rounded-xl bg-zinc-800 text-zinc-200 font-medium text-sm border border-zinc-700/50 hover:bg-zinc-700 hover:text-white hover:border-zinc-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Initializing..." : "Start Lite Session"}
          </button>
        </div>

        <div className="w-full flex flex-col items-center gap-4 pt-6 border-t border-zinc-800/50">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
            Manual Connection
          </span>
          <input
            type="text"
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="Enter session token..."
            className="w-full px-4 py-3 rounded-xl bg-zinc-950/50 text-zinc-200 text-sm border border-zinc-800 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 placeholder-zinc-600 transition-all"
          />
          <div className="w-full flex gap-3">
            <select
              value={manualMode}
              onChange={(e) => setManualMode(e.target.value as SessionMode)}
              className="flex-1 px-4 py-3 rounded-xl bg-zinc-950/50 text-zinc-200 text-sm border border-zinc-800 focus:outline-none focus:border-emerald-500/50 transition-all appearance-none"
            >
              <option value="FULL">Full Mode</option>
              <option value="FULL_PTT">Push To Talk</option>
              <option value="LITE">Lite Mode</option>
            </select>
            <button
              onClick={handleStartWithToken}
              className="px-6 py-3 rounded-xl bg-emerald-500/10 text-emerald-400 font-medium text-sm border border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all"
            >
              Connect
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
