import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CatalogueItem,
  INGREDIENT_CATEGORIES,
  INGREDIENT_UNITS,
  IngredientCategory,
  IngredientItem,
  IngredientUnit,
} from '../types/inventory';
import { CATEGORY_META } from '../utils/categoryVisuals';
import { addDaysToIsoDate, getTodayIsoDate } from '../utils/inventoryStatus';

export interface IngredientFormValues {
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: IngredientUnit;
  purchaseDate: string;
  expiryDate: string;
  minStockLevel: number;
  unitPrice?: number;
  notes?: string;
  imageUrl?: string;
  source?: IngredientItem['source'];
}

interface IngredientFormModalProps {
  open: boolean;
  initialItem?: IngredientItem | null;
  catalogueSeed?: CatalogueItem | null;
  onClose: () => void;
  onSave: (values: IngredientFormValues) => void;
}

export function IngredientFormModal({
  open,
  initialItem,
  catalogueSeed,
  onClose,
  onSave,
}: IngredientFormModalProps) {
  const today = getTodayIsoDate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<IngredientCategory>('Vegetables');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<IngredientUnit>('kg');
  const [purchaseDate, setPurchaseDate] = useState(today);
  const [expiryDate, setExpiryDate] = useState(addDaysToIsoDate(today, 6));
  const [minStockLevel, setMinStockLevel] = useState('2');
  const [unitPrice, setUnitPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialItem) {
      setName(initialItem.name);
      setCategory(initialItem.category);
      setQuantity(String(initialItem.quantity));
      setUnit(initialItem.unit);
      setPurchaseDate(initialItem.purchaseDate);
      setExpiryDate(initialItem.expiryDate);
      setMinStockLevel(String(initialItem.minStockLevel));
      setUnitPrice(initialItem.unitPrice !== undefined ? String(initialItem.unitPrice) : '');
      setNotes(initialItem.notes || '');
    } else if (catalogueSeed) {
      setName(catalogueSeed.name);
      setCategory(catalogueSeed.category);
      setQuantity('');
      setUnit(catalogueSeed.defaultUnit);
      setPurchaseDate(today);
      setExpiryDate(addDaysToIsoDate(today, catalogueSeed.typicalShelfLifeDays));
      setMinStockLevel(String(catalogueSeed.defaultMinStock));
      setUnitPrice('');
      setNotes(catalogueSeed.storageTip);
    } else {
      const defDays = CATEGORY_META.Vegetables.defaultShelfLifeDays;
      setName('');
      setCategory('Vegetables');
      setQuantity('');
      setUnit('kg');
      setPurchaseDate(today);
      setExpiryDate(addDaysToIsoDate(today, defDays));
      setMinStockLevel('4');
      setUnitPrice('');
      setNotes('');
    }
  }, [open, initialItem, catalogueSeed, today]);

  if (!open) return null;

  const handleCategoryChange = (nextCategory: IngredientCategory) => {
    setCategory(nextCategory);
    if (!initialItem && !catalogueSeed) {
      const days = CATEGORY_META[nextCategory].defaultShelfLifeDays;
      setExpiryDate(addDaysToIsoDate(purchaseDate || today, days));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedQty = Number(quantity);
    const parsedMin = Number(minStockLevel);
    const parsedPrice = unitPrice.trim() ? Number(unitPrice) : undefined;

    if (!trimmedName) {
      setError('Please enter an ingredient name.');
      return;
    }
    if (quantity.trim() === '' || Number.isNaN(parsedQty) || parsedQty < 0) {
      setError('Please enter a valid non-negative quantity.');
      return;
    }
    if (minStockLevel.trim() === '' || Number.isNaN(parsedMin) || parsedMin < 0) {
      setError('Please enter a valid minimum stock threshold.');
      return;
    }
    if (parsedPrice !== undefined && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setError('Unit price must be a positive number.');
      return;
    }
    if (!purchaseDate || !expiryDate) {
      setError('Please provide both purchase and expiry dates.');
      return;
    }

    onSave({
      name: trimmedName,
      category,
      quantity: parsedQty,
      unit,
      purchaseDate,
      expiryDate,
      minStockLevel: parsedMin,
      unitPrice: parsedPrice,
      notes: notes.trim() || undefined,
      imageUrl: initialItem?.imageUrl ?? catalogueSeed?.imageUrl,
      source: initialItem ? initialItem.source : catalogueSeed ? 'catalogue' : 'manual',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#081E15]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ingredient-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[#C8A45D]/45 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0C2B1E] text-white border-b border-[#C8A45D]/30">
          <h2 id="ingredient-modal-title" className="font-luxury text-xl font-semibold">
            {initialItem
              ? 'Edit Kitchen Ingredient'
              : catalogueSeed
                ? `Log ${catalogueSeed.name} to Inventory`
                : 'Add Ingredient to Inventory'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#FAF6EE]/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="ing-name" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
              Ingredient Name
            </label>
            <input
              id="ing-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Fresh Paneer"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] placeholder:text-[#8A948D] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ing-category" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Category
              </label>
              <select
                id="ing-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as IngredientCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              >
                {INGREDIENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ing-unit" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Unit
              </label>
              <select
                id="ing-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as IngredientUnit)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              >
                {INGREDIENT_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ing-qty" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Current Quantity ({unit})
              </label>
              <input
                id="ing-qty"
                type="number"
                step="any"
                min="0"
                autoFocus={Boolean(catalogueSeed)}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter exact stock"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C8A45D] bg-white text-sm text-[#14221B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              />
            </div>

            <div>
              <label htmlFor="ing-min" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Minimum Par Level ({unit})
              </label>
              <input
                id="ing-min"
                type="number"
                step="any"
                min="0"
                value={minStockLevel}
                onChange={(e) => setMinStockLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ing-purchase" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Purchase Date
              </label>
              <input
                id="ing-purchase"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              />
            </div>

            <div>
              <label htmlFor="ing-expiry" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Expiry Date
              </label>
              <input
                id="ing-expiry"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ing-price" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Unit Price (Optional)
              </label>
              <input
                id="ing-price"
                type="number"
                step="0.01"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="Actual supplier rate"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              />
            </div>

            <div>
              <label htmlFor="ing-notes" className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Storage Notes (Optional)
              </label>
              <input
                id="ing-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Cold room B, shelf 2"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E7DEC9]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#4B5B51] hover:bg-[#FAF6EE] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0C2B1E] hover:bg-[#113928] border border-[#C8A45D]/40 transition-colors cursor-pointer"
            >
              {initialItem ? 'Save Changes' : 'Save to Inventory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
