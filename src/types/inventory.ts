export type IngredientCategory =
  | 'Vegetables'
  | 'Fruits'
  | 'Dairy & Cheese'
  | 'Meat & Poultry'
  | 'Seafood'
  | 'Grains & Pulses'
  | 'Bakery'
  | 'Spices & Herbs'
  | 'Sauces & Condiments'
  | 'Nuts & Dried Fruits'
  | 'Other';

export const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  'Vegetables',
  'Fruits',
  'Dairy & Cheese',
  'Meat & Poultry',
  'Seafood',
  'Grains & Pulses',
  'Bakery',
  'Spices & Herbs',
  'Sauces & Condiments',
  'Nuts & Dried Fruits',
  'Other',
];

export function normalizeCategory(raw: string): IngredientCategory {
  if (INGREDIENT_CATEGORIES.includes(raw as IngredientCategory)) {
    return raw as IngredientCategory;
  }
  const map: Record<string, IngredientCategory> = {
    Dairy: 'Dairy & Cheese',
    Meat: 'Meat & Poultry',
    Grains: 'Grains & Pulses',
    Pulses: 'Grains & Pulses',
    Spices: 'Spices & Herbs',
  };
  return map[raw] || 'Other';
}

export type IngredientUnit = 'kg' | 'grams' | 'litres' | 'pieces';

export const INGREDIENT_UNITS: IngredientUnit[] = ['kg', 'grams', 'litres', 'pieces'];

export type StockStatusLevel = 'sufficient' | 'low' | 'critical';

export interface IngredientItem {
  id: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: IngredientUnit;
  purchaseDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  minStockLevel: number;
  unitPrice?: number;
  imageUrl?: string;
  notes?: string;
  source?: 'manual' | 'ai_scan' | 'catalogue' | 'demo';
  createdAt: string;
  updatedAt: string;
}

export interface CatalogueItem {
  id: string;
  name: string;
  category: IngredientCategory;
  defaultUnit: IngredientUnit;
  defaultMinStock: number;
  typicalShelfLifeDays: number;
  storageTip: string;
  culinaryNote: string;
  imageUrl?: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action:
    | 'scanned'
    | 'added'
    | 'updated'
    | 'deleted'
    | 'resolved_alert'
    | 'purchased'
    | 'demo_loaded';
  summary: string;
  itemName?: string;
}

export interface DetectedIngredientDraft {
  id: string;
  name: string;
  category: IngredientCategory;
  suggestedUnit: IngredientUnit;
  visualObservation: string;
  typicalShelfLifeDays: number;
  quantity: string;
  unit: IngredientUnit;
  purchaseDate: string;
  expiryDate: string;
  minStockLevel: string;
  confirmed: boolean;
}

export interface ScanAnalysisResponse {
  isClear: boolean;
  clarityMessage: string;
  detectedIngredients: Array<{
    name: string;
    category: IngredientCategory;
    suggestedUnit: IngredientUnit;
    visualObservation: string;
    typicalShelfLifeDays: number;
  }>;
}

export interface ComputedAlert {
  alertKey: string;
  ingredientId: string;
  ingredientName: string;
  category: IngredientCategory;
  type: 'expired' | 'expiring_soon' | 'out_of_stock' | 'low_stock';
  severity: 'critical' | 'warning';
  title: string;
  description: string;
  currentQuantity: number;
  minStockLevel: number;
  unit: IngredientUnit;
  expiryDate: string;
  daysUntilExpiry: number | null;
  resolved: boolean;
  resolvedAt?: string;
}

export interface ResolvedAlertRecord {
  alertKey: string;
  ingredientId: string;
  resolvedAt: string;
}

export interface GroceryPlanItem {
  id: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: IngredientUnit;
  priority: 'urgent' | 'recommended' | 'optional';
  reason: string;
  purchased: boolean;
  unitPrice?: number;
  linkedIngredientId?: string;
  horizon?: 'daily' | 'weekly';
}

export type RecipeCuisine =
  | 'Indian'
  | 'Italian'
  | 'Chinese & Asian'
  | 'Continental'
  | 'Desserts & Bakery'
  | 'Breakfast & Beverages';

export type RecipeFoodCategory =
  | 'Vegetarian'
  | 'Non-Vegetarian'
  | 'Vegan'
  | 'Seafood'
  | 'Pastry'
  | 'Beverage';

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: IngredientUnit;
  prepNote?: string;
}

export interface ChefRecipe {
  id: string;
  name: string;
  cuisine: RecipeCuisine;
  foodCategory: RecipeFoodCategory;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: 'Easy' | 'Medium' | 'Chef Signature';
  servings: number;
  description: string;
  imageUrl: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  nutrition: {
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
  };
  allergens: string[];
  platingStyle: string;
  isAiGenerated?: boolean;
}

export interface GeneratedHotelMenu {
  menuTitle: string;
  chefNote: string;
  sections: Array<{
    courseName: 'Starters' | 'Main Courses' | 'Side Dishes' | 'Desserts' | 'Beverages';
    dishes: Array<{
      name: string;
      description: string;
      dietaryTag: string;
      keyIngredients: string[];
    }>;
  }>;
  requiredIngredients: Array<{
    name: string;
    category: IngredientCategory;
    quantity: number;
    unit: IngredientUnit;
  }>;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  highlightedIngredients?: Array<{
    name: string;
    category: string;
    quantityLabel: string;
    statusNote: string;
  }>;
  suggestedRecipes?: Array<{
    title: string;
    cuisine: string;
    note: string;
  }>;
}

export type NavSection =
  | 'home'
  | 'ingredients'
  | 'inventory'
  | 'recipes'
  | 'alerts'
  | 'assistant';
