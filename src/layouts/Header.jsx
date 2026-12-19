
export default function Header({ menuOpen, onMenuToggle }) {
  return (
    <header className="flex items-center justify-between px-5 py-4 md:px-6">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-widest text-red-600">
        TRACKER TONTONAN
      </h1>

      <button
        type="button"
        onClick={onMenuToggle}
        aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={menuOpen}
        className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-700 text-white text-2xl hover:bg-neutral-800"
      >
        {menuOpen ? "✕" : "☰"}
      </button>
    </header>
  );
}
