import React, { useEffect, useState } from 'react';
import { BagItem, GENERATED_IMAGES, PageRoute, ProductFinish, ProductId, PRODUCTS } from '../data/products';
import { ProductStage3D } from '../components/ProductStage3D';
import { ProductConfigurator } from '../components/ProductConfigurator';
import { MediaImage } from '../components/MediaImage';

interface ProductPageProps {
  productId: ProductId;
  onNavigate: (route: PageRoute) => void;
  onAddToBag: (item: BagItem) => void;
}

const PRODUCT_EDITORIAL: Record<
  ProductId,
  {
    chapterLead: string;
    chapterTitle: string;
    secondaryImage: string;
    secondaryImageAlt: string;
    benchmarks: { workload: string; baseline: string; current: string; gain: string }[];
  }
> = {
  mac: {
    chapterLead: 'Thermal & Silicon',
    chapterTitle: 'Silent sustained speed.',
    secondaryImage: GENERATED_IMAGES.siliconDie,
    secondaryImageAlt: 'M4 Max silicon processor die with unified memory fabric',
    benchmarks: [
      { workload: 'Xcode Build', baseline: '1.0x (M1 Max)', current: '2.4x', gain: '+140%' },
      { workload: '3D Ray Tracing', baseline: '1.0x (M1 Max)', current: '3.1x', gain: '+210%' },
      { workload: 'On-Device LLM', baseline: '18 tok/s', current: '64 tok/s', gain: '+255%' },
      { workload: '8K ProRes Grade', baseline: '1.0x (M1 Max)', current: '2.8x', gain: '+180%' },
    ],
  },
  iphone: {
    chapterLead: 'Optical Physics',
    chapterTitle: '5x tetraprism optics.',
    secondaryImage: GENERATED_IMAGES.iphoneOptics,
    secondaryImageAlt: 'Triple sapphire camera array in brushed natural titanium',
    benchmarks: [
      { workload: 'A18 Pro Compute', baseline: '1.0x (A15)', current: '1.65x', gain: '+65%' },
      { workload: 'Ray Tracing', baseline: '30 fps', current: '60 fps', gain: '+100%' },
      { workload: 'ProRes Log 4K', baseline: '60 fps', current: '120 fps', gain: '+100%' },
      { workload: 'USB 3 Transfer', baseline: '480 Mb/s', current: '10 Gb/s', gain: '20.8x' },
    ],
  },
  watch: {
    chapterLead: 'Expedition Instrumentation',
    chapterTitle: 'Dual-frequency precision.',
    secondaryImage: GENERATED_IMAGES.watchAlpine,
    secondaryImageAlt: 'Brushed titanium Apple Watch Ultra resting on volcanic basalt',
    benchmarks: [
      { workload: 'Peak Luminance', baseline: '2,000 nits', current: '3,000 nits', gain: '+50%' },
      { workload: 'Low Power GPS', baseline: '36 hrs', current: '72 hrs', gain: '+100%' },
      { workload: 'Dive Rating', baseline: '50 m', current: '100 m / 40 m', gain: 'EN13319' },
      { workload: 'Safety Siren', baseline: 'Standard', current: '86 dB', gain: '180 m' },
    ],
  },
  vision: {
    chapterLead: 'Spatial Calibration',
    chapterTitle: '23 million pixels. 12ms latency.',
    secondaryImage: GENERATED_IMAGES.studioDesk,
    secondaryImageAlt: 'Minimalist Cupertino architectural studio workspace with Mac Virtual Display',
    benchmarks: [
      { workload: 'Resolution', baseline: '4K Reference', current: '23M px', gain: '3,386 PPI' },
      { workload: 'Passthrough', baseline: '35 ms', current: '12 ms', gain: '-65%' },
      { workload: 'Mac Display', baseline: '4K Single', current: 'Dual-4K', gain: '32:9' },
      { workload: 'Eye Tracking', baseline: 'Standard IR', current: 'Sub-degree', gain: 'Hands-free' },
    ],
  },
};

export const ProductPage: React.FC<ProductPageProps> = ({ productId, onAddToBag }) => {
  const product = PRODUCTS[productId];
  const editorial = PRODUCT_EDITORIAL[productId];
  const [selectedFinish, setSelectedFinish] = useState<ProductFinish>(product.finishes[0]);

  useEffect(() => {
    setSelectedFinish(PRODUCTS[productId].finishes[0]);
  }, [productId]);

  const scrollToConfigure = () => {
    document.getElementById('configure')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. Full-Screen Rotating 3D Product Hero */}
      <section className="border-b border-black/10">
        <ProductStage3D
          productId={productId}
          selectedFinish={selectedFinish}
          onSelectFinish={setSelectedFinish}
          heightClass="h-[calc(100dvh-3.5rem)] min-h-[480px] max-h-[860px]"
          overlayHeader={
            <div>
              <h1
                className="font-semibold tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.05 }}
              >
                {product.name}
              </h1>
              <p className="text-base sm:text-lg opacity-75 mt-1.5 mb-5">{product.tagline}</p>
              <button
                type="button"
                onClick={scrollToConfigure}
                className="px-5 py-2 text-xs sm:text-sm font-medium bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
              >
                Buy · From ${product.basePrice.toLocaleString()}
              </button>
            </div>
          }
        />

        <div className="bg-white">
          <div className="max-w-[1200px] mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <p className="text-xs text-[#6E6E73]">{spec.label}</p>
                <p className="text-lg font-semibold tracking-tight tabular-nums text-[#1D1D1F] mt-0.5">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Internal Architecture Layers */}
      <section className="bg-white text-[#1D1D1F] py-20 px-6 border-b border-black/10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#6E6E73] mb-2">{editorial.chapterLead}</p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#1D1D1F] text-balance mb-6">
              {editorial.chapterTitle}
            </h2>

            <ol className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
              {product.explodedCallouts.map((layer, index) => (
                <li key={layer} className="py-3.5 flex items-center justify-between gap-4 text-sm">
                  <span className="font-medium text-[#1D1D1F]">
                    <span className="font-mono-tabular text-zinc-400 mr-3">0{index + 1}.</span>
                    {layer}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-black/10 bg-[#EAECEF]">
            <MediaImage
              src={editorial.secondaryImage}
              alt={editorial.secondaryImageAlt}
              className="w-full h-full min-h-[340px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3. Benchmarks */}
      <section className="bg-[#F5F5F7] text-[#1D1D1F] py-16 px-6">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] mb-6">Benchmarks</h2>
          <div className="overflow-x-auto border border-black/10 rounded-2xl bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-[#6E6E73]">
                  <th className="py-3.5 px-6">Workload</th>
                  <th className="py-3.5 px-6">Baseline</th>
                  <th className="py-3.5 px-6">{product.name}</th>
                  <th className="py-3.5 px-6 text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-sm">
                {editorial.benchmarks.map((row) => (
                  <tr key={row.workload}>
                    <td className="py-3.5 px-6 font-medium text-[#1D1D1F]">{row.workload}</td>
                    <td className="py-3.5 px-6 text-[#6E6E73] font-mono-tabular">{row.baseline}</td>
                    <td className="py-3.5 px-6 text-[#1D1D1F] font-mono-tabular">{row.current}</td>
                    <td className="py-3.5 px-6 text-right font-mono-tabular text-[#0071E3] font-medium">{row.gain}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Interactive Real-Time Configurator */}
      <ProductConfigurator
        product={product}
        selectedFinish={selectedFinish}
        onSelectFinish={setSelectedFinish}
        onAddToBag={onAddToBag}
      />
    </div>
  );
};
