import { useMemo, useState } from 'react';
import {
  Camera,
  Database,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  INGREDIENT_CATEGORIES,
  IngredientCategory,
  IngredientItem,
  StockStatusLevel,
} from '../types/inventory';
import { CATEGORY_META } from '../utils/categoryVisuals';
import { evaluateIngredientStatus } from '../utils/inventoryStatus';
import { StatusLabel } from './StatusLabel';

interface InventoryViewProps {
  inventory: IngredientItem[];
  onOpenAddModal: () => void;
  onEditItem: (item: IngredientItem) => void;
  onDeleteItem: (id: string) => void;
  onAdjustQuantity: (id: string, delta: number) => void;
  onGoToScan: () => void;
  onLoadDemoData: () => void;
}

export function InventoryView({
  inventory,
  onOpenAddModal,
  onEditItem,
  onDeleteItem,
  onAdjustQuantity,
  onGoToScan,
  onLoadDemoData,
}: InventoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | IngredientCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | StockStatusLevel>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return inventory
      .filter((item) => {
        if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
        if (statusFilter !== 'all' && evaluateIngredientStatus(item).level !== statusFilter) {
          return false;
        }
        if (query) {
          const haystack = `${item.name} ${item.category} ${item.notes || ''}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [inventory, searchQuery, selectedCategory, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#6B7970] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inventory or storage station..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] placeholder:text-[#8A948D] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4EDE0] rounded-xl self-start md:self-auto">
            {(
              [
                { id: 'all', label: 'All Stock' },
                { id: 'sufficient', label: 'Sufficient' },
                { id: 'low', label: 'Low Stock' },
                { id: 'critical', label: 'Expired / Critical' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#0C2B1E] text-white shadow-sm font-semibold'
                    : 'text-[#4E5E54] hover:text-[#0C2B1E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-[#0C2B1E] text-[#E4D0A3] font-semibold'
                : 'bg-[#FAF6EE] text-[#4E5E54] hover:bg-[#F4EDE0]'
            }`}
          >
            All Categories
          </button>
          {INGREDIENT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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

      {inventory.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-10 text-center space-y-4">
          <h2 className="font-luxury text-2xl font-semibold text-[#0C2B1E]">
            No ingredients logged in hotel inventory yet
          </h2>
          <p className="text-sm text-[#5B6960] max-w-md mx-auto">
            Add items manually, select from the Ingredient Catalogue, scan a photo with Gemini AI,
            or load sample hotel stock for demonstration.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGoToScan}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#E4D0A3]" aria-hidden="true" />
              <span>Scan Ingredients</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE] hover:bg-[#F4EDE0] text-[#0C2B1E] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Manually</span>
            </button>
            <button
              type="button"
              onClick={onLoadDemoData}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#C8A45D]/60 bg-[#FBF7EC] hover:bg-[#F4EDE0] text-[#0C2B1E] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Database className="w-4 h-4 text-[#A8823B]" aria-hidden="true" />
              <span>Load Sample Hotel Stock</span>
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0C2B1E]">
            No ingredients match your current search or filter
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setStatusFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-[#FAF6EE] border border-[#DDD3BE] text-xs font-semibold text-[#0C2B1E] hover:bg-[#F4EDE0] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden md:block bg-white rounded-2xl border border-[#C8A45D]/40 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E7DEC9] bg-[#FAF6EE] text-xs font-semibold text-[#5B6960]">
                    <th className="py-3.5 px-5">Ingredient</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Quantity</th>
                    <th className="py-3.5 px-4">Purchased</th>
                    <th className="py-3.5 px-4">Expires</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE8D8] text-sm">
                  {filteredItems.map((item) => {
                    const meta = CATEGORY_META[item.category];
                    const Icon = meta.icon;
                    const status = evaluateIngredientStatus(item);

                    return (
                      <tr key={item.id} className="hover:bg-[#FAF6EE]/60 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl ${meta.tintBg} ${meta.tintText} flex items-center justify-center shrink-0 overflow-hidden border border-[#C8A45D]/20`}
                            >
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Icon className="w-5 h-5" aria-hidden="true" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#14221B] truncate">
                                {item.name}
                                {item.source === 'demo' && (
                                  <span className="ml-2 text-[11px] font-normal text-[#A8823B]">
                                    Demo
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-[#6B7970] truncate max-w-[230px]">
                                Par: {item.minStockLevel} {item.unit}
                                {item.notes ? ` · ${item.notes}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#4E5E54]">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onAdjustQuantity(item.id, -1)}
                              className="w-7 h-7 rounded-lg border border-[#DDD3BE] bg-white hover:bg-[#FAF6EE] flex items-center justify-center text-[#4E5E54] cursor-pointer"
                              aria-label={`Decrease ${item.name} quantity`}
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[68px] text-center font-mono text-xs font-semibold tabular-nums text-[#14221B]">
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustQuantity(item.id, 1)}
                              className="w-7 h-7 rounded-lg border border-[#DDD3BE] bg-white hover:bg-[#FAF6EE] flex items-center justify-center text-[#4E5E54] cursor-pointer"
                              aria-label={`Increase ${item.name} quantity`}
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#5B6960]">
                          {item.purchaseDate}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#14221B]">
                          <div>{item.expiryDate}</div>
                          <div className="text-[11px] font-sans text-[#6B7970]">
                            {status.detail}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusLabel level={status.level} label={status.label} />
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          {confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteItem(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-lg text-xs text-[#5B6960] hover:bg-[#FAF6EE] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onEditItem(item)}
                                className="p-2 rounded-lg text-[#4E5E54] hover:text-[#0C2B1E] hover:bg-[#FAF6EE] transition-colors cursor-pointer"
                                aria-label={`Edit ${item.name}`}
                              >
                                <Pencil className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-2 rounded-lg text-[#6B7970] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {filteredItems.map((item) => {
              const meta = CATEGORY_META[item.category];
              const Icon = meta.icon;
              const status = evaluateIngredientStatus(item);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#C8A45D]/40 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl ${meta.tintBg} ${meta.tintText} flex items-center justify-center shrink-0 overflow-hidden`}
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#14221B] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#5B6960]">
                          {item.category} · Par {item.minStockLevel} {item.unit}
                        </p>
                      </div>
                    </div>
                    <StatusLabel level={status.level} label={status.label} />
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5B6960] pt-1 border-t border-[#EFE8D8]">
                    <span className="tabular-nums">Bought: {item.purchaseDate}</span>
                    <span className="tabular-nums">Expires: {item.expiryDate}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAdjustQuantity(item.id, -1)}
                        className="w-9 h-9 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE] flex items-center justify-center text-[#0C2B1E]"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-sm font-semibold tabular-nums min-w-[68px] text-center">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustQuantity(item.id, 1)}
                        className="w-9 h-9 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE] flex items-center justify-center text-[#0C2B1E]"
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        className="px-3 py-2 rounded-xl border border-[#DDD3BE] text-xs font-semibold text-[#0C2B1E]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="p-2 rounded-xl text-red-700 hover:bg-red-50"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
