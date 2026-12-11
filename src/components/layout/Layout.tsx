import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Topbar } from './Topbar';
import { BottomNav } from './BottomNav';
import { DesktopSidebar } from './DesktopSidebar';

export function Layout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/app/admin');
  const isGame = location.pathname.includes('/games/');

  // Games take full screen canvas
  if (isGame) {
    return (
      <div className="min-h-screen bg-black text-text-main font-sans selection:bg-[#FFCC00]/30">
        <main className="h-screen w-screen overflow-hidden">
          <Outlet />
        </main>
      </div>
    );
  }

  // Admin takes full width
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-black text-text-main font-sans selection:bg-[#FFCC00]/30">
        <main className="min-h-screen overflow-y-auto">
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070a14] text-text-main font-sans selection:bg-[#FFCC00]/30 flex flex-col">
      {/* Topbar spanning full width with Bet7k style links */}
      <Topbar />

      {/* Main Body Row: Desktop Sidebar + Content */}
      <div className="flex-1 flex w-full pt-16">
        {/* Desktop Sidebar (Bet7k layout) */}
        <DesktopSidebar />

        {/* Content Area: responsive container */}
        <main className="flex-1 min-w-0 flex flex-col overflow-y-auto pb-24 lg:pb-12 scrollbar-hide">
          <div className="w-full max-w-md mx-auto lg:max-w-7xl lg:mx-auto p-3 sm:p-4 lg:p-6 flex-1 flex flex-col">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Floating WhatsApp Support Button */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 pointer-events-none z-50">
        <a
          href={`https://wa.me/5521982331392?text=${encodeURIComponent('Olá, Lédio!\nQueria saber melhor como funciona seus jogos.')}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Suporte via WhatsApp"
          title="Falar no WhatsApp"
          className="pointer-events-auto w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-[#25D366] hover:bg-[#22c35e] text-white flex items-center justify-center shadow-[0_6px_22px_rgba(37,211,102,0.45)] border border-white/20 active:scale-95 transition-all"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5.016l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.344-5.141-4.547-.141-.203-1.219-1.625-1.219-3.094 0-1.469.766-2.188 1.031-2.484.281-.297.609-.375.813-.375s.406 0 .578.016c.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.328.031.531-.109.203-.156.328-.313.5-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.219.797-.922 1.016-1.25.203-.313.422-.266.703-.156.297.109 1.844.875 2.156 1.031.313.156.531.234.609.359.078.125.078.734-.172 1.438z" />
          </svg>
        </a>
      </div>

      {/* Mobile Bottom Navigation (Hidden on desktop) */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
