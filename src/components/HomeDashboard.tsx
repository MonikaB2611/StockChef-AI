import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Database,
  OctagonAlert,
  Package,
  Plus,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ActivityLogEntry,
  ComputedAlert,
  IngredientItem,
  NavSection,
} from '../types/inventory';
import { CATEGORY_META } from '../utils/categoryVisuals';
import { evaluateIngredientStatus } from '../utils/inventoryStatus';
import { StatusLabel } from './StatusLabel';

interface HomeDashboardProps {
  inventory: IngredientItem[];
  alerts: ComputedAlert[];
  history: ActivityLogEntry[];
  recipesCount: number;
  catalogueCount: number;
  onNavigate: (section: NavSection) => void;
  onOpenScanner: () => void;
  onOpenMenuGenerator: () => void;
  onOpenAddModal: () => void;
  onLoadDemoData: () => void;
  onClearAllData: () => void;
}

export function HomeDashboard({
  inventory,
  alerts,
  history,
  recipesCount,
  catalogueCount,
  onNavigate,
  onOpenScanner,
  onOpenMenuGenerator,
  onOpenAddModal,
  onLoadDemoData,
  onClearAllData,
}: HomeDashboardProps) {
  const totalCount = inventory.length;
  const lowStockCount = inventory.filter((item) => {
    const status = evaluateIngredientStatus(item);
    return status.isLowStock || status.isOutOfStock;
  }).length;
  const expiringCount = inventory.filter((item) => {
    const status = evaluateIngredientStatus(item);
    return status.isExpiringSoon || status.isExpired;
  }).length;
  const sufficientCount = inventory.filter(
    (item) => evaluateIngredientStatus(item).level === 'sufficient'
  ).length;

  const recentIngredients = [...inventory]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const activeAlerts = alerts.filter((a) => !a.resolved).slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Five-Star Hotel Hero Split */}
      <section className="bg-white rounded-2xl border border-[#C8A45D]/40 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 bg-gradient-to-br from-[#0C2B1E] to-[#113928] text-[#FAF6EE]">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E4D0A3]">
                StockChef AI · Five-Star Culinary Suite
              </p>
              <h2 className="font-luxury text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white leading-[1.12] text-balance">
                Welcome to your Smart Kitchen!
              </h2>
              <p className="text-sm sm:text-base text-[#FAF6EE]/80 leading-relaxed max-w-lg">
                Excellence Begins in the Kitchen. Orchestrate live hotel stock, scan market
                deliveries with Gemini Vision, plan luxury menus, and consult ChefMate AI.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenScanner}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-[#081E15] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Scan Ingredients</span>
              </button>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#C8A45D]/50 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-[#E4D0A3]" aria-hidden="true" />
                <span>Add Inventory</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-[#E4D0A3] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Consult ChefMate AI</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[320px] bg-[#081E15]">
            <img
              src="/src/assets/images/hotel_hero_luxury_1796359080776.jpg"
              alt="Executive chef plating fine dining dishes at a dark emerald marble five-star hotel kitchen island"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Key Metrics Strip */}
      <section aria-label="Hotel kitchen stock summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="text-left bg-white rounded-2xl border border-[#C8A45D]/35 p-5 hover:border-[#0C2B1E] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#5B6960]">
              <span>Tracked Stock Items</span>
              <Package className="w-4 h-4 text-[#0C2B1E]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-luxury text-3xl font-bold text-[#0C2B1E] tabular-nums">
              {totalCount}
            </p>
            <p className="mt-1 text-xs text-[#6B7970]">Across 10 culinary categories</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="text-left bg-white rounded-2xl border border-[#C8A45D]/35 p-5 hover:border-[#B56A14] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#5B6960]">
              <span>Low-Stock Alerts</span>
              <AlertTriangle className="w-4 h-4 text-[#B56A14]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-luxury text-3xl font-bold text-[#B56A14] tabular-nums">
              {lowStockCount}
            </p>
            <p className="mt-1 text-xs text-[#6B7970]">At or below par threshold</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="text-left bg-white rounded-2xl border border-[#C8A45D]/35 p-5 hover:border-[#A62121] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#5B6960]">
              <span>Expiring / Expired</span>
              <OctagonAlert className="w-4 h-4 text-[#A62121]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-luxury text-3xl font-bold text-[#A62121] tabular-nums">
              {expiringCount}
            </p>
            <p className="mt-1 text-xs text-[#6B7970]">Within 3 days or past</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="text-left bg-white rounded-2xl border border-[#C8A45D]/35 p-5 hover:border-[#11693A] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#5B6960]">
              <span>Sufficient Stock</span>
              <CheckCircle2 className="w-4 h-4 text-[#11693A]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-luxury text-3xl font-bold text-[#11693A] tabular-nums">
              {sufficientCount}
            </p>
            <p className="mt-1 text-xs text-[#6B7970]">Ready for service</p>
          </button>
        </div>
      </section>

      {/* Luxury Culinary Modules Showcase */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('ingredients')}
          className="group text-left bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden hover:border-[#0C2B1E] transition-all cursor-pointer"
        >
          <div className="aspect-[16/9] bg-[#E5EFE9] overflow-hidden">
            <img
              src="/src/assets/images/cat_vegetables_fresh_1796358667258.jpg"
              alt="Fresh vegetables and culinary herbs in wooden crate"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          </div>
          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A8823B]">
                {catalogueCount} Hotel Ingredients
              </span>
              <UtensilsCrossed className="w-4 h-4 text-[#0C2B1E]" aria-hidden="true" />
            </div>
            <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
              Ingredient Catalogue &amp; Scanner
            </h3>
            <p className="text-xs text-[#5B6960] leading-relaxed">
              Browse 10 culinary categories from saffron to Atlantic salmon, or scan deliveries with AI.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('recipes')}
          className="group text-left bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden hover:border-[#0C2B1E] transition-all cursor-pointer"
        >
          <div className="aspect-[16/9] bg-[#F4EDE0] overflow-hidden">
            <img
              src="/src/assets/images/cuisine_indian_royal_1796359081146.jpg"
              alt="Fine-dining Paneer Butter Masala and saffron biryani presentation"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          </div>
          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A8823B]">
                {recipesCount}+ Signature Dishes
              </span>
              <BookOpen className="w-4 h-4 text-[#0C2B1E]" aria-hidden="true" />
            </div>
            <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
              Chef&apos;s Recipe Collection
            </h3>
            <p className="text-xs text-[#5B6960] leading-relaxed">
              Scale servings, compare against live stock, or compose custom recipes with Gemini AI.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenMenuGenerator}
          className="group text-left bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden hover:border-[#0C2B1E] transition-all cursor-pointer"
        >
          <div className="aspect-[16/9] bg-[#F4EDE0] overflow-hidden">
            <img
              src="/src/assets/images/cuisine_continental_grill_1796359083236.jpg"
              alt="Five-star hotel Continental dinner plating"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          </div>
          <div className="p-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A8823B]">
                Bespoke Banquet &amp; Service
              </span>
              <Sparkles className="w-4 h-4 text-[#0C2B1E]" aria-hidden="true" />
            </div>
            <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
              Create Hotel Menu
            </h3>
            <p className="text-xs text-[#5B6960] leading-relaxed">
              Generate multi-course breakfast, lunch, or luxury dinner menus and audit missing stock.
            </p>
          </div>
        </button>
      </section>

      {/* Two-Column Operational Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E7DEC9] flex items-center justify-between gap-4">
            <div>
              <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                Recently Logged Kitchen Stock
              </h3>
              <p className="text-xs text-[#5B6960]">
                Active inventory items persisted to your hotel workspace
              </p>
            </div>
            {inventory.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C2B1E] hover:text-[#A8823B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>View ledger</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {recentIngredients.length === 0 ? (
            <div className="p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F3F8F5] text-[#0C2B1E] border border-[#C8A45D]/30 flex items-center justify-center mx-auto">
                <Package className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <p className="text-sm font-semibold text-[#0C2B1E]">
                  Your live hotel inventory is empty
                </p>
                <p className="text-xs text-[#5B6960] leading-relaxed">
                  Add items from the Ingredient Catalogue, scan a delivery photograph with Gemini
                  AI, or load optional sample hotel stock to demonstrate alerts and recipe matching.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('ingredients')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
                  <span>Browse Catalogue</span>
                </button>
                <button
                  type="button"
                  onClick={onLoadDemoData}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#C8A45D]/60 bg-[#FBF7EC] hover:bg-[#F4EDE0] text-[#0C2B1E] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5 text-[#A8823B]" aria-hidden="true" />
                  <span>Load Sample Hotel Stock</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#EFE8D8]">
              {recentIngredients.map((item) => {
                const meta = CATEGORY_META[item.category];
                const Icon = meta.icon;
                const status = evaluateIngredientStatus(item);

                return (
                  <div
                    key={item.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FAF6EE]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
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
                          {item.source === 'demo' && (
                            <span className="ml-2 text-[11px] font-normal text-[#A8823B]">
                              Demo stock
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#5B6960] truncate">
                          <span>{item.category}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {item.quantity} {item.unit}
                          </span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="tabular-nums">Exp {item.expiryDate}</span>
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0">
                      <StatusLabel level={status.level} label={status.label} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E7DEC9] flex items-center justify-between gap-4">
              <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                Priority Kitchen Alerts
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('alerts')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C2B1E] hover:text-[#A8823B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>All alerts</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {activeAlerts.length === 0 ? (
              <div className="px-6 py-6 text-xs text-[#5B6960]">
                {inventory.length === 0
                  ? 'No active alerts yet. Alerts activate automatically once stock is tracked.'
                  : 'All active ingredients are sufficiently stocked and within safe expiry dates.'}
              </div>
            ) : (
              <div className="divide-y divide-[#EFE8D8]">
                {activeAlerts.map((alert) => (
                  <div
                    key={alert.alertKey}
                    className="px-6 py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#14221B] truncate">
                        {alert.title}
                      </p>
                      <p className="text-xs text-[#5B6960] mt-0.5 line-clamp-1">
                        {alert.description}
                      </p>
                    </div>
                    <StatusLabel
                      level={alert.severity === 'critical' ? 'critical' : 'low'}
                      label={
                        alert.type === 'expired'
                          ? 'Expired'
                          : alert.type === 'expiring_soon'
                            ? 'Expiring'
                            : 'Low'
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E7DEC9] flex items-center justify-between">
              <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                Kitchen Activity Log
              </h3>
              <Clock className="w-4 h-4 text-[#A8823B]" aria-hidden="true" />
            </div>

            {history.length === 0 ? (
              <div className="px-6 py-6 text-xs text-[#5B6960]">
                No inventory changes recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-[#EFE8D8]">
                {history.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="px-6 py-3 flex items-start justify-between gap-3">
                    <p className="text-xs text-[#2A3B31] leading-relaxed">{entry.summary}</p>
                    <span className="text-[11px] font-mono tabular-nums text-[#7C8880] whitespace-nowrap shrink-0">
                      {new Date(entry.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Optional Demo Stock Control */}
      <section className="bg-[#F4EDE0]/80 rounded-2xl border border-[#C8A45D]/35 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#0C2B1E]">
            Demo Stock &amp; Local Persistence
          </p>
          <p className="text-xs text-[#5B6960]">
            Sample hotel stock is clearly marked as demo data so it stays distinct from your actual
            scanned or manually logged kitchen inventory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onLoadDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#C8A45D]/50 hover:bg-[#FBF7EC] text-xs font-semibold text-[#0C2B1E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-[#A8823B]" aria-hidden="true" />
            <span>Load Sample Hotel Stock</span>
          </button>
          {inventory.length > 0 && (
            <button
              type="button"
              onClick={onClearAllData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DDD3BE] hover:border-red-300 hover:text-red-700 text-xs font-semibold text-[#5B6960] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
