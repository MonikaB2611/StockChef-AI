import { useEffect, useMemo, useState } from 'react';
import { AlertsAndGroceryView } from './components/AlertsAndGroceryView';
import { AppShell } from './components/AppShell';
import { HomeDashboard } from './components/HomeDashboard';
import {
  IngredientFormModal,
  IngredientFormValues,
} from './components/IngredientFormModal';
import { IngredientsHubView } from './components/IngredientsHubView';
import { InventoryView } from './components/InventoryView';
import { KitchenAssistant } from './components/KitchenAssistant';
import { RecipesAndMenuView } from './components/RecipesAndMenuView';
import { CHEF_RECIPE_COLLECTION } from './data/chefRecipes';
import { HOTEL_INGREDIENT_CATALOGUE } from './data/ingredientCatalogue';
import {
  createDemoInventory,
  localStorageInventoryRepo,
} from './services/storageService';
import {
  ActivityLogEntry,
  CatalogueItem,
  ChefRecipe,
  ComputedAlert,
  GroceryPlanItem,
  IngredientItem,
  IngredientUnit,
  NavSection,
  ResolvedAlertRecord,
} from './types/inventory';
import { CATEGORY_META } from './utils/categoryVisuals';
import {
  addDaysToIsoDate,
  generateComputedAlerts,
  getTodayIsoDate,
} from './utils/inventoryStatus';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [ingredientsSubTab, setIngredientsSubTab] = useState<'catalogue' | 'scanner'>('catalogue');
  const [recipesSubTab, setRecipesSubTab] = useState<'collection' | 'menu'>('collection');
  const [alertsSubTab, setAlertsSubTab] = useState<'alerts' | 'grocery'>('alerts');

  const [inventory, setInventory] = useState<IngredientItem[]>(() =>
    localStorageInventoryRepo.getInventory()
  );
  const [history, setHistory] = useState<ActivityLogEntry[]>(() =>
    localStorageInventoryRepo.getHistory()
  );
  const [resolvedAlerts, setResolvedAlerts] = useState<ResolvedAlertRecord[]>(() =>
    localStorageInventoryRepo.getResolvedAlerts()
  );
  const [groceryList, setGroceryList] = useState<GroceryPlanItem[]>(() =>
    localStorageInventoryRepo.getGroceryList()
  );
  const [customRecipes, setCustomRecipes] = useState<ChefRecipe[]>(() =>
    localStorageInventoryRepo.getCustomRecipes()
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IngredientItem | null>(null);
  const [catalogueSeed, setCatalogueSeed] = useState<CatalogueItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorageInventoryRepo.saveInventory(inventory);
  }, [inventory]);

  useEffect(() => {
    localStorageInventoryRepo.saveHistory(history);
  }, [history]);

  useEffect(() => {
    localStorageInventoryRepo.saveResolvedAlerts(resolvedAlerts);
  }, [resolvedAlerts]);

  useEffect(() => {
    localStorageInventoryRepo.saveGroceryList(groceryList);
  }, [groceryList]);

  useEffect(() => {
    localStorageInventoryRepo.saveCustomRecipes(customRecipes);
  }, [customRecipes]);

  const allRecipes = useMemo(
    () => [...customRecipes, ...CHEF_RECIPE_COLLECTION],
    [customRecipes]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3400);
  };

  const logActivity = (
    action: ActivityLogEntry['action'],
    summary: string,
    itemName?: string
  ) => {
    const entry: ActivityLogEntry = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      summary,
      itemName,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 60));
  };

  const computedAlerts = useMemo(
    () => generateComputedAlerts(inventory, resolvedAlerts),
    [inventory, resolvedAlerts]
  );

  const activeAlertsCount = useMemo(
    () => computedAlerts.filter((a) => !a.resolved).length,
    [computedAlerts]
  );

  const handleSaveManualOrEditedIngredient = (values: IngredientFormValues) => {
    const nowIso = new Date().toISOString();
    if (editingItem) {
      setInventory((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                ...values,
                updatedAt: nowIso,
              }
            : item
        )
      );
      logActivity(
        'updated',
        `Updated ${values.name} (${values.quantity} ${values.unit}, exp ${values.expiryDate})`,
        values.name
      );
      showToast(`Updated ${values.name}`);
      setEditingItem(null);
    } else {
      const newItem: IngredientItem = {
        id: `ing_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ...values,
        source: values.source || 'manual',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setInventory((prev) => [newItem, ...prev]);
      logActivity(
        'added',
        `Added ${values.name} (${values.quantity} ${values.unit}) to ${values.category}`,
        values.name
      );
      showToast(`Added ${values.name} to inventory`);
      setCatalogueSeed(null);
    }
  };

  const handleAddScannedIngredients = (
    scannedItems: Array<Omit<IngredientItem, 'id' | 'createdAt' | 'updatedAt'>>
  ) => {
    const nowIso = new Date().toISOString();
    const created: IngredientItem[] = scannedItems.map((item, idx) => ({
      ...item,
      id: `scan_${Date.now()}_${idx}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    }));

    setInventory((prev) => [...created, ...prev]);
    const namesSummary = created.map((c) => c.name).slice(0, 3).join(', ');
    const more = created.length > 3 ? ` +${created.length - 3} more` : '';
    logActivity(
      'scanned',
      `Scanned & added ${created.length} ingredient${created.length === 1 ? '' : 's'}: ${namesSummary}${more}`
    );
    showToast(`Added ${created.length} scanned ingredient${created.length === 1 ? '' : 's'}`);
  };

  const handleAdjustQuantity = (id: string, delta: number) => {
    const target = inventory.find((i) => i.id === id);
    if (!target) return;
    const nextQty = Math.max(0, Number((target.quantity + delta).toFixed(2)));
    if (nextQty === target.quantity) return;

    setInventory((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: nextQty, updatedAt: new Date().toISOString() }
          : item
      )
    );
    logActivity(
      'updated',
      `Adjusted ${target.name} stock to ${nextQty} ${target.unit}`,
      target.name
    );
  };

  const handleDeleteItem = (id: string) => {
    const target = inventory.find((i) => i.id === id);
    setInventory((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      logActivity('deleted', `Removed ${target.name} from inventory`, target.name);
      showToast(`Removed ${target.name}`);
    }
  };

  const handleResolveAlert = (alert: ComputedAlert) => {
    const record: ResolvedAlertRecord = {
      alertKey: alert.alertKey,
      ingredientId: alert.ingredientId,
      resolvedAt: new Date().toISOString(),
    };
    setResolvedAlerts((prev) => {
      if (prev.some((r) => r.alertKey === alert.alertKey)) return prev;
      return [record, ...prev];
    });
    logActivity('resolved_alert', `Marked alert resolved: ${alert.title}`, alert.ingredientName);
    showToast('Alert marked as resolved');
  };

  const handleReopenAlert = (alertKey: string) => {
    setResolvedAlerts((prev) => prev.filter((r) => r.alertKey !== alertKey));
  };

  const handleAddMissingToGrocery = (
    missingItems: Array<{ name: string; quantity: number; unit: IngredientUnit; reason: string }>
  ) => {
    setGroceryList((prev) => {
      const next = [...prev];
      for (const item of missingItems) {
        const catMatch = HOTEL_INGREDIENT_CATALOGUE.find(
          (c) => c.name.toLowerCase() === item.name.toLowerCase()
        );
        const existingIdx = next.findIndex(
          (g) => g.name.toLowerCase() === item.name.toLowerCase()
        );
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: Number((next[existingIdx].quantity + item.quantity).toFixed(2)),
            reason: item.reason,
          };
        } else {
          next.unshift({
            id: `rec_groc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: item.name,
            category: catMatch?.category || 'Other',
            quantity: item.quantity,
            unit: item.unit,
            priority: 'urgent',
            reason: item.reason,
            purchased: false,
          });
        }
      }
      return next;
    });
    showToast(`Added ${missingItems.length} missing item${missingItems.length === 1 ? '' : 's'} to grocery list`);
  };

  const handleApplyPurchasedToInventory = (purchasedItems: GroceryPlanItem[]) => {
    const today = getTodayIsoDate();
    const nowIso = new Date().toISOString();

    setInventory((prev) => {
      const updated = [...prev];
      for (const gItem of purchasedItems) {
        const matchIndex = updated.findIndex(
          (inv) =>
            (gItem.linkedIngredientId && inv.id === gItem.linkedIngredientId) ||
            inv.name.toLowerCase() === gItem.name.toLowerCase()
        );
        const shelfDays = CATEGORY_META[gItem.category].defaultShelfLifeDays;
        const freshExpiry = addDaysToIsoDate(today, shelfDays);

        if (matchIndex >= 0) {
          const current = updated[matchIndex];
          updated[matchIndex] = {
            ...current,
            quantity: Number((current.quantity + gItem.quantity).toFixed(2)),
            purchaseDate: today,
            expiryDate: freshExpiry,
            unitPrice: gItem.unitPrice ?? current.unitPrice,
            updatedAt: nowIso,
          };
        } else {
          updated.unshift({
            id: `restock_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: gItem.name,
            category: gItem.category,
            quantity: gItem.quantity,
            unit: gItem.unit,
            purchaseDate: today,
            expiryDate: freshExpiry,
            minStockLevel: Math.max(1, Math.round(gItem.quantity / 2)),
            unitPrice: gItem.unitPrice,
            source: 'manual',
            createdAt: nowIso,
            updatedAt: nowIso,
          });
        }
      }
      return updated;
    });

    const purchasedIds = new Set(purchasedItems.map((i) => i.id));
    setGroceryList((prev) => prev.filter((item) => !purchasedIds.has(item.id)));

    logActivity(
      'purchased',
      `Restocked ${purchasedItems.length} purchased item${purchasedItems.length === 1 ? '' : 's'} into kitchen inventory`
    );
    showToast(
      `Restocked ${purchasedItems.length} item${purchasedItems.length === 1 ? '' : 's'} to inventory`
    );
  };

  const handleLoadDemoData = () => {
    const demoItems = createDemoInventory();
    setInventory((prev) => {
      const existingIds = new Set(prev.map((i) => i.id));
      const newOnes = demoItems.filter((d) => !existingIds.has(d.id));
      return [...newOnes, ...prev];
    });
    logActivity(
      'demo_loaded',
      'Loaded optional sample hotel inventory for demonstration'
    );
    showToast('Sample hotel stock loaded');
  };

  const handleClearAllData = () => {
    localStorageInventoryRepo.clearAll();
    setInventory([]);
    setHistory([]);
    setResolvedAlerts([]);
    setGroceryList([]);
    setCustomRecipes([]);
    showToast('Cleared all local kitchen data');
  };

  const navigateTo = (section: NavSection) => {
    if (section === 'ingredients') setIngredientsSubTab('catalogue');
    if (section === 'recipes') setRecipesSubTab('collection');
    if (section === 'alerts') setAlertsSubTab('alerts');
    setActiveSection(section);
  };

  const openScanner = () => {
    setIngredientsSubTab('scanner');
    setActiveSection('ingredients');
  };

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onNavigate={navigateTo}
        activeAlertsCount={activeAlertsCount}
        onOpenAddModal={() => {
          setEditingItem(null);
          setCatalogueSeed(null);
          setModalOpen(true);
        }}
        onQuickScan={openScanner}
      >
        {activeSection === 'home' && (
          <HomeDashboard
            inventory={inventory}
            alerts={computedAlerts}
            history={history}
            recipesCount={allRecipes.length}
            catalogueCount={HOTEL_INGREDIENT_CATALOGUE.length}
            onNavigate={navigateTo}
            onOpenScanner={openScanner}
            onOpenMenuGenerator={() => {
              setRecipesSubTab('menu');
              setActiveSection('recipes');
            }}
            onOpenAddModal={() => {
              setEditingItem(null);
              setCatalogueSeed(null);
              setModalOpen(true);
            }}
            onLoadDemoData={handleLoadDemoData}
            onClearAllData={handleClearAllData}
          />
        )}

        {activeSection === 'ingredients' && (
          <IngredientsHubView
            key={ingredientsSubTab}
            initialTab={ingredientsSubTab}
            inventory={inventory}
            onAddFromCatalogue={(catItem) => {
              setEditingItem(null);
              setCatalogueSeed(catItem);
              setModalOpen(true);
            }}
            onAddConfirmedScanned={handleAddScannedIngredients}
            onGoToInventory={() => setActiveSection('inventory')}
          />
        )}

        {activeSection === 'inventory' && (
          <InventoryView
            inventory={inventory}
            onOpenAddModal={() => {
              setEditingItem(null);
              setCatalogueSeed(null);
              setModalOpen(true);
            }}
            onEditItem={(item) => {
              setCatalogueSeed(null);
              setEditingItem(item);
              setModalOpen(true);
            }}
            onDeleteItem={handleDeleteItem}
            onAdjustQuantity={handleAdjustQuantity}
            onGoToScan={openScanner}
            onLoadDemoData={handleLoadDemoData}
          />
        )}

        {activeSection === 'recipes' && (
          <RecipesAndMenuView
            key={recipesSubTab}
            initialTab={recipesSubTab}
            recipes={allRecipes}
            inventory={inventory}
            onSaveAiRecipe={(recipe) => {
              setCustomRecipes((prev) => [recipe, ...prev]);
              showToast(`Created recipe: ${recipe.name}`);
            }}
            onAddMissingToGrocery={handleAddMissingToGrocery}
          />
        )}

        {activeSection === 'alerts' && (
          <AlertsAndGroceryView
            key={alertsSubTab}
            initialTab={alertsSubTab}
            inventory={inventory}
            recipes={allRecipes}
            alerts={computedAlerts}
            groceryList={groceryList}
            onResolveAlert={handleResolveAlert}
            onReopenAlert={handleReopenAlert}
            onEditIngredient={(item) => {
              setCatalogueSeed(null);
              setEditingItem(item);
              setModalOpen(true);
            }}
            onUpdateGroceryList={setGroceryList}
            onApplyPurchasedToInventory={handleApplyPurchasedToInventory}
          />
        )}

        {activeSection === 'assistant' && (
          <KitchenAssistant
            inventory={inventory}
            alerts={computedAlerts}
            recipes={allRecipes}
            onOpenGroceryPlanner={() => {
              setAlertsSubTab('grocery');
              setActiveSection('alerts');
            }}
            onOpenRecipes={() => {
              setRecipesSubTab('collection');
              setActiveSection('recipes');
            }}
          />
        )}
      </AppShell>

      <IngredientFormModal
        open={modalOpen}
        initialItem={editingItem}
        catalogueSeed={catalogueSeed}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
          setCatalogueSeed(null);
        }}
        onSave={handleSaveManualOrEditedIngredient}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-3 rounded-xl bg-[#0C2B1E] text-[#FAF6EE] text-xs font-semibold shadow-lg border border-[#C8A45D]/50"
        >
          {toast}
        </div>
      )}
    </>
  );
}
