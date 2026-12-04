import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChefHat,
  Clock,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { CUISINE_PHOTO_MAP } from '../data/chefRecipes';
import { generateChefRecipe, generateHotelMenu } from '../services/aiService';
import {
  ChefRecipe,
  GeneratedHotelMenu,
  IngredientItem,
  IngredientUnit,
  RecipeCuisine,
  RecipeFoodCategory,
} from '../types/inventory';
import {
  RecipeStockCheckItem,
  compareRecipeWithInventory,
} from '../utils/inventoryStatus';

interface RecipesAndMenuViewProps {
  initialTab?: 'collection' | 'menu';
  recipes: ChefRecipe[];
  inventory: IngredientItem[];
  onSaveAiRecipe: (recipe: ChefRecipe) => void;
  onAddMissingToGrocery: (
    items: Array<{ name: string; quantity: number; unit: IngredientUnit; reason: string }>
  ) => void;
}

const CUISINES: Array<'All' | RecipeCuisine> = [
  'All',
  'Indian',
  'Italian',
  'Chinese & Asian',
  'Continental',
  'Desserts & Bakery',
  'Breakfast & Beverages',
];

const FOOD_CATEGORIES: Array<'All' | RecipeFoodCategory> = [
  'All',
  'Vegetarian',
  'Non-Vegetarian',
  'Vegan',
  'Seafood',
  'Pastry',
];

