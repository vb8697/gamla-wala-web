import { formatPaise } from '@/types/database';

export type PlantStockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Draft';

export interface AdminProduct {
  id: string;
  name: string;
  slug?: string;
  category: string;
  sku: string;
  pricePaise: number;
  comparePricePaise?: number;
  stock: number;
  status: 'active' | 'draft' | 'archived' | 'in_stock' | 'low_stock' | 'out_of_stock';
  stockStatus?: PlantStockStatus;
  image: string; // Primary image
  images?: string[]; // Multiple photos
  shortDescription?: string;
  description?: string; // Detailed description
  careInstructions?: string; // Care instructions (watering, sunlight, etc.)
  scientificName?: string;
  plantSize?: string;
  placement?: string;
  sunlight?: string;
  watering?: string;
  maintenance?: string;
  petFriendly?: boolean;
  airPurifying?: boolean;
  vastuAuspicious?: boolean;
  flowering?: boolean;
  soilTip?: string;
  pot?: string;
  costPricePaise?: number;
  lowStockThreshold?: number;
  createdAt: string;
  categoryId?: string;
  variantId?: string;
  storeId?: string;
}

export interface GamlaPotProduct {
  id: string;
  name: string;
  material: string;
  diameter: string;
  color: string;
  drainageHole: boolean;
  sku: string;
  pricePaise: number;
  comparePricePaise: number;
  stock: number;
  image: string;
  images?: string[];
  status: 'active' | 'draft' | 'archived';
  shortDescription?: string;
  description?: string;
  style?: string;
  weightKg?: number;
  suitableFor?: string;
  lowStockThreshold?: number;
  createdAt: string;
  categoryId?: string;
  variantId?: string;
  storeId?: string;
}

export interface FertilizerProduct {
  id: string;
  name: string;
  fertilizerType: string;
  form: string;
  packSize: string;
  npkRatio?: string;
  applicationFrequency?: string;
  dosage?: string;
  organic: boolean;
  petSafe: boolean;
  suitableFor?: string;
  weightKg?: number;
  sku: string;
  pricePaise: number;
  comparePricePaise: number;
  stock: number;
  image: string;
  images?: string[];
  status: 'active' | 'draft' | 'archived';
  shortDescription?: string;
  description?: string;
  lowStockThreshold?: number;
  createdAt: string;
  categoryId?: string;
  variantId?: string;
  storeId?: string;
}

export const FERTILIZER_TYPES = [
  'Organic Compost & Vermicompost',
  'Neem Cake & Pest Repellent',
  'Liquid Bio-Fertilizer',
  'Potting Mix & Soil Blend',
  'Slow-Release NPK & Minerals',
  'Flowering & Bloom Booster',
] as const;

export const FERTILIZER_FORMS = [
  'Granular / Crumble',
  'Fine Powder',
  'Liquid Concentrate',
  'Ready-to-Use Soil Mix',
  'Pellets / Sticks',
] as const;

export const FERTILIZER_PACK_SIZES = [
  '250 ml',
  '500 ml',
  '1 Litre',
  '500 g',
  '1 kg',
  '2 kg',
  '3 kg',
  '5 kg',
  '10 kg',
] as const;

export const FERTILIZER_FREQUENCIES = [
  'Every 15 Days',
  'Once a Month',
  'Every 7-10 Days (Diluted)',
  'At Repotting / Planting',
  'Every 45-60 Days',
] as const;

export interface FertilizerPreset {
  name: string;
  fertilizerType: string;
  form: string;
  packSize: string;
  weightKg?: number;
  npkRatio: string;
  applicationFrequency: string;
  dosage: string;
  organic: boolean;
  petSafe: boolean;
  suitableFor: string;
  suggestedPriceInr: number;
  suggestedCompareInr: number;
  url: string;
  shortDescription: string;
  description: string;
}

