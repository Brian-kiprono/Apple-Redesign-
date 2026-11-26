export type PageRoute = 'store' | 'mac' | 'iphone' | 'watch' | 'vision';

export type ProductId = 'iphone' | 'mac' | 'watch' | 'vision';

export interface ProductFinish {
  id: string;
  name: string;
  hex: string;
  metalHex: number;
  accentHex: number;
  roughness: number;
  metalness: number;
}

export interface ConfigOption {
  id: string;
  label: string;
  detail: string;
  priceDelta: number;
}

export interface ProductSpecRow {
  label: string;
  value: string;
  note: string;
}

export interface ProductCatalogItem {
  id: ProductId;
  route: PageRoute;
  name: string;
  tagline: string;
  shortSubtitle: string;
  basePrice: number;
  image: string;
  imageAlt: string;
  finishes: ProductFinish[];
  tierOptions: ConfigOption[];
  storageOptions: ConfigOption[];
  specs: ProductSpecRow[];
  explodedCallouts: string[];
}

export interface BagItem {
  uid: string;
  productId: ProductId;
  name: string;
  finishName: string;
  finishHex: string;
  tierLabel: string;
  storageLabel: string;
  appleCare: boolean;
  unitPrice: number;
  quantity: number;
  image: string;
}

import siliconDieImg from '../assets/images/apple_silicon_die_1795682436123.jpg';
import studioDeskImg from '../assets/images/apple_studio_desk_1795682436763.jpg';
import iphoneOpticsImg from '../assets/images/iphone_camera_optics_1795682437407.jpg';
import watchAlpineImg from '../assets/images/watch_alpine_expedition_1795682436977.jpg';
import visionStudioImg from '../assets/images/vision_spatial_studio_1795682437353.jpg';

export const GENERATED_IMAGES = {
  siliconDie: siliconDieImg,
  studioDesk: studioDeskImg,
  iphoneOptics: iphoneOpticsImg,
  watchAlpine: watchAlpineImg,
  visionStudio: visionStudioImg,
} as const;

