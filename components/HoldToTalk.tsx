"use client";

import { useRef, useState } from "react";
import { Recorder, stopVoice, unlockAudio } from "@/lib/client/voice";

type Props = {
  label: string;
  busy?: boolean;
  onClip: (clip: Blob, ms: number) => void;
  onError: (message: string) => void;
  className?: string;
};

// Hold to speak, let go to send. Easier than tap-to-start for shaky hands and noisy rooms.
export function HoldToTalk({ label, busy, onClip, onError, className = "" }: Props) {
  const rec = useRef<Recorder | null>(null);
  const started = useRef(0);
  const [live, setLive] = useState(false);

  async function down(e: React.PointerEvent) {
    if (busy || live) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    unlockAudio();
    stopVoice();
    try {
      rec.current = new Recorder();
      started.current = Date.now();
      setLive(true);
      await rec.current.start();
    } catch {
      setLive(false);
      onError("Allow the microphone to ask out loud.");
    }
  }

  async function up() {
    if (!live || !rec.current) return;
    setLive(false);
    const clip = await rec.current.stop();
    rec.current = null;
    const ms = Date.now() - started.current;
    if (ms < 500) return onError("Hold the button while you speak.");
    onClip(clip, ms);
  }

  return (
    <button
      type="button"
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
      disabled={busy}
      className={`relative flex touch-none select-none items-center gap-2 rounded-full px-5 py-3 font-medium transition ${
        live ? "scale-105 bg-maroon text-paper" : "bg-ink text-paper hover:bg-maroon"
      } disabled:opacity-50 ${className}`}
    >
      <span className={`relative flex h-3 w-3 items-center justify-center`}>
        {live && <span className="absolute h-6 w-6 animate-ping rounded-full bg-saffron/60" />}
        <span className={`h-3 w-3 rounded-full ${live ? "bg-saffron" : "bg-paper/80"}`} />
      </span>
      {busy ? "Thinking…" : live ? "Listening… let go to send" : label}
    </button>
  );
}
