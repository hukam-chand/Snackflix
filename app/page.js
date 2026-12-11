import Link from "next/link";
import { listMovies } from "../lib/r2";

export const dynamic = "force-dynamic";

function prettyTitle(key) {
  const name = key.split("/").pop().replace(/\.[^.]+$/, "");
  return name.replace(/[._]+/g, " ").trim();
}

function prettySize(bytes) {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  return `${Math.round(bytes / 1e6)} MB`;
}

export default async function Home() {
  let movies = [];
  let error = null;

  try {
    movies = await listMovies();
  } catch (err) {
    error = err?.message || "Could not read the bucket";
  }

  return (
    <main className="page">
      <header className="top">
        <h1>My Movies</h1>
      </header>

      {error && (
        <div className="card">
          <p className="error">Could not load movies: {error}</p>
          <p className="muted">
            Check the R2 environment variables in your Vercel project settings.
          </p>
        </div>
      )}

      {!error && movies.length === 0 && (
        <div className="card">
          <p>No movies found in the bucket yet.</p>
          <p className="muted">Upload an MP4 file to your R2 bucket, then refresh.</p>
        </div>
      )}

      <ul className="list">
        {movies.map((m) => (
          <li key={m.key}>
            <Link href={`/watch?f=${encodeURIComponent(m.key)}`} className="card movie">
              <span className="play" aria-hidden="true">&#9654;</span>
              <span className="info">
                <span className="title">{prettyTitle(m.key)}</span>
                <span className="muted small">
                  {prettySize(m.size)}
                  {!m.playable && " · may not play on every phone"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