export const PRODUCTS: Record<ProductId, ProductCatalogItem> = {
  iphone: {
    id: 'iphone',
    route: 'iphone',
    name: 'iPhone 16 Pro',
    tagline: 'Titanium. Pure intelligence.',
    shortSubtitle: 'A18 Pro · 5x Optical',
    basePrice: 999,
    image: GENERATED_IMAGES.iphoneOptics,
    imageAlt: 'Macro view of the brushed titanium iPhone triple sapphire camera array',
    finishes: [
      {
        id: 'natural-titanium',
        name: 'Natural Titanium',
        hex: '#A8A298',
        metalHex: 0xa8a298,
        accentHex: 0x7f7970,
        roughness: 0.24,
        metalness: 0.92,
      },
      {
        id: 'desert-titanium',
        name: 'Desert Titanium',
        hex: '#C5A892',
        metalHex: 0xc5a892,
        accentHex: 0x997c68,
        roughness: 0.25,
        metalness: 0.9,
      },
      {
        id: 'white-titanium',
        name: 'White Titanium',
        hex: '#E4E2DD',
        metalHex: 0xe4e2dd,
        accentHex: 0xbdbab4,
        roughness: 0.22,
        metalness: 0.88,
      },
      {
        id: 'black-titanium',
        name: 'Black Titanium',
        hex: '#2C2D30',
        metalHex: 0x2c2d30,
        accentHex: 0x18181b,
        roughness: 0.28,
        metalness: 0.91,
      },
    ],
    tierOptions: [
      { id: 'pro-63', label: '6.3-inch', detail: 'iPhone 16 Pro', priceDelta: 0 },
      { id: 'promax-69', label: '6.9-inch', detail: 'iPhone 16 Pro Max', priceDelta: 200 },
    ],
    storageOptions: [
      { id: '256gb', label: '256 GB', detail: 'NVMe Flash', priceDelta: 0 },
      { id: '512gb', label: '512 GB', detail: 'NVMe Flash', priceDelta: 200 },
      { id: '1tb', label: '1 TB', detail: 'ProRes 4K120', priceDelta: 400 },
    ],
    specs: [
      { label: 'Chip', value: 'A18 Pro', note: '3nm silicon' },
      { label: 'Neural', value: '35 TOPS', note: '16-core engine' },
      { label: 'Zoom', value: '5x / 120mm', note: 'Tetraprism lens' },
      { label: 'Video', value: '4K 120 fps', note: 'Dolby Vision' },
    ],
    explodedCallouts: [
      'Ceramic Shield Glass',
      'A18 Pro Silicon Board',
      'MagSafe Copper Coil',
      'Titanium Unibody & Optics',
    ],
  },
  mac: {
    id: 'mac',
    route: 'mac',
    name: 'MacBook Pro',
    tagline: 'M4 Max. Pure velocity.',
    shortSubtitle: 'Liquid Retina XDR · 24-Hr Battery',
    basePrice: 1599,
    image: GENERATED_IMAGES.studioDesk,
    imageAlt: 'Silver anodized MacBook Pro and Studio Display on an architectural oak studio desk',
    finishes: [
      {
        id: 'space-black',
        name: 'Space Black',
        hex: '#27292D',
        metalHex: 0x27292d,
        accentHex: 0x16171a,
        roughness: 0.24,
        metalness: 0.9,
      },
      {
        id: 'silver',
        name: 'Silver',
        hex: '#D6D8DC',
        metalHex: 0xd6d8dc,
        accentHex: 0xa6aab0,
        roughness: 0.2,
        metalness: 0.93,
      },
    ],
    tierOptions: [
      { id: 'm4', label: 'M4 · 10-Core', detail: '16GB Memory', priceDelta: 0 },
      { id: 'm4-pro', label: 'M4 Pro · 14-Core', detail: '24GB Memory', priceDelta: 400 },
      { id: 'm4-max', label: 'M4 Max · 16-Core', detail: '48GB Memory', priceDelta: 1600 },
    ],
    storageOptions: [
      { id: '512gb', label: '512 GB SSD', detail: '7.4 GB/s read', priceDelta: 0 },
      { id: '1tb', label: '1 TB SSD', detail: '7.4 GB/s read', priceDelta: 200 },
      { id: '2tb', label: '2 TB SSD', detail: '7.4 GB/s read', priceDelta: 600 },
    ],
    specs: [
      { label: 'Bandwidth', value: '546 GB/s', note: 'Unified fabric' },
      { label: 'Luminance', value: '1,600 nits', note: 'Mini-LED XDR' },
      { label: 'I/O', value: '120 Gb/s', note: 'Thunderbolt 5' },
      { label: 'Battery', value: '24 Hours', note: '100Wh pack' },
    ],
    explodedCallouts: [
      'Mini-LED XDR Panel',
      'Anodized Lid Shell',
      'Dual Acoustic Fans',
      'M4 Max Logic Board',
    ],
  },
  watch: {
    id: 'watch',
    route: 'watch',
    name: 'Apple Watch Ultra 2',
    tagline: 'Built for altitude & depth.',
    shortSubtitle: '49mm Titanium · 3,000 Nits',
    basePrice: 799,
    image: GENERATED_IMAGES.watchAlpine,
    imageAlt: 'Brushed titanium Apple Watch Ultra with woven orange trail band resting on dark basalt stone',
    finishes: [
      {
        id: 'natural-ultra',
        name: 'Natural Titanium',
        hex: '#B0AAA0',
        metalHex: 0xb0aaa0,
        accentHex: 0xff5a1f,
        roughness: 0.28,
        metalness: 0.9,
      },
      {
        id: 'black-ultra',
        name: 'Black Titanium',
        hex: '#222428',
        metalHex: 0x222428,
        accentHex: 0xff5a1f,
        roughness: 0.25,
        metalness: 0.92,
      },
    ],
    tierOptions: [
      { id: 'trail-loop', label: 'Trail Loop', detail: 'Nylon weave', priceDelta: 0 },
      { id: 'ocean-band', label: 'Ocean Band', detail: 'Fluoroelastomer', priceDelta: 0 },
      { id: 'milanese', label: 'Titanium Milanese', detail: 'Woven titanium', priceDelta: 100 },
    ],
    storageOptions: [
      { id: 'gps-cell', label: 'GPS + Cellular', detail: '64GB · SOS', priceDelta: 0 },
    ],
    specs: [
      { label: 'Case', value: '49 mm', note: 'Grade 5 titanium' },
      { label: 'Brightness', value: '3,000 nits', note: 'LTPO2 OLED' },
      { label: 'Depth', value: '100 m', note: 'EN13319 dive' },
      { label: 'Battery', value: '72 hrs', note: 'Low power mode' },
    ],
    explodedCallouts: [
      'Flat Sapphire Crystal',
      'Wayfinder OLED Display',
      'S10 Dual-Core SiP',
      'Optical Depth Array',
    ],
  },
  vision: {
    id: 'vision',
    route: 'vision',
    name: 'Apple Vision Pro',
    tagline: 'Spatial computing.',
    shortSubtitle: '23M Pixels · M2 + R1',
    basePrice: 3499,
    image: GENERATED_IMAGES.visionStudio,
    imageAlt: 'Curved laminated glass Apple Vision Pro spatial computer resting on a travertine pedestal',
    finishes: [
      {
        id: 'anodized-silver',
        name: 'Anodized Aluminum',
        hex: '#D4D7DC',
        metalHex: 0xd4d7dc,
        accentHex: 0x525866,
        roughness: 0.18,
        metalness: 0.94,
      },
      {
        id: 'obsidian-edition',
        name: 'Studio Graphite',
        hex: '#34373D',
        metalHex: 0x34373d,
        accentHex: 0x1c1e22,
        roughness: 0.22,
        metalness: 0.92,
      },
    ],
    tierOptions: [
      { id: 'solo-knit', label: 'Solo + Dual Loop', detail: '3D-knitted bands', priceDelta: 0 },
      { id: 'zeiss-inserts', label: 'ZEISS Optical', detail: 'Magnetic inserts', priceDelta: 149 },
    ],
    storageOptions: [
      { id: '256gb', label: '256 GB', detail: 'Spatial apps', priceDelta: 0 },
      { id: '512gb', label: '512 GB', detail: 'Spatial video', priceDelta: 200 },
      { id: '1tb', label: '1 TB', detail: 'Studio archive', priceDelta: 400 },
    ],
    specs: [
      { label: 'Display', value: '23M px', note: 'Dual 4K OLED' },
      { label: 'Latency', value: '12 ms', note: 'R1 coprocessor' },
      { label: 'Audio', value: 'Spatial', note: 'Ray-traced pods' },
      { label: 'Sensors', value: '12 Cameras', note: 'LiDAR + IR' },
    ],
    explodedCallouts: [
      'Laminated Optical Glass',
      'EyeSight OLED Layer',
      'Dual Micro-OLED Optics',
      'M2 + R1 Thermal Core',
    ],
  },
};
