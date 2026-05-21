export type ClothingCategory = 'top' | 'bottom' | 'outer' | 'dress' | 'shoes' | 'accessory';

export const CATEGORY_LABELS: Record<ClothingCategory, string> = {
  top: '상의',
  bottom: '하의',
  outer: '아우터',
  dress: '원피스',
  shoes: '신발',
  accessory: '잡화/소품'
};

export type Season = '봄' | '여름' | '가을' | '겨울' | '사계절';

export interface ClothingItem {
  id: string;
  name: string;
  category: ClothingCategory;
  seasons: Season[];
  color: string;
  colorHex: string;
  material: string;
  style: string;
  imageUrl: string; // Base64 or standard visual asset
  createdAt: string;
  memo?: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  category: ClothingCategory;
  season: Season;
  color: string;
  colorHex: string;
  whyNeeded: string;
  priority: '상' | '중' | '하';
  estimatedPrice?: string;
  hasBought: boolean;
  createdAt: string;
}

export interface Outfit {
  id: string;
  name: string;
  items: string[]; // List of ClothingItem IDs
  styleNote: string;
  season: Season;
  createdAt: string;
}
