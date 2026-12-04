import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Loader2,
  PackagePlus,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { generateSmartGroceryPlan } from '../services/aiService';
import {
  ChefRecipe,
  ComputedAlert,
  GroceryPlanItem,
  INGREDIENT_CATEGORIES,
  INGREDIENT_UNITS,
  IngredientCategory,
  IngredientItem,
  IngredientUnit,
} from '../types/inventory';
import { buildBaselineGroceryList, evaluateIngredientStatus } from '../utils/inventoryStatus';
import { StatusLabel } from './StatusLabel';

interface AlertsAndGroceryViewProps {
  initialTab?: 'alerts' | 'grocery';
  inventory: IngredientItem[];
  recipes: ChefRecipe[];
  alerts: ComputedAlert[];
  groceryList: GroceryPlanItem[];
  onResolveAlert: (alert: ComputedAlert) => void;
  onReopenAlert: (alertKey: string) => void;
  onEditIngredient: (item: IngredientItem) => void;
  onUpdateGroceryList: (items: GroceryPlanItem[]) => void;
  onApplyPurchasedToInventory: (purchasedItems: GroceryPlanItem[]) => void;
}

export function AlertsAndGroceryView({
  initialTab = 'alerts',
  inventory,
  recipes,
  alerts,
  groceryList,
  onResolveAlert,
  onReopenAlert,
  onEditIngredient,
  onUpdateGroceryList,
  onApplyPurchasedToInventory,
}: AlertsAndGroceryViewProps) {
  const [subTab, setSubTab] = useState<'alerts' | 'grocery'>(initialTab);
  const [alertFilter, setAlertFilter] = useState<'active' | 'low' | 'expiry' | 'resolved'>('active');

  const [planHorizon, setPlanHorizon] = useState<'daily' | 'weekly'>('daily');
  const [cuisineFocus, setCuisineFocus] = useState('');
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planSummary, setPlanSummary] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const [showNewGroceryForm, setShowNewGroceryForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<IngredientCategory>('Vegetables');
  const [newQty, setNewQty] = useState('5');
  const [newUnit, setNewUnit] = useState<IngredientUnit>('kg');

  const activeAlerts = useMemo(() => alerts.filter((a) => !a.resolved), [alerts]);
  const resolvedAlerts = useMemo(() => alerts.filter((a) => a.resolved), [alerts]);

  const criticalCount = activeAlerts.filter((a) => a.severity === 'critical').length;
  const warningCount = activeAlerts.filter((a) => a.severity === 'warning').length;
  const sufficientCount = inventory.filter(
    (item) => evaluateIngredientStatus(item).level === 'sufficient'
  ).length;

  const displayedAlerts = useMemo(() => {
    if (alertFilter === 'resolved') return resolvedAlerts;
    if (alertFilter === 'low') {
      return activeAlerts.filter((a) => a.type === 'low_stock' || a.type === 'out_of_stock');
    }
    if (alertFilter === 'expiry') {
      return activeAlerts.filter((a) => a.type === 'expired' || a.type === 'expiring_soon');
    }
    return activeAlerts;
  }, [alertFilter, activeAlerts, resolvedAlerts]);

  const handleSyncLowStock = (targetHorizon = planHorizon) => {
    setPlanError(null);
    const baseline = buildBaselineGroceryList(inventory, targetHorizon);
    const existingByName = new Map(groceryList.map((g) => [g.name.toLowerCase(), g]));
    const merged = baseline.map((item) => {
      const existing = existingByName.get(item.name.toLowerCase());
      return existing
        ? {
            ...item,
            unitPrice: existing.unitPrice,
            purchased: existing.purchased,
          }
        : item;
    });
    onUpdateGroceryList(merged);
    setPlanSummary(
      merged.length > 0
        ? `Synced ${merged.length} items for ${targetHorizon} hotel procurement based on par levels.`
        : 'All tracked hotel stock is currently above minimum par levels.'
    );
  };

  const handleGenerateAiPlan = async () => {
    setIsGeneratingPlan(true);
    setPlanError(null);
    try {
      // Sample core recipe ingredient needs to inform AI purchasing
      const signatureNeeds = recipes.slice(0, 6).flatMap((r) =>
        r.ingredients.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          unit: i.unit,
        }))
      );

      const result = await generateSmartGroceryPlan({
        inventory,
        cuisineFocus: cuisineFocus.trim() || undefined,
        planHorizon,
        recipeNeeds: signatureNeeds,
      });

      const mapped: GroceryPlanItem[] = (result.items || []).map((item, idx) => {
        const matched = inventory.find(
          (inv) => inv.name.toLowerCase() === item.name.toLowerCase()
        );
        return {
          id: `ai_groc_${Date.now()}_${idx}`,
          name: item.name,
          category: INGREDIENT_CATEGORIES.includes(item.category) ? item.category : 'Other',
          quantity: Math.max(0.1, Number(item.suggestedQty) || 1),
          unit: INGREDIENT_UNITS.includes(item.unit) ? item.unit : 'kg',
          priority: item.priority || 'recommended',
          reason: item.reason || 'Recommended restock',
          purchased: false,
          unitPrice: matched?.unitPrice,
          linkedIngredientId: matched?.id,
          horizon: planHorizon,
        };
      });
      onUpdateGroceryList(mapped);
      setPlanSummary(result.summary || `Generated ${planHorizon} purchase plan (${mapped.length} items).`);
    } catch (err) {
      setPlanError(
        err instanceof Error ? err.message : 'Unable to generate AI purchase plan.'
      );
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleAddCustomGroceryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const qty = Math.max(0.1, Number(newQty) || 1);
    const nextItem: GroceryPlanItem = {
      id: `custom_groc_${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      quantity: qty,
      unit: newUnit,
      priority: 'recommended',
      reason: 'Added manually by chef',
      purchased: false,
      horizon: planHorizon,
    };
    onUpdateGroceryList([nextItem, ...groceryList]);
    setNewName('');
    setNewQty('5');
    setShowNewGroceryForm(false);
  };

  const groupedGrocery = useMemo(() => {
    const groups = new Map<IngredientCategory, GroceryPlanItem[]>();
    for (const item of groceryList) {
      const list = groups.get(item.category) || [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [groceryList]);

  const pricedItems = useMemo(
    () =>
      groceryList.filter(
        (item) => typeof item.unitPrice === 'number' && !Number.isNaN(item.unitPrice) && item.unitPrice > 0
      ),
    [groceryList]
  );

  const estimatedTotal = useMemo(
    () => pricedItems.reduce((sum, item) => sum + (item.unitPrice || 0) * item.quantity, 0),
    [pricedItems]
  );

  const purchasedItems = useMemo(
    () => groceryList.filter((item) => item.purchased),
    [groceryList]
  );

  const handleCopyShoppingList = async () => {
    const lines = groupedGrocery.map(([category, items]) => {
      const itemLines = items
        .map(
          (i) =>
            `- [${i.purchased ? 'x' : ' '}] ${i.name}: ${i.quantity} ${i.unit} (${i.reason})`
        )
        .join('\n');
      return `${category}\n${itemLines}`;
    });
    const text = `StockChef AI (${planHorizon.toUpperCase()}) Shopping List\n\n${lines.join('\n\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Mode Switch */}
      <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F4EDE0] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setSubTab('alerts')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'alerts'
                ? 'bg-[#0C2B1E] text-white shadow-sm'
                : 'text-[#4E5E54] hover:text-[#0C2B1E]'
            }`}
          >
            Smart Kitchen Alerts ({activeAlerts.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('grocery')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'grocery'
                ? 'bg-[#0C2B1E] text-white shadow-sm'
                : 'text-[#4E5E54] hover:text-[#0C2B1E]'
            }`}
          >
            Smart Purchase Assistant ({groceryList.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <StatusLabel level="sufficient" label={`Sufficient (${sufficientCount})`} />
          <StatusLabel level="low" label={`Low / Expiring (${warningCount})`} />
          <StatusLabel level="critical" label={`Expired / Critical (${criticalCount})`} />
        </div>
      </div>

      {subTab === 'alerts' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'active', label: `All Active (${activeAlerts.length})` },
                  { id: 'low', label: 'Low Stock & Restock' },
                  { id: 'expiry', label: 'Expiring & Expired' },
                  { id: 'resolved', label: `Resolved (${resolvedAlerts.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAlertFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    alertFilter === tab.id
                      ? 'bg-[#0C2B1E] text-[#E4D0A3]'
                      : 'bg-white border border-[#C8A45D]/35 text-[#4E5E54] hover:bg-[#F4EDE0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeAlerts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  handleSyncLowStock('daily');
                  setSubTab('grocery');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-[#081E15] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Build Purchase List from Alerts</span>
              </button>
            )}
          </div>

          {displayedAlerts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/35 p-10 text-center space-y-2">
              <CheckCircle2 className="w-9 h-9 text-[#11693A] mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#0C2B1E]">
                {alertFilter === 'resolved'
                  ? 'No resolved alerts recorded yet'
                  : 'No active alerts in this category'}
              </p>
              <p className="text-xs text-[#5B6960] max-w-md mx-auto">
                Alerts calculate automatically from live stock quantities, par thresholds, and
                expiry dates.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedAlerts.map((alert) => {
                const matchedItem = inventory.find((i) => i.id === alert.ingredientId);

                return (
                  <div
                    key={alert.alertKey}
                    className="bg-white rounded-2xl border border-[#C8A45D]/35 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusLabel
                          level={
                            alert.resolved
                              ? 'sufficient'
                              : alert.severity === 'critical'
                                ? 'critical'
                                : 'low'
                          }
                          label={
                            alert.resolved
                              ? 'Resolved'
                              : alert.severity === 'critical'
                                ? 'Expired or critical'
                                : 'Low stock'
                          }
                        />
                        <span className="text-xs text-[#5B6960]">
                          {alert.category} · Current:{' '}
                          <span className="font-mono tabular-nums font-semibold text-[#0C2B1E]">
                            {alert.currentQuantity} {alert.unit}
                          </span>{' '}
                          (Par: {alert.minStockLevel} {alert.unit})
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-[#0C2B1E]">
                        {alert.title}
                      </h3>
                      <p className="text-xs text-[#5B6960] leading-relaxed">
                        {alert.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {matchedItem && (
                        <button
                          type="button"
                          onClick={() => onEditIngredient(matchedItem)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE] hover:bg-[#F4EDE0] text-xs font-semibold text-[#0C2B1E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Update Stock</span>
                        </button>
                      )}

                      {alert.resolved ? (
                        <button
                          type="button"
                          onClick={() => onReopenAlert(alert.alertKey)}
                          className="px-3.5 py-2 rounded-xl border border-[#DDD3BE] text-xs font-semibold text-[#5B6960] hover:text-[#0C2B1E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Reopen
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onResolveAlert(alert)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
                          <span>Mark Resolved</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Upgraded Smart Purchase Assistant */
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h2 className="font-luxury text-2xl font-semibold text-[#0C2B1E]">
                  Smart Purchase Assistant
                </h2>
                <p className="text-xs text-[#5B6960] mt-0.5">
                  Generate daily or weekly procurement lists comparing low-stock par levels and
                  kitchen recipe needs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1 p-1 bg-[#F4EDE0] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPlanHorizon('daily')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      planHorizon === 'daily'
                        ? 'bg-[#0C2B1E] text-white'
                        : 'text-[#4E5E54] hover:text-[#0C2B1E]'
                    }`}
                  >
                    <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Daily List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlanHorizon('weekly')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      planHorizon === 'weekly'
                        ? 'bg-[#0C2B1E] text-white'
                        : 'text-[#4E5E54] hover:text-[#0C2B1E]'
                    }`}
                  >
                    <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Weekly List</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleSyncLowStock(planHorizon)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE] hover:bg-[#F4EDE0] text-xs font-semibold text-[#0C2B1E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sync Par Shortages</span>
                </button>
                <button
                  type="button"
                  disabled={isGeneratingPlan}
                  onClick={handleGenerateAiPlan}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] disabled:opacity-60 text-[#081E15] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isGeneratingPlan ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>AI {planHorizon === 'daily' ? 'Daily' : 'Weekly'} Plan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-[#EFE8D8]">
              <input
                type="text"
                value={cuisineFocus}
                onChange={(e) => setCuisineFocus(e.target.value)}
                placeholder="Optional service note (e.g., Weekend banquet, Indian & Continental brunch)..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-xs text-[#14221B] placeholder:text-[#8A948D] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
              />
              <button
                type="button"
                onClick={() => setShowNewGroceryForm((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD3BE] bg-white hover:bg-[#FAF6EE] text-xs font-semibold text-[#0C2B1E] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Custom Item</span>
              </button>
              {groceryList.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyShoppingList}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD3BE] bg-white hover:bg-[#FAF6EE] text-xs font-semibold text-[#0C2B1E] cursor-pointer whitespace-nowrap"
                >
                  <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copiedNotice ? 'Copied!' : 'Copy List'}</span>
                </button>
              )}
            </div>

            {showNewGroceryForm && (
              <form
                onSubmit={handleAddCustomGroceryItem}
                className="p-4 rounded-xl bg-[#FAF6EE] border border-[#E7DEC9] grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end"
              >
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#4E5E54] mb-1">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Saffron Strands"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD3BE] bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#4E5E54] mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as IngredientCategory)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD3BE] bg-white text-xs"
                  >
                    {INGREDIENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-1.5">
                  <div className="flex-1">
                    <label className="block text-[11px] font-medium text-[#4E5E54] mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={newQty}
                      onChange={(e) => setNewQty(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg border border-[#DDD3BE] bg-white text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#4E5E54] mb-1">
                      Unit
                    </label>
                    <select
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value as IngredientUnit)}
                      className="px-2 py-2 rounded-lg border border-[#DDD3BE] bg-white text-xs"
                    >
                      {INGREDIENT_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0C2B1E] text-white text-xs font-semibold hover:bg-[#113928] cursor-pointer"
                >
                  Add
                </button>
              </form>
            )}

            {planError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{planError}</span>
              </div>
            )}

            {planSummary && !planError && (
              <div className="p-3.5 rounded-xl bg-[#F3F8F5] border border-[#C8A45D]/35 text-xs text-[#0C2B1E]">
                {planSummary}
              </div>
            )}
          </div>

          {groceryList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-10 text-center space-y-3">
              <ShoppingCart className="w-9 h-9 text-[#C8A45D] mx-auto" aria-hidden="true" />
              <p className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                Your purchase list is clear
              </p>
              <p className="text-xs text-[#5B6960] max-w-md mx-auto">
                Choose Daily or Weekly List above and click &ldquo;Sync Par Shortages&rdquo; or
                &ldquo;AI Plan&rdquo; to generate categorized procurement recommendations.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedGrocery.map(([category, items]) => (
                <div
                  key={category}
                  className="bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden"
                >
                  <div className="px-5 py-3 bg-[#FAF6EE] border-b border-[#E7DEC9] flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#0C2B1E]">{category}</h3>
                    <span className="text-xs font-mono tabular-nums text-[#5B6960]">
                      {items.length} item{items.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="divide-y divide-[#EFE8D8]">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className={`px-5 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 transition-colors ${
                          item.purchased ? 'bg-[#FAF6EE]/80 opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={item.purchased}
                            onChange={(e) =>
                              onUpdateGroceryList(
                                groceryList.map((g) =>
                                  g.id === item.id ? { ...g, purchased: e.target.checked } : g
                                )
                              )
                            }
                            className="mt-1 w-4 h-4 rounded border-[#C8A45D] text-[#0C2B1E] cursor-pointer"
                            aria-label={`Mark ${item.name} as purchased`}
                          />
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                item.purchased
                                  ? 'line-through text-[#6B7970]'
                                  : 'text-[#14221B]'
                              }`}
                            >
                              {item.name}
                            </p>
                            <p className="text-xs text-[#5B6960]">
                              <span
                                className={
                                  item.priority === 'urgent'
                                    ? 'font-semibold text-[#A62121]'
                                    : item.priority === 'recommended'
                                      ? 'font-medium text-[#B56A14]'
                                      : 'text-[#5B6960]'
                                }
                              >
                                {item.priority === 'urgent'
                                  ? 'Urgent'
                                  : item.priority === 'recommended'
                                    ? 'Recommended'
                                    : 'Optional staple'}
                              </span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{item.reason}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pl-7 md:pl-0 shrink-0">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="any"
                              min="0"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = Math.max(0, Number(e.target.value) || 0);
                                onUpdateGroceryList(
                                  groceryList.map((g) =>
                                    g.id === item.id ? { ...g, quantity: val } : g
                                  )
                                );
                              }}
                              className="w-20 px-2.5 py-1.5 rounded-lg border border-[#DDD3BE] bg-white text-xs font-mono tabular-nums text-[#14221B]"
                              aria-label={`Quantity for ${item.name}`}
                            />
                            <span className="text-xs font-medium text-[#5B6960] w-11">
                              {item.unit}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-xs text-[#6B7970]">$</span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Actual rate"
                              value={item.unitPrice ?? ''}
                              onChange={(e) => {
                                const raw = e.target.value;
                                const parsed = raw === '' ? undefined : Math.max(0, Number(raw));
                                onUpdateGroceryList(
                                  groceryList.map((g) =>
                                    g.id === item.id ? { ...g, unitPrice: parsed } : g
                                  )
                                );
                              }}
                              className="w-24 px-2.5 py-1.5 rounded-lg border border-[#DDD3BE] bg-white text-xs font-mono tabular-nums text-[#14221B] placeholder:font-sans placeholder:text-[#8A948D]"
                              aria-label={`Optional unit price for ${item.name}`}
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onUpdateGroceryList(groceryList.filter((g) => g.id !== item.id))
                            }
                            className="p-1.5 rounded-lg text-[#7C8880] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            aria-label={`Remove ${item.name} from list`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-0.5">
                  {pricedItems.length > 0 ? (
                    <>
                      <p className="text-sm font-semibold text-[#0C2B1E] tabular-nums">
                        Estimated Cost ({pricedItems.length} priced item
                        {pricedItems.length === 1 ? '' : 's'}): ${estimatedTotal.toFixed(2)}
                      </p>
                      <p className="text-xs text-[#5B6960]">
                        Computed strictly from actual supplier prices entered above.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-[#0C2B1E]">
                        {groceryList.length} item{groceryList.length === 1 ? '' : 's'} queued for
                        procurement
                      </p>
                      <p className="text-xs text-[#5B6960]">
                        Enter actual supplier unit prices above if you need a cost estimate.
                      </p>
                    </>
                  )}
                </div>

                {purchasedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onApplyPurchasedToInventory(purchasedItems)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PackagePlus className="w-4 h-4 text-[#E4D0A3]" aria-hidden="true" />
                    <span>Restock {purchasedItems.length} Purchased to Inventory</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
