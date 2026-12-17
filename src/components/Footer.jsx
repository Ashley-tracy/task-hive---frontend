export default function Footer() {
  return (
    <footer className="bg-slate-800 border-t border-purple-700 px-4 sm:px-8 py-4 mt-auto">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-400">
        <p>
          <span className="text-emerald-400 font-bold">TaskHive</span> — Team
          task manager
        </p>
        <p>Built with React, Vite & Tailwind CSS</p>
      </div>
    </footer>
  );
}