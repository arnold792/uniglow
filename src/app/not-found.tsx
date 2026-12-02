import Link from "next/link";
export default function NotFound() {
  return (
    <main className="container empty-state">
      <h1>A little off the beauty path.</h1>
      <p>This page could not be found.</p>
      <Link href="/shop" className="button">
        Explore the collection
      </Link>
    </main>
  );
}
