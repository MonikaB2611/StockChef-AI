import {
  Apple,
  Beef,
  Carrot,
  Croissant,
  Fish,
  Flame,
  Milk,
  Nut,
  Package,
  Soup,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import { IngredientCategory } from '../types/inventory';

export interface CategoryMeta {
  icon: LucideIcon;
  tintBg: string;
  tintText: string;
  defaultShelfLifeDays: number;
}

export const CATEGORY_META: Record<IngredientCategory, CategoryMeta> = {
  Vegetables: {
    icon: Carrot,
    tintBg: 'bg-[#E5EFE9]',
    tintText: 'text-[#0C2B1E]',
    defaultShelfLifeDays: 6,
  },
  Fruits: {
    icon: Apple,
    tintBg: 'bg-[#FBF3E4]',
    tintText: 'text-[#8C5E14]',
    defaultShelfLifeDays: 7,
  },
  'Dairy & Cheese': {
    icon: Milk,
    tintBg: 'bg-[#EDF3F7]',
    tintText: 'text-[#1E445A]',
    defaultShelfLifeDays: 10,
  },
  'Meat & Poultry': {
    icon: Beef,
    tintBg: 'bg-[#F7EAE8]',
    tintText: 'text-[#7F2323]',
    defaultShelfLifeDays: 3,
  },
  Seafood: {
    icon: Fish,
    tintBg: 'bg-[#E6F2F6]',
    tintText: 'text-[#184B61]',
    defaultShelfLifeDays: 2,
  },
  'Grains & Pulses': {
    icon: Wheat,
    tintBg: 'bg-[#F5EFE2]',
    tintText: 'text-[#664D1E]',
    defaultShelfLifeDays: 180,
  },
  Bakery: {
    icon: Croissant,
    tintBg: 'bg-[#F6EFE6]',
    tintText: 'text-[#6E451F]',
    defaultShelfLifeDays: 4,
  },
  'Spices & Herbs': {
    icon: Flame,
    tintBg: 'bg-[#F8EEE6]',
    tintText: 'text-[#8B3D14]',
    defaultShelfLifeDays: 240,
  },
  'Sauces & Condiments': {
    icon: Soup,
    tintBg: 'bg-[#F3ECE6]',
    tintText: 'text-[#5C3A21]',
    defaultShelfLifeDays: 90,
  },
  'Nuts & Dried Fruits': {
    icon: Nut,
    tintBg: 'bg-[#F4EFE4]',
    tintText: 'text-[#5C4B28]',
    defaultShelfLifeDays: 180,
  },
  Other: {
    icon: Package,
    tintBg: 'bg-[#EFECE5]',
    tintText: 'text-[#4B554E]',
    defaultShelfLifeDays: 30,
  },
};
