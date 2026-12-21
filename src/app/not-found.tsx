import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card p-10 text-center max-w-lg mx-auto mt-10">
      <p className="font-mono text-sm text-indigo-600 dark:text-indigo-300 font-bold mb-2">404</p>
      <h1 className="text-2xl font-extrabold mb-2">Page not found</h1>
      <p className="text-[var(--muted)] mb-6">The page or course you’re looking for doesn’t exist yet.</p>
      <Link href="/courses" className="btn-primary">Browse courses</Link>
    </div>
  );
}
