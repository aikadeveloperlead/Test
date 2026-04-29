"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  LiveAvatarContextProvider,
  useSession,
  useTextChat,
  useVoiceChat,
  useChatHistory,
  useMicrophoneDevices,
} from "../liveavatar";
import { SessionState, VoiceChatConfig } from "@heygen/liveavatar-web-sdk";
import { useAvatarActions } from "../liveavatar/useAvatarActions";
import type { SessionMode } from "../../app/page";

const StatusDot: React.FC<{ active: boolean; label: string }> = ({
  active,
  label,
}) => (
  <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium tracking-wide">
    <div
      className={`w-1.5 h-1.5 rounded-full ${active ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-zinc-700"}`}
    />
    {label}
  </div>
);

const ActionButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md";
  children: React.ReactNode;
}> = ({ onClick, disabled, variant = "secondary", size = "md", children }) => {
  const base =
    "font-medium rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed";
  const sizes = {
    sm: "px-4 py-2 text-xs uppercase tracking-wider",
    md: "px-5 py-2.5 text-sm",
  };
  const variants = {
    primary: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40",
    secondary:
      "bg-zinc-800/50 text-zinc-300 border border-zinc-700/50 hover:bg-zinc-700 hover:text-white",
    danger:
      "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]}`}
    >
      {children}
    </button>
  );
};

