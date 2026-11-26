import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { BagItem, ProductCatalogItem, ProductFinish } from '../data/products';

interface ProductConfiguratorProps {
  product: ProductCatalogItem;
  selectedFinish: ProductFinish;
  onSelectFinish: (finish: ProductFinish) => void;
  onAddToBag: (item: BagItem) => void;
}

export const ProductConfigurator: React.FC<ProductConfiguratorProps> = ({
  product,
  selectedFinish,
  onSelectFinish,
  onAddToBag,
}) => {
  const [tierIdx, setTierIdx] = useState(0);
  const [storageIdx, setStorageIdx] = useState(0);
  const [appleCare, setAppleCare] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const selectedTier = product.tierOptions[tierIdx] ?? product.tierOptions[0];
  const selectedStorage = product.storageOptions[storageIdx] ?? product.storageOptions[0];
  const carePrice = product.id === 'vision' ? 499 : product.id === 'mac' ? 279 : 199;
  const totalUnitPrice =
    product.basePrice + selectedTier.priceDelta + selectedStorage.priceDelta + (appleCare ? carePrice : 0);

  const handleAdd = () => {
    const uid = `${product.id}-${selectedFinish.id}-${selectedTier.id}-${selectedStorage.id}-${appleCare ? 'ac' : 'std'}`;
    onAddToBag({
      uid,
      productId: product.id,
      name: product.name,
      finishName: selectedFinish.name,
      finishHex: selectedFinish.hex,
      tierLabel: selectedTier.label,
      storageLabel: selectedStorage.label,
      appleCare,
      unitPrice: totalUnitPrice,
      quantity: 1,
      image: product.image,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <section
      id="configure"
      className="bg-[#FBFBFD] text-zinc-950 border-t border-zinc-200 py-20 px-6"
      aria-labelledby="configure-heading"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <h2 id="configure-heading" className="text-3xl font-semibold tracking-tight text-zinc-950 text-balance mb-3">
            Configure {product.name}.
          </h2>
          <p className="text-sm text-zinc-500 mb-6">{product.shortSubtitle}</p>

          <div className="pt-6 border-t border-zinc-200">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-sm text-zinc-600">Total</span>
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-950">
                ${totalUnitPrice.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-zinc-500 tabular-nums mb-6">
              Or ${Math.round(totalUnitPrice / 24)}/mo. for 24 mo.
            </p>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-3.5 px-6 text-sm font-medium bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>Add to Bag — ${totalUnitPrice.toLocaleString()}</span>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
          {/* 01. Finish Selection */}
          <div>
            <h3 className="text-base font-semibold text-zinc-950 mb-3">
              01. Finish — <span className="text-zinc-500 font-normal">{selectedFinish.name}</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {product.finishes.map((fin) => {
                const active = fin.id === selectedFinish.id;
                return (
                  <button
                    key={fin.id}
                    type="button"
                    onClick={() => onSelectFinish(fin)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0071E3] bg-white ring-1 ring-[#0071E3]'
                        : 'border-zinc-200 bg-white hover:border-zinc-400'
                    }`}
                  >
                    <span
                      className="block w-6 h-6 rounded-full border border-black/15 mb-3"
                      style={{ backgroundColor: fin.hex }}
                    />
                    <span className="block text-xs font-medium text-zinc-900">{fin.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 02. Architecture / Model / Band Tier */}
          <div className="pt-6 border-t border-zinc-200">
            <h3 className="text-base font-semibold text-zinc-950 mb-3">02. Edition</h3>
            <div className="space-y-3">
              {product.tierOptions.map((opt, idx) => {
                const active = idx === tierIdx;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTierIdx(idx)}
                    className={`w-full p-4 rounded-xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0071E3] bg-white ring-1 ring-[#0071E3]'
                        : 'border-zinc-200 bg-white hover:border-zinc-400'
                    }`}
                  >
                    <div>
                      <span className="block text-sm font-semibold text-zinc-950">{opt.label}</span>
                      <span className="block text-xs text-zinc-500 mt-0.5">{opt.detail}</span>
                    </div>
                    <span className="text-sm font-medium tabular-nums text-zinc-700 shrink-0">
                      {opt.priceDelta === 0 ? 'Included' : `+$${opt.priceDelta.toLocaleString()}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 03. Storage */}
          <div className="pt-6 border-t border-zinc-200">
            <h3 className="text-base font-semibold text-zinc-950 mb-3">03. Storage</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {product.storageOptions.map((opt, idx) => {
                const active = idx === storageIdx;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStorageIdx(idx)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0071E3] bg-white ring-1 ring-[#0071E3]'
                        : 'border-zinc-200 bg-white hover:border-zinc-400'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-zinc-950 tabular-nums">{opt.label}</span>
                    <span className="block text-xs text-zinc-500 mt-1">{opt.detail}</span>
                    <span className="block text-xs font-medium tabular-nums text-zinc-700 mt-3">
                      {opt.priceDelta === 0 ? 'Included' : `+$${opt.priceDelta.toLocaleString()}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 04. AppleCare+ */}
          <div className="pt-6 border-t border-zinc-200">
            <h3 className="text-base font-semibold text-zinc-950 mb-3">04. AppleCare+</h3>
            <button
              type="button"
              onClick={() => setAppleCare((v) => !v)}
              aria-pressed={appleCare}
              className={`w-full p-4 rounded-xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                appleCare
                  ? 'border-[#0071E3] bg-white ring-1 ring-[#0071E3]'
                  : 'border-zinc-200 bg-white hover:border-zinc-400'
              }`}
            >
              <span className="text-sm font-semibold text-zinc-950">Add AppleCare+ Coverage</span>
              <span className="text-sm font-medium tabular-nums text-zinc-900 shrink-0">
                {appleCare ? `Added (+$${carePrice})` : `+$${carePrice}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