export const FERTILIZER_PRESETS: FertilizerPreset[] = [
  {
    name: 'Vermicompost Organic Fertilizer (3 kg)',
    fertilizerType: 'Organic Compost & Vermicompost',
    form: 'Granular / Crumble',
    packSize: '3 kg',
    weightKg: 3,
    npkRatio: '1.5 : 0.8 : 1.2 + Humus',
    applicationFrequency: 'Once a Month',
    dosage: '100-150g per medium pot mixed into top 2 inches of soil.',
    organic: true,
    petSafe: true,
    suitableFor: 'All Indoor, Outdoor & Flowering Plants',
    suggestedPriceInr: 199,
    suggestedCompareInr: 249,
    url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
    shortDescription: '100% pure earthworm compost rich in natural microbes & humus for steady plant growth.',
    description: 'Odour-free, fine-sieved organic vermicompost enriched with beneficial soil microbes. Improves soil aeration, water retention, and steady root nutrition.',
  },
  {
    name: 'Neem Cake Powder Fertilizer (1 kg)',
    fertilizerType: 'Neem Cake & Pest Repellent',
    form: 'Fine Powder',
    packSize: '1 kg',
    weightKg: 1,
    npkRatio: '4 : 1 : 2 + Azadirachtin',
    applicationFrequency: 'Every 15 Days',
    dosage: '1-2 tablespoons around base of plant; water lightly after applying.',
    organic: true,
    petSafe: true,
    suitableFor: 'Indoor Plants, Roses, Vegetables & Succulents',
    suggestedPriceInr: 149,
    suggestedCompareInr: 199,
    url: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Cold-pressed neem khali organic fertilizer & natural root-pest protector.',
    description: 'Pure cold-pressed neem cake powder that nourishes roots while naturally deterring fungus gnats, nematodes, and soil-borne pests.',
  },
  {
    name: 'Seaweed Liquid Plant Booster (250 ml)',
    fertilizerType: 'Liquid Bio-Fertilizer',
    form: 'Liquid Concentrate',
    packSize: '250 ml',
    weightKg: 0.3,
    npkRatio: 'Trace Minerals + Amino Acids',
    applicationFrequency: 'Every 7-10 Days (Diluted)',
    dosage: 'Mix 5 ml in 1 litre of water; apply to soil or mist leaves in morning.',
    organic: true,
    petSafe: true,
    suitableFor: 'Foliage Plants, Monstera, Peace Lily & Flowering Plants',
    suggestedPriceInr: 249,
    suggestedCompareInr: 299,
    url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Concentrated organic seaweed extract for greener leaves, stronger roots & more blooms.',
    description: 'Cold-processed liquid marine kelp bio-stimulant packed with chelated micronutrients and natural cytokinins for vigorous indoor foliage.',
  },
  {
    name: 'Rich Organic Potting Soil Mix (5 kg)',
    fertilizerType: 'Potting Mix & Soil Blend',
    form: 'Ready-to-Use Soil Mix',
    packSize: '5 kg',
    weightKg: 5,
    npkRatio: 'Balanced Organic Base',
    applicationFrequency: 'At Repotting / Planting',
    dosage: 'Use directly when potting or repotting indoor and balcony plants.',
    organic: true,
    petSafe: true,
    suitableFor: 'Potted Indoor Plants, Herbs & Flowering Gamlas',
    suggestedPriceInr: 299,
    suggestedCompareInr: 349,
    url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Ready-to-use aerated blend of cocopeat, vermicompost, perlite & neem cake.',
    description: 'Lightweight, fast-draining potting mix formulated for Indian apartments. Prevents waterlogging and root rot while feeding roots for 60 days.',
  },
];

export const GAMLA_MATERIALS = [
  'Terracotta / Natural Clay',
  'Glazed Ceramic',
  'Cement / Concrete',
  'Fibre / Resin',
  'Metal / Iron',
  'Plastic / Recycled',
  'Wood / Bamboo',
] as const;

export const GAMLA_SIZES = [
  '4-inch (Mini)',
  '6-inch (Small)',
  '8-inch (Standard)',
  '10-inch (Large)',
  '12-inch (XL)',
  '14-inch+ (Statement)',
] as const;

export const GAMLA_STYLES = ['Classic Round', 'Modern Cylinder', 'Hanging Planter', 'Self-watering', 'Tray / Saucer Set', 'Designer / Artisan'] as const;

export const BOTANICAL_CATEGORIES = [
  'Indoor',
  'Outdoor',
  'Air Purifying',
  'Flowering',
  'Succulents & Cacti',
  'Medicinal & Herbs',
  'Bonsai & Exotics',
] as const;

export const PLANT_SIZES = [
  'Tabletop Mini (4 - 6 in)',
  'Small Nursery (6 - 10 in)',
  'Medium Foliage (1 - 2 ft)',
  'Large Statement (2.5 - 4 ft)',
  'Floor Specimen Tree (4+ ft)',
] as const;

export const SUNLIGHT_OPTIONS = [
  { id: 'bright_indirect', label: 'Bright Indirect Light', desc: 'No direct harsh rays, well-lit indoor room' },
  { id: 'direct_sun', label: 'Direct Sunlight (4-6 hrs)', desc: 'Sunny balcony, terrace or open garden' },
  { id: 'morning_sun', label: 'Morning Sun (2-3 hrs)', desc: 'Gentle sunrise light, shaded afternoon' },
  { id: 'low_light', label: 'Low Light Tolerant', desc: 'Can adapt to shady rooms or fluorescent offices' },
  { id: 'filtered_dappled', label: 'Filtered / Dappled Light', desc: 'Partial shade under canopy or sheer curtains' },
] as const;

export const WATERING_OPTIONS = [
  { id: 'weekly', label: 'Once a Week', desc: 'When top 2 inches of soil feel dry to touch' },
  { id: 'alternate', label: 'Alternate Days', desc: 'Keep soil evenly hydrated in warm weather' },
  { id: 'daily', label: 'Daily (Morning)', desc: 'Outdoor herbs, flowering plants, and direct sun' },
  { id: 'biweekly', label: 'Every 2-3 Weeks', desc: 'Drought-tolerant succulents, cacti, and ZZ plants' },
  { id: 'mist_moist', label: 'Keep Moist + Mist', desc: 'Tropical foliage loving high atmospheric humidity' },
] as const;

