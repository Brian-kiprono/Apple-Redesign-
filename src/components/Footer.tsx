import React from 'react';
import { PageRoute } from '../data/products';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#F5F5F7] border-t border-black/10 text-[#6E6E73]">
      <div className="max-w-[1200px] mx-auto px-6 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-black/10">
          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F] mb-4">Hardware Studio</h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button type="button" onClick={() => onNavigate('store')} className="hover:text-[#1D1D1F] transition-colors cursor-pointer">
                  Apple Store Overview
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('mac')} className="hover:text-[#1D1D1F] transition-colors cursor-pointer">
                  MacBook Pro M4 Max
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('iphone')} className="hover:text-[#1D1D1F] transition-colors cursor-pointer">
                  iPhone 16 Pro Titanium
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('watch')} className="hover:text-[#1D1D1F] transition-colors cursor-pointer">
                  Apple Watch Ultra 2
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('vision')} className="hover:text-[#1D1D1F] transition-colors cursor-pointer">
                  Apple Vision Pro
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F] mb-4">Architecture</h3>
            <ul className="space-y-2.5 text-xs">
              <li>Apple Silicon 3nm Process</li>
              <li>Unified Memory Fabric</li>
              <li>Grade 5 Aerospace Titanium</li>
              <li>Liquid Retina XDR Optics</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F] mb-4">Apple Values</h3>
            <ul className="space-y-2.5 text-xs">
              <li>100% Recycled Aluminum</li>
              <li>Carbon Neutral Operations</li>
              <li>Hardware Privacy Enclave</li>
              <li>Accessibility by Design</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F] mb-4">Cupertino</h3>
            <p className="text-xs leading-relaxed text-[#6E6E73]">
              One Apple Park Way, California.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E6E73]">
          <p>Copyright © 2026 Apple Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span aria-hidden="true">·</span>
            <span>Terms of Use</span>
            <span aria-hidden="true">·</span>
            <span>United States</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