const LiveAvatarSessionComponent: React.FC<{
  mode: SessionMode;
  onSessionStopped: () => void;
  hasVoiceChat: boolean;
}> = ({ mode, onSessionStopped, hasVoiceChat }) => {
  const [message, setMessage] = useState("");
  const {
    sessionState,
    isStreamReady,
    startSession,
    stopSession,
    connectionQuality,
    keepAlive,
    attachElement,
  } = useSession();
  const {
    isAvatarTalking,
    isUserTalking,
    isMuted,
    isActive,
    isLoading,
    start,
    stop,
    mute,
    unmute,
    startPushToTalk,
    stopPushToTalk,
    error: voiceChatError,
  } = useVoiceChat();

  const { devices, selectedDeviceId, selectDevice } = useMicrophoneDevices();

  const avatarActionsMode = mode === "FULL_PTT" ? "FULL" : mode;
  const { interrupt, repeat, startListening, stopListening } =
    useAvatarActions(avatarActionsMode);

  const textChatMode = mode === "FULL_PTT" ? "FULL" : mode;
  const { sendMessage } = useTextChat(textChatMode);
  const chatMessages = useChatHistory();
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [videoHeight, setVideoHeight] = useState<number>(0);

  useEffect(() => {
    if (sessionState === SessionState.DISCONNECTED) {
      onSessionStopped();
    }
  }, [sessionState, onSessionStopped]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setVideoHeight(entry.contentRect.height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isStreamReady]);

  useEffect(() => {
    if (isStreamReady && videoRef.current) {
      attachElement(videoRef.current);
    }
  }, [attachElement, isStreamReady]);

  useEffect(() => {
    if (sessionState === SessionState.INACTIVE) {
      startSession();
    }
  }, [startSession, sessionState]);

  const qualityColor =
    connectionQuality === "GOOD"
      ? "text-emerald-400"
      : connectionQuality === "BAD"
        ? "text-red-400"
        : "text-zinc-500";

  return (
    <div className="w-full h-full flex flex-col items-center p-4 sm:p-8 bg-zinc-950 font-sans">
      <div className="w-full max-w-7xl flex flex-col lg:flex-row gap-6">
        
        {/* Video Area */}
        <div className="flex-1 relative overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col items-center justify-center min-h-[500px]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className={`w-full h-full object-cover transition-opacity duration-700 ${
              sessionState === SessionState.CONNECTED
                ? "opacity-100"
                : "opacity-0"
            }`}
          />
          {sessionState !== SessionState.CONNECTED && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm z-10">
              <div className="w-12 h-12 rounded-full border-2 border-zinc-800 border-t-emerald-500 animate-spin mb-4"></div>
              <p className="text-zinc-400 text-sm tracking-widest uppercase font-medium">
                Establishing Link
              </p>
            </div>
          )}

          {/* Status Overlay Top */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-950/60 border border-zinc-800/50 backdrop-blur-md">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${
                    sessionState === SessionState.CONNECTED
                      ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                      : sessionState === SessionState.CONNECTING
                        ? "bg-yellow-400 animate-pulse"
                        : "bg-zinc-600"
                  }`}
                />
                <span className="text-[10px] text-zinc-300 font-semibold uppercase tracking-widest">
                  SYS: {sessionState}
                </span>
              </div>
              <div className={`flex items-center px-3 py-1.5 rounded-lg bg-zinc-950/60 border border-zinc-800/50 backdrop-blur-md text-[10px] font-semibold uppercase tracking-widest ${qualityColor}`}>
                NET: {connectionQuality || "UNKNOWN"}
              </div>
            </div>
          </div>

          {/* Status Overlay Bottom */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <div className="flex flex-col gap-2 pointer-events-none">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border backdrop-blur-md transition-all duration-300 ${
                  isAvatarTalking
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-zinc-950/60 border-zinc-800/50 text-zinc-500"
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full transition-colors ${isAvatarTalking ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-zinc-700"}`} />
                <span className="text-[10px] font-semibold uppercase tracking-widest">Avatar Active</span>
              </div>
              {(mode === "FULL" || mode === "FULL_PTT") && (
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border backdrop-blur-md transition-all duration-300 ${
                    isUserTalking
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-zinc-950/60 border-zinc-800/50 text-zinc-500"
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full transition-colors ${isUserTalking ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-zinc-700"}`} />
                  <span className="text-[10px] font-semibold uppercase tracking-widest">Mic Active</span>
                </div>
              )}
            </div>

            <button
              className="px-4 py-2 text-[10px] font-bold tracking-widest uppercase rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50 backdrop-blur-md transition-all"
              onClick={() => stopSession()}
            >
              Terminate
            </button>
          </div>
        </div>

        {/* Chat / Terminal Area */}
        {(mode === "FULL" || mode === "FULL_PTT") && (
          <div
            className="w-full lg:w-[400px] shrink-0 overflow-hidden border border-zinc-800 rounded-2xl bg-zinc-900/50 flex flex-col backdrop-blur-xl"
            style={{ height: videoHeight > 0 ? videoHeight : 500 }}
          >
            <div className="px-5 py-4 border-b border-zinc-800/50 shrink-0 bg-zinc-900/80">
              <p className="font-semibold text-xs tracking-widest uppercase text-zinc-300">Terminal Log</p>
            </div>
            <div
              className="flex-1 overflow-y-auto p-4 flex flex-col gap-3"
              style={{ scrollbarWidth: "none" }}
            >
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full opacity-30">
                  <span className="text-zinc-500 text-xs font-mono uppercase tracking-widest">Awaiting Input...</span>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-xl text-sm border backdrop-blur-sm ${
                      msg.sender === "user"
                        ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-100 rounded-tr-sm"
                        : "bg-zinc-800/50 border-zinc-700/50 text-zinc-300 rounded-tl-sm"
                    }`}
                  >
                    <span className="font-semibold text-[9px] uppercase tracking-widest opacity-50 block mb-1">
                      {msg.sender === "user" ? "USER" : "SYSTEM"}
                    </span>
                    <p className="leading-relaxed font-mono text-xs">{msg.message}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            
            {/* Input Area */}
            <div className="shrink-0 px-4 py-4 border-t border-zinc-800/50 flex flex-col gap-3 bg-zinc-900/80">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && message.trim()) {
                    sendMessage(message);
                    setMessage("");
                  }
                }}
                placeholder="Enter command..."
                className="w-full px-4 py-3 rounded-xl bg-zinc-950/50 text-zinc-200 text-xs font-mono border border-zinc-800 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 placeholder-zinc-600 transition-all"
              />
              <div className="flex items-center gap-2">
                <ActionButton
                  onClick={() => {
                    sendMessage(message);
                    setMessage("");
                  }}
                  variant="primary"
                  size="sm"
                >
                  Execute
                </ActionButton>
                <ActionButton
                  onClick={() => {
                    repeat(message);
                    setMessage("");
                  }}
                  size="sm"
                >
                  Echo
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control Panel */}
      <div className="w-full max-w-7xl mt-6 p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-3">
          
          {voiceChatError && (
            <div className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium tracking-wide">
              ERR: {voiceChatError}
            </div>
          )}

          {hasVoiceChat && devices.length > 1 && (
            <div className="flex items-center gap-2 mr-4">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold">Audio In</label>
              <select
                value={selectedDeviceId ?? ""}
                onChange={(e) => selectDevice(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs border border-zinc-700/50 focus:outline-none focus:border-emerald-500/50 transition-all appearance-none"
              >
                {devices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === "FULL" && (
            <>
              <StatusDot active={isActive} label="MIC_STREAM" />
              <div className="h-4 w-px bg-zinc-800 mx-1"></div>
              <ActionButton
                onClick={() => (isActive ? stop() : start())}
                disabled={isLoading}
                variant={isActive ? "danger" : "primary"}
                size="sm"
              >
                {isLoading ? "INIT..." : isActive ? "HALT MIC" : "START MIC"}
              </ActionButton>
              {isActive && (
                <ActionButton
                  onClick={() => (isMuted ? unmute() : mute())}
                  size="sm"
                  variant={isMuted ? "primary" : "secondary"}
                >
                  {isMuted ? "UNMUTE" : "MUTE"}
                </ActionButton>
              )}
            </>
          )}

          {mode === "FULL_PTT" && (
            <>
              <ActionButton
                onClick={() => {
                  startListening();
                  startPushToTalk();
                }}
                variant="primary"
                size="sm"
              >
                HOLD TO TX
              </ActionButton>
              <ActionButton
                onClick={() => {
                  stopPushToTalk();
                  stopListening();
                }}
                size="sm"
              >
                RELEASE
              </ActionButton>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ActionButton onClick={startListening} size="sm">
            FORCE LISTEN
          </ActionButton>
          <ActionButton onClick={stopListening} size="sm">
            HALT LISTEN
          </ActionButton>
          <ActionButton onClick={interrupt} size="sm">
            INTERRUPT
          </ActionButton>
          <ActionButton onClick={keepAlive} size="sm">
            PING
          </ActionButton>
        </div>

        {mode === "LITE" && (
          <div className="w-full md:w-auto flex items-center gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && message.trim()) {
                  sendMessage(message);
                  setMessage("");
                }
              }}
              placeholder="System prompt..."
              className="w-full md:w-[300px] px-4 py-2 rounded-lg bg-zinc-950/50 text-zinc-200 text-xs font-mono border border-zinc-800 focus:outline-none focus:border-emerald-500/50 transition-all"
            />
            <ActionButton
              onClick={() => {
                sendMessage(message);
                setMessage("");
              }}
              variant="primary"
              size="sm"
            >
              EXEC
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
};

export const LiveAvatarSession: React.FC<{
  mode: SessionMode;
  sessionAccessToken: string;
  onSessionStopped: () => void;
  voiceChatConfig?: boolean | VoiceChatConfig;
}> = ({
  mode,
  sessionAccessToken,
  onSessionStopped,
  voiceChatConfig = true,
}) => {
  return (
    <LiveAvatarContextProvider
      sessionAccessToken={sessionAccessToken}
      voiceChatConfig={voiceChatConfig}
    >
      <LiveAvatarSessionComponent
        mode={mode}
        onSessionStopped={onSessionStopped}
        hasVoiceChat={!!voiceChatConfig}
      />
    </LiveAvatarContextProvider>
  );
};
