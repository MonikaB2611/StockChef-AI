import {
  ActivityLogEntry,
  ChefRecipe,
  GroceryPlanItem,
  IngredientItem,
  ResolvedAlertRecord,
  normalizeCategory,
} from '../types/inventory';
import { addDaysToIsoDate, getTodayIsoDate } from '../utils/inventoryStatus';

const KEYS = {
  INVENTORY: 'stockchef_inventory_v1',
  HISTORY: 'stockchef_history_v1',
  RESOLVED_ALERTS: 'stockchef_resolved_alerts_v1',
  GROCERY_LIST: 'stockchef_grocery_list_v1',
  CUSTOM_RECIPES: 'stockchef_custom_recipes_v1',
} as const;

export interface InventoryRepository {
  getInventory(): IngredientItem[];
  saveInventory(items: IngredientItem[]): void;
  getHistory(): ActivityLogEntry[];
  saveHistory(entries: ActivityLogEntry[]): void;
  getResolvedAlerts(): ResolvedAlertRecord[];
  saveResolvedAlerts(records: ResolvedAlertRecord[]): void;
  getGroceryList(): GroceryPlanItem[];
  saveGroceryList(items: GroceryPlanItem[]): void;
  getCustomRecipes(): ChefRecipe[];
  saveCustomRecipes(recipes: ChefRecipe[]): void;
  clearAll(): void;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to persist data to localStorage:', err);
  }
}

export const localStorageInventoryRepo: InventoryRepository = {
  getInventory: () => {
    const items = safeReadJson<IngredientItem[]>(KEYS.INVENTORY, []);
    return items.map((item) => ({
      ...item,
      category: normalizeCategory(item.category),
    }));
  },
  saveInventory: (items) => safeWriteJson(KEYS.INVENTORY, items),
  getHistory: () => safeReadJson<ActivityLogEntry[]>(KEYS.HISTORY, []),
  saveHistory: (entries) => safeWriteJson(KEYS.HISTORY, entries.slice(0, 60)),
  getResolvedAlerts: () => safeReadJson<ResolvedAlertRecord[]>(KEYS.RESOLVED_ALERTS, []),
  saveResolvedAlerts: (records) => safeWriteJson(KEYS.RESOLVED_ALERTS, records),
  getGroceryList: () => {
    const list = safeReadJson<GroceryPlanItem[]>(KEYS.GROCERY_LIST, []);
    return list.map((g) => ({ ...g, category: normalizeCategory(g.category) }));
  },
  saveGroceryList: (items) => safeWriteJson(KEYS.GROCERY_LIST, items),
  getCustomRecipes: () => safeReadJson<ChefRecipe[]>(KEYS.CUSTOM_RECIPES, []),
  saveCustomRecipes: (recipes) => safeWriteJson(KEYS.CUSTOM_RECIPES, recipes),
  clearAll: () => {
    window.localStorage.removeItem(KEYS.INVENTORY);
    window.localStorage.removeItem(KEYS.HISTORY);
    window.localStorage.removeItem(KEYS.RESOLVED_ALERTS);
    window.localStorage.removeItem(KEYS.GROCERY_LIST);
    window.localStorage.removeItem(KEYS.CUSTOM_RECIPES);
  },
};

export function createDemoInventory(): IngredientItem[] {
  const today = getTodayIsoDate();
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'demo_tomatoes',
      name: 'Tomatoes',
      category: 'Vegetables',
      quantity: 12,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -2),
      expiryDate: addDaysToIsoDate(today, 3),
      minStockLevel: 6,
      imageUrl: '/src/assets/images/scan_sample_produce_1796358666213.jpg',
      notes: 'Main Garde-Manger Chiller',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_spinach',
      name: 'Spinach',
      category: 'Vegetables',
      quantity: 1.5,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -3),
      expiryDate: addDaysToIsoDate(today, 1),
      minStockLevel: 3,
      imageUrl: '/src/assets/images/cat_vegetables_fresh_1796358667258.jpg',
      notes: 'Low stock & expires tomorrow',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_paneer',
      name: 'Paneer',
      category: 'Dairy & Cheese',
      quantity: 6,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -1),
      expiryDate: addDaysToIsoDate(today, 4),
      minStockLevel: 4,
      notes: 'Indian Kitchen Chiller 2',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_butter',
      name: 'Butter',
      category: 'Dairy & Cheese',
      quantity: 8,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -5),
      expiryDate: addDaysToIsoDate(today, 22),
      minStockLevel: 4,
      imageUrl: '/src/assets/images/scan_sample_pantry_1796358666691.jpg',
      notes: 'Pastry & Sauce Station',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_cream',
      name: 'Cream',
      category: 'Dairy & Cheese',
      quantity: 2.5,
      unit: 'litres',
      purchaseDate: addDaysToIsoDate(today, -4),
      expiryDate: addDaysToIsoDate(today, 2),
      minStockLevel: 5,
      notes: 'Low stock — dairy walk-in',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_basmati',
      name: 'Basmati Rice',
      category: 'Grains & Pulses',
      quantity: 28,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -14),
      expiryDate: addDaysToIsoDate(today, 180),
      minStockLevel: 12,
      imageUrl: '/src/assets/images/cat_spices_grains_1796358667451.jpg',
      notes: 'Dry Pantry Bin 1',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_chicken_breast',
      name: 'Chicken Breast',
      category: 'Meat & Poultry',
      quantity: 7,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -1),
      expiryDate: addDaysToIsoDate(today, 2),
      minStockLevel: 6,
      notes: 'Butchery Walk-in 0–2°C',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_salmon',
      name: 'Salmon',
      category: 'Seafood',
      quantity: 3,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -3),
      expiryDate: addDaysToIsoDate(today, -1),
      minStockLevel: 4,
      notes: 'Seafood Ice Chest — inspect/discard',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_prawns',
      name: 'Prawns',
      category: 'Seafood',
      quantity: 4.5,
      unit: 'kg',
      purchaseDate: today,
      expiryDate: addDaysToIsoDate(today, 2),
      minStockLevel: 3,
      notes: 'Fresh morning delivery',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_mushrooms',
      name: 'Mushrooms',
      category: 'Vegetables',
      quantity: 2,
      unit: 'kg',
      purchaseDate: addDaysToIsoDate(today, -2),
      expiryDate: addDaysToIsoDate(today, 2),
      minStockLevel: 3,
      notes: 'Risotto & soup prep',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_brioche',
      name: 'Burger Buns',
      category: 'Bakery',
      quantity: 0,
      unit: 'pieces',
      purchaseDate: addDaysToIsoDate(today, -3),
      expiryDate: addDaysToIsoDate(today, 2),
      minStockLevel: 24,
      notes: 'Out of stock — reorder from bakery',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo_turmeric',
      name: 'Turmeric',
      category: 'Spices & Herbs',
      quantity: 450,
      unit: 'grams',
      purchaseDate: addDaysToIsoDate(today, -30),
      expiryDate: addDaysToIsoDate(today, 240),
      minStockLevel: 500,
      imageUrl: '/src/assets/images/cat_spices_grains_1796358667451.jpg',
      source: 'demo',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
