import { WorkerForm } from "@/components/worker-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              K
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-900">
                Kronos One
              </span>
              <span className="hidden sm:inline text-gray-300">|</span>
              <span className="hidden sm:inline text-sm font-medium text-gray-500">
                Talento Humano
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
              CO
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="px-6 py-8">
        <WorkerForm />
      </main>
    </div>
  );
}
