import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar() {
  const [active, setActive] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY + window.innerHeight * 0.32;
      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          current = item.id;
        }
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-5 sm:px-10 py-4 bg-[#050505]/75 backdrop-blur-md border-b border-white/[0.06]">
      <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-4">
        <a
          href="#home"
          className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-white hover:text-[#FF4D2E] transition-colors whitespace-nowrap"
        >
          G CHANDRAVARDHAN REDDY
        </a>

        <nav className="hidden md:flex items-center gap-7 font-mono-tech text-[11px] uppercase tracking-[0.14em]">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`transition-colors ${
                  isActive
                    ? 'text-[#FF4D2E] font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg border border-white/[0.12] text-white hover:border-[#FF4D2E]"
        >
          {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="md:hidden mt-3 pt-3 border-t border-white/[0.08] flex flex-col gap-3 font-mono-tech text-xs uppercase tracking-[0.14em]">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMenuOpen(false)}
              className={
                active === item.id ? 'text-[#FF4D2E] font-semibold' : 'text-zinc-300'
              }
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
