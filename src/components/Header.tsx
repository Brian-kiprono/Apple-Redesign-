import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { PageRoute } from '../data/products';

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  bagCount: number;
  onOpenBag: () => void;
}

const NAV_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'store', label: 'Store' },
  { route: 'mac', label: 'Mac' },
  { route: 'iphone', label: 'iPhone' },
  { route: 'watch', label: 'Watch' },
  { route: 'vision', label: 'Vision' },
];

export const Header: React.FC<HeaderProps> = ({ activeRoute, onNavigate, bagCount, onOpenBag }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#FBFBFD]/95 border-b border-black/10 text-[#1D1D1F]">
      <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('store')}
          className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170" aria-hidden="true">
            <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.13-1.9-14.34-6.08-3.69-3.03-7.61-7.82-11.77-14.37-5.93-9.36-10.76-19.99-14.48-31.9-3.73-11.91-5.59-23.22-5.59-33.94 0-13.2 3.31-24.21 9.94-33.04 6.63-8.83 14.99-13.38 25.09-13.66 4.91 0 10.67 1.49 17.27 4.46 6.6 2.97 10.85 4.49 12.74 4.56 1.56 0 6.22-1.76 13.97-5.28 7.75-3.52 14.28-4.98 19.6-4.39 14.44 1.17 25.3 6.89 32.57 17.16-12.92 7.82-19.31 18.77-19.17 32.85.13 10.97 4.12 20.11 11.96 27.43 5.39 5.14 11.79 8.21 19.19 9.21-1.53 4.45-3.25 8.64-5.16 12.56zM119.22 31.89c0 8.61-3.14 16.64-9.42 24.08-7.58 8.86-16.74 13.97-26.68 13.16-.13-1.03-.2-2.12-.2-3.26 0-8.26 3.59-17.1 10.02-24.37 3.21-3.68 7.29-6.74 12.23-9.18 4.94-2.44 9.6-3.79 13.99-4.05.05 1.21.06 2.41.06 3.62z" />
          </svg>
          <span>Apple</span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                  active
                    ? 'text-[#1D1D1F] border-[#1D1D1F]'
                    : 'text-[#6E6E73] border-transparent hover:text-[#1D1D1F]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{bagCount > 0 ? `Bag (${bagCount})` : 'Bag'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
