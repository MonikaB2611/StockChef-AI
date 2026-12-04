import React from 'react';
import {
  BellRing,
  BookOpen,
  Camera,
  ChefHat,
  Home,
  Package,
  Plus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { NavSection } from '../types/inventory';
import { StockChefLogo } from './StockChefLogo';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  activeAlertsCount: number;
  onOpenAddModal: () => void;
  onQuickScan: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'ingredients', label: 'Ingredients', shortLabel: 'Ingredients', icon: UtensilsCrossed },
  { id: 'inventory', label: 'Inventory', shortLabel: 'Inventory', icon: Package },
  { id: 'recipes', label: "Chef's Recipes", shortLabel: 'Recipes', icon: BookOpen },
  { id: 'alerts', label: 'Alerts', shortLabel: 'Alerts', icon: BellRing },
  { id: 'assistant', label: 'ChefMate AI', shortLabel: 'ChefMate', icon: Sparkles },
];

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  home: {
    title: 'Executive Kitchen Overview',
    subtitle: 'Excellence Begins in the Kitchen.',
  },
  ingredients: {
    title: 'Ingredients & AI Photo Scanner',
    subtitle: 'Curated hotel ingredient catalogue and Gemini Vision intake',
  },
  inventory: {
    title: 'Kitchen Inventory Ledger',
    subtitle: 'Live stock quantities, par thresholds, and freshness tracking',
  },
  recipes: {
    title: "Chef's Recipes & Hotel Menu",
    subtitle: 'Signature five-star dishes, stock checks, and AI menu design',
  },
  alerts: {
    title: 'Alerts & Smart Purchase Assistant',
    subtitle: 'Expiry notifications, par restocks, and daily or weekly procurement',
  },
  assistant: {
    title: 'ChefMate AI — Executive Culinary Consultant',
    subtitle: 'Grounded in live hotel inventory and curated chef recipes',
  },
};

export function AppShell({
  activeSection,
  onNavigate,
  activeAlertsCount,
  onOpenAddModal,
  onQuickScan,
  children,
}: AppShellProps) {
  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#14221B] flex flex-col lg:flex-row">
      {/* Desktop Deep Emerald Luxury Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:shrink-0 bg-[#0C2B1E] text-[#FAF6EE] border-r border-[#C8A45D]/25">
        <div className="px-6 py-6 border-b border-[#C8A45D]/20">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3.5 text-left cursor-pointer group"
          >
            <StockChefLogo />
            <div>
              <span className="block font-luxury text-[22px] font-semibold tracking-wide text-white leading-none">
                StockChef AI
              </span>
              <span className="block text-[11px] text-[#E4D0A3] tracking-wide mt-1.5">
                Excellence Begins in the Kitchen.
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3.5 py-6 space-y-1.5" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#FAF6EE] text-[#0C2B1E] font-semibold shadow-sm border border-[#C8A45D]/40'
                    : 'text-[#FAF6EE]/80 hover:text-white hover:bg-[#113928]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#A8823B]' : 'text-[#C8A45D]/80'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'alerts' && activeAlertsCount > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#FBF7EC] text-[#A8823B] border border-[#C8A45D]/40'
                        : 'bg-[#C8A45D] text-[#081E15]'
                    }`}
                  >
                    {activeAlertsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#C8A45D]/20">
          <div className="rounded-xl bg-[#081E15]/80 border border-[#C8A45D]/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#E4D0A3]">
              <ChefHat className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wide">AI Vision Intake</span>
            </div>
            <p className="text-xs text-[#FAF6EE]/70 leading-relaxed">
              Photograph market crates or prep tables for instant Gemini ingredient recognition.
            </p>
            <button
              type="button"
              onClick={onQuickScan}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-[#081E15] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Scan Ingredients</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FAF6EE]/95 backdrop-blur-sm border-b border-[#C8A45D]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden">
                <StockChefLogo size="sm" />
              </div>
              <div className="min-w-0">
                <h1 className="font-luxury text-xl sm:text-2xl font-semibold text-[#0C2B1E] truncate leading-tight">
                  {currentMeta.title}
                </h1>
                <p className="hidden sm:block text-xs text-[#5B6960] truncate">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onQuickScan}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C8A45D]/50 bg-white hover:bg-[#FBF7EC] text-xs font-semibold text-[#0C2B1E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-3.5 h-3.5 text-[#A8823B]" aria-hidden="true" />
                <span>Scan Photo</span>
              </button>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold border border-[#C8A45D]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
                <span>Add Ingredient</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0C2B1E] border-t border-[#C8A45D]/35 px-1 py-1.5 flex items-center justify-around"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-1.5 py-1 rounded-xl text-[10px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-[#E4D0A3] font-semibold' : 'text-[#FAF6EE]/70'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${
                  isActive ? 'text-[#C8A45D]' : 'text-[#FAF6EE]/70'
                }`}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{item.shortLabel}</span>
              {item.id === 'alerts' && activeAlertsCount > 0 && (
                <span className="absolute top-0.5 right-1 min-w-[15px] h-4 px-1 rounded-full bg-[#C8A45D] text-[#081E15] text-[10px] font-mono tabular-nums font-bold flex items-center justify-center">
                  {activeAlertsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