export function RecipesAndMenuView({
  initialTab = 'collection',
  recipes,
  inventory,
  onSaveAiRecipe,
  onAddMissingToGrocery,
}: RecipesAndMenuViewProps) {
  const [subTab, setSubTab] = useState<'collection' | 'menu'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<'All' | RecipeCuisine>('All');
  const [selectedFoodCat, setSelectedFoodCat] = useState<'All' | RecipeFoodCategory>('All');

  // Selected Recipe Detail State
  const [activeRecipe, setActiveRecipe] = useState<ChefRecipe | null>(null);
  const [targetServings, setTargetServings] = useState<number>(4);
  const [stockCheckResult, setStockCheckResult] = useState<RecipeStockCheckItem[] | null>(null);

  // Dynamic AI Recipe Generator Modal
  const [showAiRecipeModal, setShowAiRecipeModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiCuisine, setAiCuisine] = useState<RecipeCuisine>('Indian');
  const [aiDietary, setAiDietary] = useState('Chef Choice');
  const [aiServings, setAiServings] = useState('4');
  const [useInventoryStock, setUseInventoryStock] = useState(true);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  const [recipeError, setRecipeError] = useState<string | null>(null);

  // Create Hotel Menu State
  const [mealType, setMealType] = useState('Dinner');
  const [menuDietary, setMenuDietary] = useState('Mixed (Vegetarian & Non-Vegetarian)');
  const [menuCuisine, setMenuCuisine] = useState('Mixed Five-Star Luxury');
  const [budgetRange, setBudgetRange] = useState('Five-Star Signature');
  const [guests, setGuests] = useState('40');
  const [courses, setCourses] = useState('4');
  const [isGeneratingMenu, setIsGeneratingMenu] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [generatedMenu, setGeneratedMenu] = useState<GeneratedHotelMenu | null>(null);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recipes.filter((r) => {
      if (selectedCuisine !== 'All' && r.cuisine !== selectedCuisine) return false;
      if (selectedFoodCat !== 'All' && r.foodCategory !== selectedFoodCat) return false;
      if (q) {
        const hay = `${r.name} ${r.cuisine} ${r.description} ${r.ingredients
          .map((i) => i.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [recipes, searchQuery, selectedCuisine, selectedFoodCat]);

  const openRecipeDetail = (recipe: ChefRecipe) => {
    setActiveRecipe(recipe);
    setTargetServings(recipe.servings);
    setStockCheckResult(null);
  };

  const handleCheckStock = () => {
    if (!activeRecipe) return;
    const comparison = compareRecipeWithInventory(activeRecipe, targetServings, inventory);
    setStockCheckResult(comparison);
  };

  const handleAddRecipeMissingToGrocery = () => {
    if (!activeRecipe || !stockCheckResult) return;
    const missing = stockCheckResult.filter((s) => s.missingQty > 0);
    if (missing.length === 0) return;
    onAddMissingToGrocery(
      missing.map((m) => ({
        name: m.ingredientName,
        quantity: m.missingQty,
        unit: m.requiredUnit,
        reason: `Needed for ${activeRecipe.name} (${targetServings} servings)`,
      }))
    );
  };

  const handleGenerateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) {
      setRecipeError('Please describe the dish or ingredients you would like to create.');
      return;
    }
    setIsGeneratingRecipe(true);
    setRecipeError(null);
    try {
      const created = await generateChefRecipe({
        prompt: aiPrompt.trim(),
        cuisine: aiCuisine,
        dietary: aiDietary,
        servings: Math.max(1, Number(aiServings) || 4),
        useAvailableInventory: useInventoryStock,
        inventory,
      });

      const newRecipe: ChefRecipe = {
        ...created,
        id: `ai_rec_${Date.now()}`,
        imageUrl: CUISINE_PHOTO_MAP[created.cuisine] || CUISINE_PHOTO_MAP.Continental,
        isAiGenerated: true,
      };
      onSaveAiRecipe(newRecipe);
      setShowAiRecipeModal(false);
      setAiPrompt('');
      openRecipeDetail(newRecipe);
    } catch (err) {
      setRecipeError(err instanceof Error ? err.message : 'Unable to generate chef recipe.');
    } finally {
      setIsGeneratingRecipe(false);
    }
  };

  const handleGenerateMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingMenu(true);
    setMenuError(null);
    try {
      const menu = await generateHotelMenu({
        mealType,
        dietary: menuDietary,
        cuisine: menuCuisine,
        budgetRange,
        guests: Math.max(2, Number(guests) || 20),
        courses: Math.max(2, Number(courses) || 4),
        inventory,
      });
      setGeneratedMenu(menu);
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'Unable to generate hotel menu.');
    } finally {
      setIsGeneratingMenu(false);
    }
  };

  const menuInventoryAudit = useMemo(() => {
    if (!generatedMenu) return [];
    const pseudoRecipe: ChefRecipe = {
      id: 'menu_audit',
      name: generatedMenu.menuTitle,
      cuisine: 'Continental',
      foodCategory: 'Vegetarian',
      prepTimeMinutes: 0,
      cookTimeMinutes: 0,
      difficulty: 'Chef Signature',
      servings: 1,
      description: '',
      imageUrl: '',
      ingredients: generatedMenu.requiredIngredients.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
      })),
      instructions: [],
      nutrition: { calories: '-', protein: '-', carbs: '-', fat: '-' },
      allergens: [],
      platingStyle: '',
    };
    return compareRecipeWithInventory(pseudoRecipe, 1, inventory);
  }, [generatedMenu, inventory]);

  return (
    <div className="space-y-6">
      {/* Top Mode Bar */}
      <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F4EDE0] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setSubTab('collection')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'collection'
                ? 'bg-[#0C2B1E] text-white shadow-sm'
                : 'text-[#4E5E54] hover:text-[#0C2B1E]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
            <span>Chef&apos;s Recipe Collection ({recipes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('menu')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'menu'
                ? 'bg-[#0C2B1E] text-white shadow-sm'
                : 'text-[#4E5E54] hover:text-[#0C2B1E]'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 text-[#C8A45D]" aria-hidden="true" />
            <span>Create Hotel Menu</span>
          </button>
        </div>

        {subTab === 'collection' && (
          <button
            type="button"
            onClick={() => {
              setRecipeError(null);
              setShowAiRecipeModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-[#081E15] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Generate AI Recipe</span>
          </button>
        )}
      </div>

      {subTab === 'collection' ? (
        <div className="space-y-6">
          {/* Search & Filters */}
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
                  placeholder="Search dishes or ingredients (e.g., Biryani, Risotto, Paneer)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] placeholder:text-[#8A948D] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4EDE0] rounded-xl self-start">
                {FOOD_CATEGORIES.map((fc) => (
                  <button
                    key={fc}
                    type="button"
                    onClick={() => setSelectedFoodCat(fc)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedFoodCat === fc
                        ? 'bg-[#0C2B1E] text-white font-semibold'
                        : 'text-[#4E5E54] hover:text-[#0C2B1E]'
                    }`}
                  >
                    {fc}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {CUISINES.map((cuisine) => (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => setSelectedCuisine(cuisine)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCuisine === cuisine
                      ? 'bg-[#0C2B1E] text-[#E4D0A3] font-semibold'
                      : 'bg-[#FAF6EE] text-[#4E5E54] hover:bg-[#F4EDE0]'
                  }`}
                >
                  {cuisine === 'All' ? 'All Cuisines' : cuisine}
                </button>
              ))}
            </div>
          </div>

          {filteredRecipes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#0C2B1E]">
                No recipes match your current filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCuisine('All');
                  setSelectedFoodCat('All');
                }}
                className="px-4 py-2 rounded-xl bg-[#FAF6EE] border border-[#DDD3BE] text-xs font-semibold text-[#0C2B1E] cursor-pointer"
              >
                Show All Recipes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRecipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => openRecipeDetail(recipe)}
                  className="group text-left bg-white rounded-2xl border border-[#C8A45D]/35 overflow-hidden hover:border-[#0C2B1E] transition-all flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="aspect-[16/10] bg-[#F4EDE0] overflow-hidden relative">
                      <img
                        src={recipe.imageUrl}
                        alt={recipe.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-medium text-[#A8823B]">
                        <span>{recipe.cuisine}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{recipe.foodCategory}</span>
                        {recipe.isAiGenerated && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="text-[#0C2B1E] font-semibold">AI Created</span>
                          </>
                        )}
                      </p>
                      <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E] leading-snug">
                        {recipe.name}
                      </h3>
                      <p className="text-xs text-[#5B6960] line-clamp-2 leading-relaxed">
                        {recipe.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-[#FAF6EE]/70 border-t border-[#EFE8D8] flex items-center justify-between text-xs text-[#4E5E54]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#A8823B]" aria-hidden="true" />
                      {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min
                    </span>
                    <span>{recipe.difficulty}</span>
                    <span className="font-semibold text-[#0C2B1E] group-hover:text-[#A8823B] transition-colors">
                      View Recipe
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* AI Hotel Menu Generator ("Create Hotel Menu") */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateMenu}
            className="lg:col-span-4 bg-white rounded-2xl border border-[#C8A45D]/40 p-6 space-y-4"
          >
            <div>
              <h2 className="font-luxury text-2xl font-semibold text-[#0C2B1E]">
                Create Hotel Menu
              </h2>
              <p className="text-xs text-[#5B6960] mt-1">
                Compose a bespoke multi-course hotel menu and compare required ingredients against
                your live kitchen stock.
              </p>
            </div>

            {menuError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{menuError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Meal Service
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B]"
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Dietary Preference
              </label>
              <select
                value={menuDietary}
                onChange={(e) => setMenuDietary(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B]"
              >
                <option value="Mixed (Vegetarian & Non-Vegetarian)">
                  Mixed (Vegetarian &amp; Non-Vegetarian)
                </option>
                <option value="Vegetarian Only">Vegetarian Only</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Cuisine Direction
              </label>
              <select
                value={menuCuisine}
                onChange={(e) => setMenuCuisine(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B]"
              >
                <option value="Mixed Five-Star Luxury">Mixed Five-Star Luxury</option>
                <option value="Indian">Indian</option>
                <option value="Italian">Italian</option>
                <option value="Asian">Asian</option>
                <option value="Continental">Continental</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                Budget Range
              </label>
              <select
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B]"
              >
                <option value="Business Luxury">Business Luxury</option>
                <option value="Five-Star Signature">Five-Star Signature</option>
                <option value="Grand Royal Gala">Grand Royal Gala</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                  Guests
                </label>
                <input
                  type="number"
                  min="2"
                  max="500"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                  Courses
                </label>
                <select
                  value={courses}
                  onChange={(e) => setCourses(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm"
                >
                  <option value="3">3 Courses</option>
                  <option value="4">4 Courses</option>
                  <option value="5">5 Courses</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGeneratingMenu}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] disabled:opacity-60 text-white text-xs font-semibold border border-[#C8A45D]/40 transition-colors cursor-pointer"
            >
              {isGeneratingMenu ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#E4D0A3]" aria-hidden="true" />
                  <span>Composing Menu...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#C8A45D]" aria-hidden="true" />
                  <span>Generate Hotel Menu</span>
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-8 space-y-5">
            {isGeneratingMenu ? (
              <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-12 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#0C2B1E] animate-spin mx-auto" aria-hidden="true" />
                <p className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                  Curating your bespoke hotel menu...
                </p>
                <p className="text-xs text-[#5B6960]">
                  Balancing courses, dietary notes, and estimating required stock for {guests} guests.
                </p>
              </div>
            ) : !generatedMenu ? (
              <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-10 text-center space-y-3">
                <ChefHat className="w-10 h-10 text-[#C8A45D] mx-auto" aria-hidden="true" />
                <h3 className="font-luxury text-2xl font-semibold text-[#0C2B1E]">
                  Bespoke Five-Star Menu Preview
                </h3>
                <p className="text-xs text-[#5B6960] max-w-md mx-auto leading-relaxed">
                  Select your service type, cuisine, guest count, and courses on the left to
                  generate Starters, Main Courses, Side Dishes, Desserts, and Beverages—complete
                  with an inventory shortage check.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Luxury Menu Card */}
                <div className="bg-white rounded-2xl border border-[#C8A45D]/50 overflow-hidden shadow-sm">
                  <div className="px-6 py-6 bg-[#0C2B1E] text-white text-center border-b border-[#C8A45D]/40 space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E4D0A3]">
                      {mealType} Service · {guests} Guests · {menuCuisine}
                    </p>
                    <h3 className="font-luxury text-3xl font-semibold">
                      {generatedMenu.menuTitle}
                    </h3>
                    <p className="text-xs text-[#FAF6EE]/80 max-w-xl mx-auto">
                      {generatedMenu.chefNote}
                    </p>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    {generatedMenu.sections.map((section) => (
                      <div key={section.courseName} className="space-y-3">
                        <h4 className="font-luxury text-xl font-semibold text-[#0C2B1E] pb-1.5 border-b border-[#C8A45D]/35">
                          {section.courseName}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {section.dishes.map((dish) => (
                            <div
                              key={dish.name}
                              className="p-4 rounded-xl bg-[#FAF6EE]/70 border border-[#E7DEC9] space-y-1.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-[#0C2B1E]">
                                  {dish.name}
                                </p>
                                <span className="text-[11px] font-medium text-[#A8823B] whitespace-nowrap">
                                  {dish.dietaryTag}
                                </span>
                              </div>
                              <p className="text-xs text-[#4E5E54] leading-relaxed">
                                {dish.description}
                              </p>
                              <p className="text-[11px] text-[#6B7970]">
                                Key stock: {dish.keyIngredients.join(', ')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Menu Ingredient Comparison Against Live Inventory */}
                <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h4 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                        Menu Stock Readiness Audit
                      </h4>
                      <p className="text-xs text-[#5B6960]">
                        Comparison of menu requirements against your current hotel inventory.
                      </p>
                    </div>
                    {menuInventoryAudit.some((m) => m.missingQty > 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          const missing = menuInventoryAudit.filter((m) => m.missingQty > 0);
                          onAddMissingToGrocery(
                            missing.map((m) => ({
                              name: m.ingredientName,
                              quantity: m.missingQty,
                              unit: m.requiredUnit,
                              reason: `Menu: ${generatedMenu.menuTitle}`,
                            }))
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-[#081E15] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add Missing Stock to Grocery List</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {menuInventoryAudit.map((row) => (
                      <div
                        key={row.ingredientName}
                        className="px-4 py-3 rounded-xl border border-[#E7DEC9] bg-[#FAF6EE]/50 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#14221B] truncate">
                            {row.ingredientName}
                          </p>
                          <p className="text-[11px] text-[#5B6960] font-mono tabular-nums">
                            Need {row.requiredQty} {row.requiredUnit} · In stock {row.availableQty}{' '}
                            {row.availableUnit}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap ${
                            row.status === 'available'
                              ? 'text-[#11693A]'
                              : row.status === 'partial'
                                ? 'text-[#B56A14]'
                                : 'text-[#A62121]'
                          }`}
                        >
                          {row.status === 'available'
                            ? 'In Stock'
                            : `Need ${row.missingQty} ${row.requiredUnit}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recipe Detail Modal */}
      {activeRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081E15]/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-detail-title"
        >
          <div className="w-full max-w-4xl bg-white rounded-2xl border border-[#C8A45D]/50 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="relative h-52 sm:h-64 shrink-0 bg-[#0C2B1E]">
              <img
                src={activeRecipe.imageUrl}
                alt={activeRecipe.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081E15]/90 via-[#081E15]/40 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveRecipe(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-[#081E15]/70 text-white hover:bg-[#081E15] cursor-pointer"
                aria-label="Close recipe"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-5 left-6 right-6 text-white space-y-1">
                <p className="text-xs font-semibold text-[#E4D0A3]">
                  {activeRecipe.cuisine} · {activeRecipe.foodCategory} · {activeRecipe.difficulty}
                </p>
                <h2 id="recipe-detail-title" className="font-luxury text-3xl sm:text-4xl font-semibold">
                  {activeRecipe.name}
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              <p className="text-sm text-[#4E5E54] leading-relaxed">{activeRecipe.description}</p>

              {/* Meta & Serving Scaler */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF6EE] border border-[#E7DEC9]">
                <div className="flex flex-wrap items-center gap-6 text-xs">
                  <div>
                    <span className="block text-[#6B7970]">Prep Time</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0C2B1E]">
                      {activeRecipe.prepTimeMinutes} mins
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#6B7970]">Cook Time</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0C2B1E]">
                      {activeRecipe.cookTimeMinutes} mins
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#6B7970]">Allergens</span>
                    <span className="font-semibold text-[#0C2B1E]">
                      {activeRecipe.allergens.join(', ')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3">
                  <span className="text-xs font-semibold text-[#0C2B1E]">Scale Servings:</span>
                  <div className="inline-flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-[#C8A45D]/50">
                    <button
                      type="button"
                      onClick={() => setTargetServings((s) => Math.max(1, s - 1))}
                      className="p-1 text-[#0C2B1E] hover:text-[#A8823B] cursor-pointer"
                      aria-label="Decrease servings"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#0C2B1E] min-w-[28px] text-center">
                      {targetServings}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTargetServings((s) => s + 1)}
                      className="p-1 text-[#0C2B1E] hover:text-[#A8823B] cursor-pointer"
                      aria-label="Increase servings"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckStock}
                    className="px-4 py-2 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold border border-[#C8A45D]/40 cursor-pointer whitespace-nowrap"
                  >
                    Check Kitchen Stock
                  </button>
                </div>
              </div>

              {/* Stock Check Results */}
              {stockCheckResult && (
                <div className="rounded-2xl border border-[#C8A45D]/50 bg-[#FBF7EC] p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#0C2B1E]">
                        Kitchen Stock Check ({targetServings} servings)
                      </h3>
                      <p className="text-xs text-[#5B6960]">
                        {stockCheckResult.filter((s) => s.missingQty === 0).length} of{' '}
                        {stockCheckResult.length} ingredients ready in inventory.
                      </p>
                    </div>
                    {stockCheckResult.some((s) => s.missingQty > 0) ? (
                      <button
                        type="button"
                        onClick={handleAddRecipeMissingToGrocery}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-[#081E15] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add Missing Ingredients to Grocery List</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#11693A]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>All ingredients available for service!</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {stockCheckResult.map((row) => (
                      <div
                        key={row.ingredientName}
                        className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E7DEC9] flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#14221B]">
                            {row.ingredientName}
                          </span>
                          <span className="block text-[11px] text-[#6B7970] font-mono tabular-nums">
                            Need {row.requiredQty} {row.requiredUnit} · Stock {row.availableQty}{' '}
                            {row.availableUnit}
                          </span>
                        </div>
                        <span
                          className={`font-semibold whitespace-nowrap ${
                            row.status === 'available'
                              ? 'text-[#11693A]'
                              : row.status === 'partial'
                                ? 'text-[#B56A14]'
                                : 'text-[#A62121]'
                          }`}
                        >
                          {row.status === 'available'
                            ? 'Available'
                            : `Missing ${row.missingQty} ${row.requiredUnit}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ingredients & Instructions */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-5 space-y-3">
                  <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E] pb-1 border-b border-[#E7DEC9]">
                    Ingredients ({targetServings} servings)
                  </h3>
                  <ul className="divide-y divide-[#EFE8D8] text-xs">
                    {activeRecipe.ingredients.map((ing) => {
                      const scaledQty = Number(
                        ((ing.quantity * targetServings) / Math.max(1, activeRecipe.servings)).toFixed(2)
                      );
                      return (
                        <li
                          key={ing.name}
                          className="py-2.5 flex items-baseline justify-between gap-3"
                        >
                          <div>
                            <span className="font-semibold text-[#14221B]">{ing.name}</span>
                            {ing.prepNote && (
                              <span className="block text-[11px] text-[#6B7970]">
                                {ing.prepNote}
                              </span>
                            )}
                          </div>
                          <span className="font-mono tabular-nums font-semibold text-[#0C2B1E] whitespace-nowrap">
                            {scaledQty} {ing.unit}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="md:col-span-7 space-y-5">
                  <div className="space-y-3">
                    <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E] pb-1 border-b border-[#E7DEC9]">
                      Chef Preparation Steps
                    </h3>
                    <ol className="space-y-3">
                      {activeRecipe.instructions.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-xs text-[#2A3B31] leading-relaxed">
                          <span className="w-6 h-6 rounded-full bg-[#0C2B1E] text-[#E4D0A3] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF6EE] border border-[#E7DEC9] space-y-2">
                    <h4 className="text-xs font-bold text-[#0C2B1E]">
                      Five-Star Plating &amp; Presentation
                    </h4>
                    <p className="text-xs text-[#4E5E54] leading-relaxed">
                      {activeRecipe.platingStyle}
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center p-3 rounded-xl border border-[#E7DEC9] text-xs">
                    <div>
                      <span className="block text-[11px] text-[#6B7970]">Calories</span>
                      <span className="font-mono font-semibold text-[#0C2B1E]">
                        {activeRecipe.nutrition.calories}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#6B7970]">Protein</span>
                      <span className="font-mono font-semibold text-[#0C2B1E]">
                        {activeRecipe.nutrition.protein}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#6B7970]">Carbs</span>
                      <span className="font-mono font-semibold text-[#0C2B1E]">
                        {activeRecipe.nutrition.carbs}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#6B7970]">Fat</span>
                      <span className="font-mono font-semibold text-[#0C2B1E]">
                        {activeRecipe.nutrition.fat}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic AI Recipe Generator Modal */}
      {showAiRecipeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081E15]/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-recipe-title"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl border border-[#C8A45D]/50 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#0C2B1E] text-white border-b border-[#C8A45D]/30">
              <h2 id="ai-recipe-title" className="font-luxury text-xl font-semibold">
                Generate Custom Chef Recipe
              </h2>
              <button
                type="button"
                onClick={() => setShowAiRecipeModal(false)}
                className="p-1.5 rounded-lg text-[#FAF6EE]/70 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateRecipe} className="p-6 space-y-4">
              {recipeError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {recipeError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                  Dish Concept or Ingredients
                </label>
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g., Saffron poached salmon with herb butter sauce, or gourmet truffle mushroom pasta..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                    Cuisine
                  </label>
                  <select
                    value={aiCuisine}
                    onChange={(e) => setAiCuisine(e.target.value as RecipeCuisine)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-xs"
                  >
                    {CUISINES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                    Dietary
                  </label>
                  <select
                    value={aiDietary}
                    onChange={(e) => setAiDietary(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-xs"
                  >
                    <option value="Chef Choice">Chef Choice</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Seafood">Seafood</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2A3B31] mb-1.5">
                    Servings
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={aiServings}
                    onChange={(e) => setAiServings(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-xs tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#2A3B31] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useInventoryStock}
                  onChange={(e) => setUseInventoryStock(e.target.checked)}
                  className="w-4 h-4 rounded border-[#C8A45D] text-[#0C2B1E]"
                />
                <span>Prioritize ingredients currently available in kitchen inventory</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E7DEC9]">
                <button
                  type="button"
                  onClick={() => setShowAiRecipeModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#5B6960] hover:bg-[#FAF6EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGeneratingRecipe}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {isGeneratingRecipe ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Composing Recipe...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
                      <span>Create Recipe</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