export const MAINTENANCE_OPTIONS = [
  { id: 'very_low', label: 'Very Low (Hardy Beginner)', badge: 'Hard to kill' },
  { id: 'low', label: 'Low (Forgiving)', badge: 'Easy care' },
  { id: 'moderate', label: 'Moderate Care', badge: 'Standard care' },
  { id: 'high', label: 'Collector Care', badge: 'Delicate routine' },
] as const;

export const PLACEMENT_OPTIONS = [
  'Living Room Corner',
  'Balcony & Terrace',
  'Bedroom & Nightstand',
  'Office Desk & Study',
  'Window Sill',
  'Garden Bed & Patio',
  'Bathroom / High Humidity',
] as const;

export interface BotanicalPreset {
  name: string;
  scientificName: string;
  category: string;
  plantSize: string;
  sunlight: string;
  watering: string;
  maintenance: string;
  petFriendly: boolean;
  airPurifying: boolean;
  vastuAuspicious: boolean;
  flowering: boolean;
  placement: string;
  suggestedPriceInr: number;
  suggestedCompareInr: number;
  url: string;
  description: string;
  soilTip: string;
}

export const BOTANICAL_PRESETS: BotanicalPreset[] = [
  {
    name: 'Monstera Deliciosa (Swiss Cheese)',
    scientificName: 'Monstera deliciosa',
    category: 'Indoor',
    plantSize: 'Large Statement (2.5 - 4 ft)',
    sunlight: 'Bright Indirect Light',
    watering: 'Once a Week',
    maintenance: 'Moderate Care',
    petFriendly: false,
    airPurifying: true,
    vastuAuspicious: false,
    flowering: false,
    placement: 'Living Room Corner',
    suggestedPriceInr: 899,
    suggestedCompareInr: 1199,
    url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80',
    description: 'Iconic tropical statement plant with fenestrated leaves.',
    soilTip: 'Chunky aroid mix with coco chips and perlite.',
  },
  {
    name: 'Snake Plant Laurentii',
    scientificName: 'Dracaena trifasciata',
    category: 'Air Purifying',
    plantSize: 'Medium Foliage (1 - 2 ft)',
    sunlight: 'Low Light Tolerant',
    watering: 'Every 2-3 Weeks',
    maintenance: 'Very Low (Hardy Beginner)',
    petFriendly: false,
    airPurifying: true,
    vastuAuspicious: true,
    flowering: false,
    placement: 'Bedroom & Nightstand',
    suggestedPriceInr: 549,
    suggestedCompareInr: 699,
    url: 'https://images.unsplash.com/photo-1599598425947-630b91e988cf?auto=format&fit=crop&w=800&q=80',
    description: 'Releases oxygen at night and cleans air.',
    soilTip: 'Fast draining gritty sand mix.',
  },
  {
    name: 'Money Plant Pothos',
    scientificName: 'Epipremnum aureum',
    category: 'Indoor',
    plantSize: 'Medium Foliage (1 - 2 ft)',
    sunlight: 'Bright Indirect Light',
    watering: 'Once a Week',
    maintenance: 'Very Low (Hardy Beginner)',
    petFriendly: false,
    airPurifying: true,
    vastuAuspicious: true,
    flowering: false,
    placement: 'Living Room Corner',
    suggestedPriceInr: 199,
    suggestedCompareInr: 299,
    url: 'https://images.unsplash.com/photo-1596724803273-04ef9647e307?auto=format&fit=crop&w=800&q=80',
    description: 'Fast growing trailing vine.',
    soilTip: 'Well aerated potting soil.',
  },
];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function computeStockStatus(stock: number): PlantStockStatus {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 10) return 'Low Stock';
  return 'In Stock';
}

export function generateSuggestedSku(name: string, category: string): string {
  const clean = name.replace(/[^a-zA-Z0-9 ]/g, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const initials = words.slice(0, 3).map((w) => w.substring(0, 3).toUpperCase()).join('-');
  const num = Math.floor(100 + Math.random() * 900);
  return `GW-PLN-${initials || 'PLN'}-${num}`;
}

export function generateGamlaSku(name: string, material: string, diameter: string): string {
  const n = name.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.substring(0, 3).toUpperCase()).join('-');
  const m = material.substring(0, 4).replace(/[^a-zA-Z]/g, '').toUpperCase();
  const d = (diameter.match(/\d+/) || ['00'])[0].padStart(2, '0');
  return `GW-POT-${m || 'POT'}-${n || 'GML'}-${d}`;
}

export function generateFertilizerSku(name: string, packSize: string): string {
  const n = name.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.substring(0, 3).toUpperCase()).join('-');
  const p = packSize.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const num = Math.floor(10 + Math.random() * 90);
  return `GW-FRT-${n || 'MIX'}-${p || 'STD'}-${num}`;
}
