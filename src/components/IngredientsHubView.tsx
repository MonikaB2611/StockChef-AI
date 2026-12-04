import { useMemo, useState } from 'react';
import { Camera, Check, Plus, Search, UtensilsCrossed } from 'lucide-react';
import { HOTEL_INGREDIENT_CATALOGUE } from '../data/ingredientCatalogue';
import {
  CatalogueItem,
  INGREDIENT_CATEGORIES,
  IngredientCategory,
  IngredientItem,
} from '../types/inventory';
import { CATEGORY_META } from '../utils/categoryVisuals';
import { IngredientScanner } from './IngredientScanner';

interface IngredientsHubViewProps {
  initialTab?: 'catalogue' | 'scanner';
  inventory: IngredientItem[];
  onAddFromCatalogue: (item: CatalogueItem) => void;
  onAddConfirmedScanned: (
    items: Array<Omit<IngredientItem, 'id' | 'createdAt' | 'updatedAt'>>
  ) => void;
  onGoToInventory: () => void;
}

const CATALOGUE_CATEGORIES = INGREDIENT_CATEGORIES.filter((c) => c !== 'Other');

export function IngredientsHubView({
  initialTab = 'catalogue',
  inventory,
  onAddFromCatalogue,
  onAddConfirmedScanned,
  onGoToInventory,
}: IngredientsHubViewProps) {
  const [tab, setTab] = useState<'catalogue' | 'scanner'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | IngredientCategory>('All');

  const inventoryByName = useMemo(() => {
    const map = new Map<string, IngredientItem>();
    for (const inv of inventory) {
      map.set(inv.name.toLowerCase(), inv);
    }
    return map;
  }, [inventory]);

  const filteredCatalogue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HOTEL_INGREDIENT_CATALOGUE.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (q) {
        const hay = `${item.name} ${item.category} ${item.culinaryNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Mode Switch Header */}
      <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F4EDE0] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('catalogue')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'catalogue'
                ? 'bg-[#0C2B1E] text-white shadow-sm'
                : 'text-[#4E5E54] hover:text-[#0C2B1E]'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
            <span>Hotel Ingredient Catalogue ({HOTEL_INGREDIENT_CATALOGUE.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('scanner')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'scanner'
                ? 'bg-[#0C2B1E] text-white shadow-sm'
                : 'text-[#4E5E54] hover:text-[#0C2B1E]'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
            <span>AI Photo Scanner</span>
          </button>
        </div>

        <p className="text-xs text-[#5B6960]">
          {tab === 'catalogue'
            ? 'Browse curated culinary staples and log exact stock into your hotel kitchen.'
            : 'Photograph deliveries or prep tables for Gemini Vision identification.'}
        </p>
      </div>

      {tab === 'scanner' ? (
        <IngredientScanner
          onAddConfirmedIngredients={onAddConfirmedScanned}
          onGoToInventory={onGoToInventory}
        />
      ) : (
        <div className="space-y-5">
          {/* Search & 10-Category Filter */}
          <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#6B7970] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tomatoes, paneer, saffron, salmon..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] placeholder:text-[#8A948D] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
                />
              </div>
              <span className="text-xs text-[#5B6960] font-mono tabular-nums">
                Showing {filteredCatalogue.length} ingredients
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === 'All'
                    ? 'bg-[#0C2B1E] text-[#E4D0A3] font-semibold'
                    : 'bg-[#FAF6EE] text-[#4E5E54] hover:bg-[#F4EDE0]'
                }`}
              >
                All Categories
              </button>
              {CATALOGUE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCategory === category
                      ? 'bg-[#0C2B1E] text-[#E4D0A3] font-semibold'
                      : 'bg-[#FAF6EE] text-[#4E5E54] hover:bg-[#F4EDE0]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {filteredCatalogue.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/35 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0C2B1E]">
                No catalogue ingredients match your search
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 rounded-xl bg-[#FAF6EE] border border-[#C8A45D]/40 text-xs font-semibold text-[#0C2B1E] cursor-pointer"
              >
                Reset Catalogue Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCatalogue.map((item) => {
                const meta = CATEGORY_META[item.category];
                const Icon = meta.icon;
                const stocked = inventoryByName.get(item.name.toLowerCase());

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden flex flex-col justify-between hover:border-[#0C2B1E]/60 transition-colors"
                  >
                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-xl ${meta.tintBg} ${meta.tintText} flex items-center justify-center shrink-0 overflow-hidden border border-[#C8A45D]/25`}
                          >
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Icon className="w-6 h-6" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-luxury text-lg font-semibold text-[#0C2B1E] truncate">
                              {item.name}
                            </h3>
                            <p className="text-xs text-[#A8823B] font-medium truncate">
                              {item.category}
                            </p>
                          </div>
                        </div>

                        {stocked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#11693A] whitespace-nowrap shrink-0">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span className="font-mono tabular-nums">
                              {stocked.quantity} {stocked.unit}
                            </span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#4E5E54] leading-relaxed">
                        {item.culinaryNote}
                      </p>

                      <div className="text-[11px] text-[#6B7970] pt-1 border-t border-[#EFE8D8] space-y-0.5">
                        <p>
                          Default Unit:{' '}
                          <span className="font-medium text-[#14221B]">{item.defaultUnit}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          Suggested Par:{' '}
                          <span className="font-mono tabular-nums font-medium text-[#14221B]">
                            {item.defaultMinStock} {item.defaultUnit}
                          </span>
                        </p>
                        <p className="truncate">Storage: {item.storageTip}</p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#FAF6EE]/70 border-t border-[#EFE8D8] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#6B7970] tabular-nums">
                        Shelf life ~{item.typicalShelfLifeDays}d
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddFromCatalogue(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
                        <span>{stocked ? 'Log More Stock' : 'Add to Inventory'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
