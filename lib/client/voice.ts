// One audio element for the whole app, so iPhones allow playback after the first tap.
let el: HTMLAudioElement | null = null;
let settle: (() => void) | null = null;
const cache = new Map<string, string>();
const blobs = new Map<string, Blob>();

function player() {
  if (!el) {
    el = new Audio();
    el.preload = "auto";
  }
  return el;
}

export function unlockAudio() {
  const a = player();
  if (a.src) return;
  a.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  a.play().catch(() => {});
}

export async function fetchSpeech(text: string, lang: string, pace = 1): Promise<string> {
  const key = `${lang}|${pace}|${text}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const res = await fetch("/api/speak", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, lang, pace }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error ?? "Could not read that aloud.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  cache.set(key, url);
  blobs.set(key, blob);
  return url;
}

// The same speech as raw audio, for saving or sharing.
export async function speechFile(text: string, lang: string, pace = 1): Promise<Blob> {
  await fetchSpeech(text, lang, pace);
  return blobs.get(`${lang}|${pace}|${text}`)!;
}

// Plays a clip and resolves when it ends or is stopped.
export function play(url: string): Promise<void> {
  stopVoice();
  const a = player();
  return new Promise((resolve) => {
    settle = resolve;
    const done = () => {
      a.onended = a.onerror = null;
      if (settle === resolve) settle = null;
      resolve();
    };
    a.onended = done;
    a.onerror = done;
    a.src = url;
    a.play().catch(done);
  });
}

export async function say(text: string, lang: string, pace = 1) {
  await play(await fetchSpeech(text, lang, pace));
}

export function stopVoice() {
  if (el) el.pause();
  const s = settle;
  settle = null;
  s?.();
}

// Records from the microphone while a button is held.
export class Recorder {
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private stream: MediaStream | null = null;

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
    this.rec = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined);
    this.chunks = [];
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start();
  }

  stop(): Promise<Blob> {
    return new Promise((resolve) => {
      const rec = this.rec;
      if (!rec || rec.state === "inactive") return resolve(new Blob());
      rec.onstop = () => {
        this.stream?.getTracks().forEach((t) => t.stop());
        resolve(new Blob(this.chunks, { type: rec.mimeType || "audio/webm" }));
      };
      rec.stop();
    });
  }
}

export async function transcribe(clip: Blob, lang: string): Promise<string> {
  const form = new FormData();
  const ext = clip.type.includes("mp4") ? "m4a" : "webm";
  form.append("audio", new File([clip], `clip.${ext}`, { type: clip.type.split(";")[0] }));
  form.append("lang", lang);
  const res = await fetch("/api/listen", { method: "POST", body: form });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? "Could not hear that.");
  return data.text as string;
}
