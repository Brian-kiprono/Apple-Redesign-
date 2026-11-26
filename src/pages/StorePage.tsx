import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BagItem,
  GENERATED_IMAGES,
  PageRoute,
  ProductFinish,
  ProductId,
  PRODUCTS,
} from '../data/products';
import { ProductStage3D } from '../components/ProductStage3D';
import { MediaImage } from '../components/MediaImage';

interface StorePageProps {
  onNavigate: (route: PageRoute) => void;
  onAddToBag: (item: BagItem) => void;
}

export const StorePage: React.FC<StorePageProps> = ({ onNavigate, onAddToBag }) => {
  const [heroProductId, setHeroProductId] = useState<ProductId>('iphone');
  const [heroFinish, setHeroFinish] = useState<ProductFinish>(PRODUCTS.iphone.finishes[0]);

  const activeProduct = PRODUCTS[heroProductId];

  const handleSwitchProduct = (id: ProductId) => {
    setHeroProductId(id);
    setHeroFinish(PRODUCTS[id].finishes[0]);
  };

  const handleQuickAdd = () => {
    const tier = activeProduct.tierOptions[0];
    const storage = activeProduct.storageOptions[0];
    onAddToBag({
      uid: `${activeProduct.id}-${heroFinish.id}-${tier.id}-${storage.id}-std`,
      productId: activeProduct.id,
      name: activeProduct.name,
      finishName: heroFinish.name,
      finishHex: heroFinish.hex,
      tierLabel: tier.label,
      storageLabel: storage.label,
      appleCare: false,
      unitPrice: activeProduct.basePrice,
      quantity: 1,
      image: activeProduct.image,
    });
  };

  return (
    <div>
      {/* 1. Full-Screen Interactive 3D Hero (100% visible in one computer screen, ultra-minimal words) */}
      <section className="border-b border-black/10">
        <ProductStage3D
          productId={heroProductId}
          selectedFinish={heroFinish}
          onSelectFinish={setHeroFinish}
          showProductSwitcher
          onSwitchProduct={handleSwitchProduct}
          heightClass="h-[calc(100dvh-3.5rem)] min-h-[480px] max-h-[860px]"
          overlayHeader={
            <div>
              <h1
                className="font-semibold tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.05 }}
              >
                {activeProduct.name}
              </h1>
              <p className="text-base sm:text-lg opacity-75 mt-1.5 mb-5">
                {activeProduct.tagline}
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(activeProduct.route)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="px-4 py-2 text-xs sm:text-sm font-medium bg-white/90 hover:bg-white text-[#1D1D1F] border border-black/10 rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
                >
                  Buy · ${activeProduct.basePrice.toLocaleString()}
                </button>
              </div>
            </div>
          }
        />

        {/* Compact 4-Column Spec Strip */}
        <div className="bg-white">
          <div className="max-w-[1200px] mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {activeProduct.specs.map((spec) => (
              <div key={spec.label}>
                <p className="text-xs text-[#6E6E73]">{spec.label}</p>
                <p className="text-lg font-semibold tracking-tight tabular-nums text-[#1D1D1F] mt-0.5">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Minimalist Hardware Collection Grid */}
      <section className="bg-[#F5F5F7] text-[#1D1D1F] py-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-end justify-between gap-6 mb-10">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">The Lineup.</h2>
            <p className="text-sm text-[#6E6E73] hidden sm:block">Select a product to inspect in 3D.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <article className="md:col-span-7 rounded-2xl bg-white border border-black/10 overflow-hidden flex flex-col justify-between">
              <div className="p-8 pb-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">MacBook Pro</h3>
                  <p className="text-sm text-[#6E6E73] mt-1">M4 Max · From $1,599</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('mac')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#0071E3] hover:underline shrink-0 cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="h-72 sm:h-80 w-full overflow-hidden">
                <MediaImage
                  src={PRODUCTS.mac.image}
                  alt={PRODUCTS.mac.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </article>

            <article className="md:col-span-5 rounded-2xl bg-[#2E3440] text-white border border-black/10 overflow-hidden flex flex-col justify-between">
              <div className="p-8 pb-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-white">iPhone 16 Pro</h3>
                  <p className="text-sm text-slate-300 mt-1">A18 Pro · From $999</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('iphone')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#68B5FF] hover:underline shrink-0 cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="h-72 sm:h-80 w-full overflow-hidden">
                <MediaImage
                  src={PRODUCTS.iphone.image}
                  alt={PRODUCTS.iphone.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </article>

            <article className="md:col-span-6 rounded-2xl bg-white border border-black/10 overflow-hidden flex flex-col justify-between">
              <div className="p-8 pb-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">Watch Ultra 2</h3>
                  <p className="text-sm text-[#6E6E73] mt-1">49mm Titanium · From $799</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('watch')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#0071E3] hover:underline shrink-0 cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="h-64 w-full overflow-hidden">
                <MediaImage
                  src={PRODUCTS.watch.image}
                  alt={PRODUCTS.watch.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </article>

            <article className="md:col-span-6 rounded-2xl bg-white border border-black/10 overflow-hidden flex flex-col justify-between">
              <div className="p-8 pb-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">Vision Pro</h3>
                  <p className="text-sm text-[#6E6E73] mt-1">Dual 4K Micro-OLED · From $3,499</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('vision')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#0071E3] hover:underline shrink-0 cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="h-64 w-full overflow-hidden">
                <MediaImage
                  src={PRODUCTS.vision.image}
                  alt={PRODUCTS.vision.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. Concise Apple Silicon Section */}
      <section className="bg-white text-[#1D1D1F] py-20 px-6 border-t border-black/10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#6E6E73] mb-2">Apple Silicon · 3nm</p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#1D1D1F] text-balance mb-6">
              Unified power. Zero compromise.
            </h2>

            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-zinc-200">
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#1D1D1F]">28B</p>
                <p className="text-xs text-[#6E6E73] mt-1">Transistors</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#1D1D1F]">546 GB/s</p>
                <p className="text-xs text-[#6E6E73] mt-1">Memory Bandwidth</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#1D1D1F]">38 TOPS</p>
                <p className="text-xs text-[#6E6E73] mt-1">Neural Engine</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#1D1D1F]">12 ms</p>
                <p className="text-xs text-[#6E6E73] mt-1">R1 Spatial Latency</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-black/10 bg-[#EAECEF]">
            <MediaImage
              src={GENERATED_IMAGES.siliconDie}
              alt="Macro view of custom Apple Silicon processor die embedded in anodized aluminum"
              className="w-full h-full min-h-[320px] object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
