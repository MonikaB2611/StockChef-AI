import {
  ChefRecipe,
  ComputedAlert,
  GroceryPlanItem,
  IngredientItem,
  IngredientUnit,
  ResolvedAlertRecord,
  StockStatusLevel,
} from '../types/inventory';

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysUntilExpiry(expiryDate: string, todayIso = getTodayIsoDate()): number | null {
  if (!expiryDate) return null;
  const [ey, em, ed] = expiryDate.split('-').map(Number);
  const [ty, tm, td] = todayIso.split('-').map(Number);
  if (!ey || !em || !ed || !ty || !tm || !td) return null;
  const expUtc = Date.UTC(ey, em - 1, ed);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((expUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

export interface EvaluatedStatus {
  level: StockStatusLevel;
  label: string;
  detail: string;
  daysUntilExpiry: number | null;
  isExpired: boolean;
  isExpiringSoon: boolean;
  isOutOfStock: boolean;
  isLowStock: boolean;
}

export function evaluateIngredientStatus(
  item: IngredientItem,
  todayIso = getTodayIsoDate()
): EvaluatedStatus {
  const days = getDaysUntilExpiry(item.expiryDate, todayIso);
  const isExpired = days !== null && days < 0;
  const isExpiringSoon = days !== null && days >= 0 && days <= 3;
  const isOutOfStock = item.quantity <= 0;
  const isLowStock = item.quantity > 0 && item.quantity <= item.minStockLevel;

  if (isExpired) {
    return {
      level: 'critical',
      label: 'Expired or critical',
      detail: `Expired ${Math.abs(days!)} day${Math.abs(days!) === 1 ? '' : 's'} ago`,
      daysUntilExpiry: days,
      isExpired,
      isExpiringSoon,
      isOutOfStock,
      isLowStock,
    };
  }

  if (isOutOfStock) {
    return {
      level: 'critical',
      label: 'Expired or critical',
      detail: 'Out of stock — restock now',
      daysUntilExpiry: days,
      isExpired,
      isExpiringSoon,
      isOutOfStock,
      isLowStock,
    };
  }

  if (days !== null && days <= 1) {
    return {
      level: 'critical',
      label: 'Expired or critical',
      detail: days === 0 ? 'Expires today' : 'Expires tomorrow',
      daysUntilExpiry: days,
      isExpired,
      isExpiringSoon,
      isOutOfStock,
      isLowStock,
    };
  }

  if (isLowStock) {
    return {
      level: 'low',
      label: 'Low stock',
      detail: `Below par (${item.minStockLevel} ${item.unit})`,
      daysUntilExpiry: days,
      isExpired,
      isExpiringSoon,
      isOutOfStock,
      isLowStock,
    };
  }

  if (isExpiringSoon && days !== null) {
    return {
      level: 'low',
      label: 'Low stock',
      detail: `Expires in ${days} days`,
      daysUntilExpiry: days,
      isExpired,
      isExpiringSoon,
      isOutOfStock,
      isLowStock,
    };
  }

  return {
    level: 'sufficient',
    label: 'Sufficient stock',
    detail: days !== null ? `Fresh (${days}d left)` : 'Stock healthy',
    daysUntilExpiry: days,
    isExpired,
    isExpiringSoon,
    isOutOfStock,
    isLowStock,
  };
}

export function generateComputedAlerts(
  items: IngredientItem[],
  resolvedRecords: ResolvedAlertRecord[],
  todayIso = getTodayIsoDate()
): ComputedAlert[] {
  const resolvedSet = new Set(resolvedRecords.map((r) => r.alertKey));
  const resolvedMap = new Map(resolvedRecords.map((r) => [r.alertKey, r.resolvedAt]));
  const alerts: ComputedAlert[] = [];

  for (const item of items) {
    const days = getDaysUntilExpiry(item.expiryDate, todayIso);

    if (days !== null && days < 0) {
      const alertKey = `${item.id}::expired::${item.expiryDate}`;
      alerts.push({
        alertKey,
        ingredientId: item.id,
        ingredientName: item.name,
        category: item.category,
        type: 'expired',
        severity: 'critical',
        title: `${item.name} has expired`,
        description: `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago (${item.expiryDate}). Inspect and discard or replace stock.`,
        currentQuantity: item.quantity,
        minStockLevel: item.minStockLevel,
        unit: item.unit,
        expiryDate: item.expiryDate,
        daysUntilExpiry: days,
        resolved: resolvedSet.has(alertKey),
        resolvedAt: resolvedMap.get(alertKey),
      });
    } else if (days !== null && days >= 0 && days <= 3) {
      const alertKey = `${item.id}::expiring::${item.expiryDate}`;
      alerts.push({
        alertKey,
        ingredientId: item.id,
        ingredientName: item.name,
        category: item.category,
        type: 'expiring_soon',
        severity: days <= 1 ? 'critical' : 'warning',
        title: `${item.name} nearing expiry`,
        description:
          days === 0
            ? `Expires today (${item.expiryDate}). Prioritize for today's service.`
            : `Expires in ${days} day${days === 1 ? '' : 's'} (${item.expiryDate}). Use first to prevent waste.`,
        currentQuantity: item.quantity,
        minStockLevel: item.minStockLevel,
        unit: item.unit,
        expiryDate: item.expiryDate,
        daysUntilExpiry: days,
        resolved: resolvedSet.has(alertKey),
        resolvedAt: resolvedMap.get(alertKey),
      });
    }

    if (item.quantity <= 0) {
      const alertKey = `${item.id}::out_of_stock::${item.quantity}`;
      alerts.push({
        alertKey,
        ingredientId: item.id,
        ingredientName: item.name,
        category: item.category,
        type: 'out_of_stock',
        severity: 'critical',
        title: `${item.name} is out of stock`,
        description: `0 ${item.unit} remaining (par level: ${item.minStockLevel} ${item.unit}). Immediate restock required.`,
        currentQuantity: item.quantity,
        minStockLevel: item.minStockLevel,
        unit: item.unit,
        expiryDate: item.expiryDate,
        daysUntilExpiry: days,
        resolved: resolvedSet.has(alertKey),
        resolvedAt: resolvedMap.get(alertKey),
      });
    } else if (item.quantity <= item.minStockLevel) {
      const alertKey = `${item.id}::low_stock::${item.quantity}::${item.minStockLevel}`;
      alerts.push({
        alertKey,
        ingredientId: item.id,
        ingredientName: item.name,
        category: item.category,
        type: 'low_stock',
        severity: 'warning',
        title: `${item.name} is running low`,
        description: `${item.quantity} ${item.unit} left, at or below minimum stock of ${item.minStockLevel} ${item.unit}.`,
        currentQuantity: item.quantity,
        minStockLevel: item.minStockLevel,
        unit: item.unit,
        expiryDate: item.expiryDate,
        daysUntilExpiry: days,
        resolved: resolvedSet.has(alertKey),
        resolvedAt: resolvedMap.get(alertKey),
      });
    }
  }

  return alerts.sort((a, b) => {
    if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
    if (a.severity !== b.severity) return a.severity === 'critical' ? -1 : 1;
    return a.ingredientName.localeCompare(b.ingredientName);
  });
}

export function buildBaselineGroceryList(
  items: IngredientItem[],
  horizon: 'daily' | 'weekly' = 'daily',
  todayIso = getTodayIsoDate()
): GroceryPlanItem[] {
  const list: GroceryPlanItem[] = [];
  const multiplier = horizon === 'weekly' ? 3 : 2;

  for (const item of items) {
    const status = evaluateIngredientStatus(item, todayIso);
    const needsStock = status.isOutOfStock || status.isLowStock || status.isExpired;
    if (!needsStock) continue;

    const targetLevel = Math.max(item.minStockLevel * multiplier, item.minStockLevel + 1);
    const recommendedQty = status.isExpired
      ? targetLevel
      : Math.max(1, Number((targetLevel - item.quantity).toFixed(2)));

    list.push({
      id: `groc_${horizon}_${item.id}`,
      name: item.name,
      category: item.category,
      quantity: recommendedQty,
      unit: item.unit,
      priority: status.isOutOfStock || status.isExpired ? 'urgent' : 'recommended',
      reason: status.isExpired
        ? 'Replace expired stock'
        : status.isOutOfStock
          ? 'Out of stock'
          : `Below par (${item.quantity}/${item.minStockLevel} ${item.unit})`,
      purchased: false,
      unitPrice: item.unitPrice,
      linkedIngredientId: item.id,
      horizon,
    });
  }

  return list;
}

/**
 * Converts compatible units (kg <-> grams) for accurate recipe stock comparison.
 */
function convertUnit(qty: number, fromUnit: IngredientUnit, toUnit: IngredientUnit): number | null {
  if (fromUnit === toUnit) return qty;
  if (fromUnit === 'kg' && toUnit === 'grams') return qty * 1000;
  if (fromUnit === 'grams' && toUnit === 'kg') return qty / 1000;
  return null;
}

export interface RecipeStockCheckItem {
  ingredientName: string;
  requiredQty: number;
  requiredUnit: IngredientUnit;
  availableQty: number;
  availableUnit: IngredientUnit;
  missingQty: number;
  status: 'available' | 'partial' | 'missing';
  matchedInventoryName?: string;
}

export function compareRecipeWithInventory(
  recipe: ChefRecipe,
  targetServings: number,
  inventory: IngredientItem[]
): RecipeStockCheckItem[] {
  const scale = targetServings / Math.max(1, recipe.servings);

  return recipe.ingredients.map((req) => {
    const requiredQty = Number((req.quantity * scale).toFixed(2));
    const reqLower = req.name.toLowerCase();

    const matched = inventory.find((inv) => {
      const invLower = inv.name.toLowerCase();
      return invLower === reqLower || invLower.includes(reqLower) || reqLower.includes(invLower);
    });

    if (!matched || matched.quantity <= 0) {
      return {
        ingredientName: req.name,
        requiredQty,
        requiredUnit: req.unit,
        availableQty: 0,
        availableUnit: req.unit,
        missingQty: requiredQty,
        status: 'missing',
      };
    }

    const convertedAvailable = convertUnit(matched.quantity, matched.unit, req.unit);
    if (convertedAvailable === null) {
      // Different incompatible units (e.g. pieces vs kg) — treat as partial/check manually
      return {
        ingredientName: req.name,
        requiredQty,
        requiredUnit: req.unit,
        availableQty: matched.quantity,
        availableUnit: matched.unit,
        missingQty: 0,
        status: 'available',
        matchedInventoryName: matched.name,
      };
    }

    const diff = Number((requiredQty - convertedAvailable).toFixed(2));
    if (diff <= 0) {
      return {
        ingredientName: req.name,
        requiredQty,
        requiredUnit: req.unit,
        availableQty: Number(convertedAvailable.toFixed(2)),
        availableUnit: req.unit,
        missingQty: 0,
        status: 'available',
        matchedInventoryName: matched.name,
      };
    }

    return {
      ingredientName: req.name,
      requiredQty,
      requiredUnit: req.unit,
      availableQty: Number(convertedAvailable.toFixed(2)),
      availableUnit: req.unit,
      missingQty: diff,
      status: 'partial',
      matchedInventoryName: matched.name,
    };
  });
}
