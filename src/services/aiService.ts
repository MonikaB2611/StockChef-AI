import {
  AssistantMessage,
  ChefRecipe,
  ComputedAlert,
  GeneratedHotelMenu,
  GroceryPlanItem,
  IngredientItem,
  ScanAnalysisResponse,
} from '../types/inventory';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }
  return data as T;
}

export async function analyzeIngredientImage(
  imageBase64: string,
  mimeType: string
): Promise<ScanAnalysisResponse> {
  return postJson<ScanAnalysisResponse>('/api/ai/scan-ingredients', {
    imageBase64,
    mimeType,
  });
}

export async function askChefMateAssistant(params: {
  question: string;
  inventory: IngredientItem[];
  alerts: ComputedAlert[];
  recipes: ChefRecipe[];
  history: AssistantMessage[];
}): Promise<{
  answer: string;
  highlightedIngredients?: AssistantMessage['highlightedIngredients'];
  suggestedRecipes?: AssistantMessage['suggestedRecipes'];
}> {
  return postJson('/api/ai/assistant', {
    question: params.question,
    inventory: params.inventory.map((item) => ({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minStockLevel: item.minStockLevel,
      purchaseDate: item.purchaseDate,
      expiryDate: item.expiryDate,
    })),
    alerts: params.alerts
      .filter((a) => !a.resolved)
      .map((a) => ({
        title: a.title,
        type: a.type,
        severity: a.severity,
        description: a.description,
      })),
    recipes: params.recipes.map((r) => ({
      name: r.name,
      cuisine: r.cuisine,
      foodCategory: r.foodCategory,
      keyIngredients: r.ingredients.slice(0, 6).map((i) => i.name),
    })),
    history: params.history.map((m) => ({ role: m.role, text: m.text })),
  });
}

export async function generateChefRecipe(params: {
  prompt: string;
  cuisine?: string;
  dietary?: string;
  servings?: number;
  useAvailableInventory?: boolean;
  inventory?: IngredientItem[];
}): Promise<Omit<ChefRecipe, 'id' | 'imageUrl'>> {
  return postJson('/api/ai/generate-recipe', {
    ...params,
    inventory: params.inventory?.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      unit: i.unit,
    })),
  });
}

export async function generateHotelMenu(params: {
  mealType: string;
  dietary: string;
  cuisine: string;
  budgetRange: string;
  guests: number;
  courses: number;
  inventory: IngredientItem[];
}): Promise<GeneratedHotelMenu> {
  return postJson('/api/ai/generate-menu', {
    ...params,
    inventory: params.inventory.map((i) => ({
      name: i.name,
      category: i.category,
      quantity: i.quantity,
      unit: i.unit,
    })),
  });
}

export async function generateSmartGroceryPlan(params: {
  inventory: IngredientItem[];
  cuisineFocus?: string;
  planHorizon: 'daily' | 'weekly';
  recipeNeeds?: Array<{ name: string; quantity: number; unit: string }>;
}): Promise<{
  summary: string;
  items: Array<{
    name: string;
    category: GroceryPlanItem['category'];
    suggestedQty: number;
    unit: GroceryPlanItem['unit'];
    priority: GroceryPlanItem['priority'];
    reason: string;
  }>;
}> {
  return postJson('/api/ai/grocery-plan', {
    inventory: params.inventory.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minStockLevel: item.minStockLevel,
      expiryDate: item.expiryDate,
    })),
    cuisineFocus: params.cuisineFocus,
    planHorizon: params.planHorizon,
    recipeNeeds: params.recipeNeeds,
  });
}
