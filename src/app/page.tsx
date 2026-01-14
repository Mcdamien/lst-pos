import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf9f6] font-sans dark:bg-[#121212] transition-colors duration-500">
      <main className="flex w-full max-w-4xl flex-col gap-12 p-8 md:p-16">
        <header className="flex items-center justify-between">
          <Image
            className="dark:invert opacity-80"
            src="/next.svg"
            alt="Next.js logo"
            width={80}
            height={16}
            priority
          />
          <nav className="flex gap-6 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            <Link href="/dashboard" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Dashboard</Link>
            <Link href="/pos" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">POS</Link>
          </nav>
        </header>

        <section className="flex flex-col gap-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Welcome to Yames App
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            A modern, elegant interface for managing your business operations. 
            Experience a clean and breathable design tailored for productivity.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="group rounded-3xl bg-white dark:bg-zinc-900/50 p-8 shadow-sm transition-all hover:shadow-md dark:shadow-none">
            <h2 className="text-xl font-semibold mb-3 text-zinc-900 dark:text-zinc-50">Quick Start</h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              Get up and running by exploring our templates or reading the documentation.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                className="flex h-11 items-center justify-center rounded-full bg-zinc-900 dark:bg-zinc-50 px-6 text-sm font-medium text-white dark:text-zinc-900 transition-all hover:bg-zinc-700 dark:hover:bg-zinc-200"
                href="https://nextjs.org/docs"
                target="_blank"
                rel="noopener noreferrer"
              >
                Documentation
              </a>
              <a
                className="flex h-11 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 px-6 text-sm font-medium text-zinc-900 dark:text-zinc-50 transition-all hover:bg-zinc-200 dark:hover:bg-zinc-700"
                href="https://vercel.com/templates"
                target="_blank"
                rel="noopener noreferrer"
              >
                Templates
              </a>
            </div>
          </div>

          <div className="group rounded-3xl bg-[#f5f5f0] dark:bg-zinc-900/30 p-8 shadow-sm transition-all hover:shadow-md dark:shadow-none">
            <h2 className="text-xl font-semibold mb-3 text-zinc-900 dark:text-zinc-50">App Modules</h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              Access your business tools: inventory, accounting, and warehouse management.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                className="px-4 py-2 rounded-full bg-white dark:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 shadow-sm hover:text-zinc-900 dark:hover:text-white transition-colors"
                href="/shop-inventory"
              >
                Inventory
              </Link>
              <Link
                className="px-4 py-2 rounded-full bg-white dark:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 shadow-sm hover:text-zinc-900 dark:hover:text-white transition-colors"
                href="/accounting"
              >
                Accounting
              </Link>
              <Link
                className="px-4 py-2 rounded-full bg-white dark:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 shadow-sm hover:text-zinc-900 dark:hover:text-white transition-colors"
                href="/warehouse"
              >
                Warehouse
              </Link>
              <Link
                className="px-4 py-2 rounded-full bg-zinc-900 dark:bg-zinc-50 text-xs font-semibold text-white dark:text-zinc-900 shadow-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
                href="/image-generator"
              >
                AI Generator
              </Link>
            </div>
          </div>
        </div>

        <footer className="mt-8 flex justify-center">
          <a
            className="flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            href="https://vercel.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Powered by Vercel
          </a>
        </footer>
      </main>
    </div>
  );
}
