import Link from "next/link";
import { redirect } from "next/navigation";
import Player from "../../components/Player";

export const dynamic = "force-dynamic";

export default async function WatchPage({ searchParams }) {
  const { f } = await searchParams;
  if (!f || typeof f !== "string") redirect("/");

  const title = f
    .split("/")
    .pop()
    .replace(/\.[^.]+$/, "")
    .replace(/[._]+/g, " ")
    .trim();

  return (
    <main className="page">
      <header className="top">
        <Link href="/" className="back">&larr; Movies</Link>
      </header>
      <h2 className="watch-title">{title}</h2>
      <Player fileKey={f} />
    </main>
  );
}
