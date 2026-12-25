"use client";

import { useEffect, useState } from "react";
import { DAY, dayKey, loadLog, streak, type Day } from "@/lib/client/store";

const GOAL = 10; // pages a day

// Streak, pages today against the daily goal, and read-along speed over the last seven days.
export function ReadingStats() {
  const [log, setLog] = useState<Record<string, Day> | null>(null);
  const [today, setToday] = useState(0);
  useEffect(() => {
    loadLog().then((l) => {
      setLog(l);
      setToday(Date.now());
    });
  }, []);
  if (!log || !today) return null;

  const days = Array.from({ length: 7 }, (_, i) => {
    const t = today - (6 - i) * DAY;
    const d = log[dayKey(t)];
    return { wpm: d?.wpm.length ? Math.max(...d.wpm) : 0 };
  });
  const top = Math.max(40, ...days.map((d) => d.wpm));
  const pages = log[dayKey(today)]?.pages ?? 0;
  const run = streak(log);
  const recent = days.filter((d) => d.wpm);

  return (
    <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10">
      <div className="bg-paper p-4">
        <p className="label text-ink/45">Streak</p>
        <p className="display mt-2 text-4xl">{run}</p>
        <p className="text-xs text-ink/55">{run === 1 ? "day" : "days"} in a row</p>
      </div>
      <div className="bg-paper p-4">
        <p className="label text-ink/45">Today</p>
        <p className="display mt-2 text-4xl">
          {pages}
          <span className="text-xl text-ink/35">/{GOAL}</span>
        </p>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full bg-maroon" style={{ width: `${Math.min(100, (pages / GOAL) * 100)}%` }} />
        </div>
      </div>
      <div className="bg-paper p-4">
        <p className="label text-ink/45">Words / min</p>
        <div className="mt-2 flex h-10 items-end gap-1" aria-label="Best read-along speed for each of the last seven days">
          {days.map((d, i) => (
            <div key={i} className={`flex-1 rounded-sm ${d.wpm ? "bg-saffron" : "bg-ink/10"}`} style={{ height: `${Math.max(6, (d.wpm / top) * 100)}%` }} title={d.wpm ? `${d.wpm}` : ""} />
          ))}
        </div>
        <p className="mt-1 text-xs text-ink/55">{recent.length ? `best ${recent[recent.length - 1].wpm} recently` : "read along to start"}</p>
      </div>
    </div>
  );
}
