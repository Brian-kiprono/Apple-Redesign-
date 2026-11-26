import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, CheckCircle2 } from 'lucide-react';
import { BagItem } from '../data/products';
import { MediaImage } from './MediaImage';

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  onUpdateQty: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onClearBag: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}) => {
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setEmailError('Enter a valid Apple ID or email address for order receipt.');
      return;
    }
    setEmailError('');
    const orderCode = `APL-${Math.floor(100000 + Math.random() * 899999)}`;
    setConfirmedOrderId(orderCode);
    onClearBag();
  };

  const handleClose = () => {
    setConfirmedOrderId(null);
    setEmailError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div className="fixed inset-0 bg-slate-950/35" onClick={handleClose} />
      <div className="relative z-10 w-full max-w-md bg-white border-l border-black/10 h-full flex flex-col text-[#1D1D1F] shadow-2xl">
        <div className="px-6 py-5 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Your Bag</h2>
            <p className="text-xs text-[#6E6E73] tabular-nums">
              {totalCount === 0 ? 'No items selected' : `${totalCount} item${totalCount > 1 ? 's' : ''} · Free express delivery`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {confirmedOrderId ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold tracking-tight mb-2">Order {confirmedOrderId} Confirmed</h3>
              <p className="text-sm text-[#6E6E73] mb-6">
                Your custom-configured hardware is queued for priority Cupertino assembly. Confirmation sent to{' '}
                <span className="text-[#1D1D1F] font-medium">{customerEmail}</span>.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 text-sm font-medium bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-lg transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-[#1D1D1F] mb-2">Your bag is currently empty.</p>
              <p className="text-sm text-[#6E6E73]">
                Customize any Mac, iPhone, Watch, or Vision Pro in 3D and add your preferred build here.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.uid} className="pb-6 border-b border-zinc-200 flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F5F5F7] shrink-0 border border-zinc-200">
                    <MediaImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#1D1D1F] truncate">{item.name}</h3>
                      <span className="text-sm font-semibold tabular-nums text-[#1D1D1F] shrink-0">
                        ${(item.unitPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E6E73] mt-1">
                      {item.finishName} · {item.tierLabel} · {item.storageLabel}
                    </p>
                    {item.appleCare && (
                      <p className="text-xs text-[#0071E3] mt-1">AppleCare+ Coverage Included</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-zinc-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.uid, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-zinc-600 hover:text-zinc-950 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.uid, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-zinc-600 hover:text-zinc-950 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.uid)}
                        className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !confirmedOrderId && (
          <form onSubmit={handleCheckout} className="p-6 border-t border-zinc-200 bg-[#F5F5F7]">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-[#6E6E73]">Express Delivery</span>
              <span className="text-[#1D1D1F] font-medium">Free</span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold mb-4">
              <span>Subtotal</span>
              <span className="tabular-nums">${subtotal.toLocaleString()}</span>
            </div>

            <div className="mb-4">
              <label htmlFor="checkout-email" className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                Delivery Receipt Email
              </label>
              <input
                id="checkout-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="name@icloud.com"
                className="w-full px-3.5 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-[#1D1D1F] placeholder:text-zinc-400 focus:outline-none focus:border-[#0071E3]"
              />
              {emailError && <p className="text-xs text-red-600 mt-1.5">{emailError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3 text-sm font-medium bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-lg transition-colors cursor-pointer"
            >
              Place Order · ${subtotal.toLocaleString()}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
