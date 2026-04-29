"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LiveAvatarSession } from "../../src/components/LiveAvatarSession";
import { SessionInteractivityMode } from "@heygen/liveavatar-web-sdk";
import type { SessionMode } from "../page";

export default function SessionPage() {
  const router = useRouter();
  const [sessionData, setSessionData] = useState<{ token: string; mode: SessionMode } | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const data = sessionStorage.getItem("liveavatar_session");
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (parsed.token) {
          setSessionData(parsed);
        } else {
          router.replace("/");
        }
      } catch (e) {
        router.replace("/");
      }
    } else {
      router.replace("/");
    }
  }, [router]);

  const onSessionStopped = () => {
    sessionStorage.removeItem("liveavatar_session");
    router.replace("/");
  };

  const voiceChatConfig = useMemo(() => {
    if (!sessionData) return true;
    if (sessionData.mode === "FULL_PTT") {
      return {
        mode: SessionInteractivityMode.PUSH_TO_TALK,
      };
    }
    return true;
  }, [sessionData]);

  if (!isClient || !sessionData) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
          <span className="text-zinc-500 text-sm tracking-widest uppercase">Initializing...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-zinc-950 flex flex-col">
      <LiveAvatarSession
        mode={sessionData.mode}
        sessionAccessToken={sessionData.token}
        voiceChatConfig={voiceChatConfig}
        onSessionStopped={onSessionStopped}
      />
    </div>
  );
}
