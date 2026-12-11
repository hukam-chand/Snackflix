"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export default function Player({ fileKey }) {
  const videoRef = useRef(null);
  const lastSave = useRef(0);
  const retried = useRef(false);
  const wakeLock = useRef(null);

  const [src, setSrc] = useState(null);
  const [error, setError] = useState("");
  const [rate, setRate] = useState(1);

  const storeKey = `pos:${fileKey}`;

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch(`/api/sign?key=${encodeURIComponent(fileKey)}`);
      if (!res.ok) throw new Error("Could not get the movie link");
      const data = await res.json();
      setSrc(data.url);
    } catch (e) {
      setError(e.message || "Could not load the movie");
    }
  }, [fileKey]);

  useEffect(() => {
    load();
  }, [load]);

  // Resume where you stopped last time.
  function onLoadedMetadata() {
    const v = videoRef.current;
    if (!v) return;
    try {
      const saved = parseFloat(localStorage.getItem(storeKey));
      if (saved > 5 && saved < v.duration - 10) v.currentTime = saved;
    } catch {}
  }

  function onTimeUpdate() {
    const v = videoRef.current;
    const now = Date.now();
    if (!v || now - lastSave.current < 5000) return;
    lastSave.current = now;
    try {
      localStorage.setItem(storeKey, String(v.currentTime));
    } catch {}
  }

  function onEnded() {
    try {
      localStorage.removeItem(storeKey);
    } catch {}
    releaseWakeLock();
  }

  // If the temporary link expired mid-movie, fetch a fresh one once.
  function onError() {
    if (!retried.current) {
      retried.current = true;
      load();
    } else {
      setError(
        "This file could not be played. MP4 with H.264 video and AAC audio works best on phones."
      );
    }
  }

  // Keep the phone screen on while playing.
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator && !wakeLock.current) {
        wakeLock.current = await navigator.wakeLock.request("screen");
        wakeLock.current.addEventListener("release", () => {
          wakeLock.current = null;
        });
      }
    } catch {}
  }

  function releaseWakeLock() {
    try {
      wakeLock.current?.release();
    } catch {}
    wakeLock.current = null;
  }

  useEffect(() => releaseWakeLock, []);

  function skip(seconds) {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || Infinity, v.currentTime + seconds));
  }

  function changeRate(e) {
    const value = parseFloat(e.target.value);
    setRate(value);
    if (videoRef.current) videoRef.current.playbackRate = value;
  }

  return (
    <div className="player">
      <div className="frame">
        {src && !error && (
          <video
            ref={videoRef}
            src={src}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={onTimeUpdate}
            onPlay={requestWakeLock}
            onPause={releaseWakeLock}
            onEnded={onEnded}
            onError={onError}
          />
        )}
        {!src && !error && <p className="muted pad">Loading movie...</p>}
        {error && (
          <div className="pad">
            <p className="error">{error}</p>
            <button
              type="button"
              onClick={() => {
                retried.current = false;
                load();
              }}
            >
              Try again
            </button>
          </div>
        )}
      </div>

      {src && !error && (
        <div className="controls">
          <button type="button" onClick={() => skip(-10)}>&minus;10s</button>
          <button type="button" onClick={() => skip(10)}>+10s</button>
          <label className="speed">
            Speed
            <select value={rate} onChange={changeRate}>
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s}x
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
