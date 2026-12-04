import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy & Cheese',
  'Meat & Poultry',
  'Seafood',
  'Grains & Pulses',
  'Bakery',
  'Spices & Herbs',
  'Sauces & Condiments',
  'Nuts & Dried Fruits',
  'Other',
] as const;

const UNITS = ['kg', 'grams', 'litres', 'pieces'] as const;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(error: unknown, res: express.Response) {
  const err = error as { status?: number; message?: string };
  const msg = err?.message || 'Unexpected error communicating with Gemini AI.';

  if (msg === 'MISSING_API_KEY') {
    return res.status(503).json({
      error:
        'Gemini API key is not configured. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  if (
    err?.status === 403 ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('API_KEY_INVALID')
  ) {
    return res.status(403).json({
      error:
        'The configured Gemini API key could not be authorized. Please check your key in Settings > Secrets.',
    });
  }
  if (err?.status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI request rate limit reached. Please wait a moment and try again.',
    });
  }
  console.error('[StockChef AI Server Error]:', error);
  return res.status(500).json({
    error: 'Could not complete the AI request. Please try again shortly.',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'StockChef AI' });
  });

  // 1. Multimodal Ingredient Image Scanner
  app.post('/api/ai/scan-ingredients', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || !mimeType) {
        return res.status(400).json({
          error: 'Please upload a valid image file before running analysis.',
        });
      }

      if (!mimeType.startsWith('image/')) {
        return res.status(400).json({
          error: 'Only image files (JPG, PNG, WebP) are supported for scanning.',
        });
      }

      const ai = getGeminiClient();
      const cleanBase64 = imageBase64.includes(',')
        ? imageBase64.split(',')[1]
        : imageBase64;

      const prompt = [
        'You are an executive culinary inventory specialist for a luxury five-star hotel kitchen.',
        'Inspect the uploaded photograph carefully.',
        'Rules:',
        '1. First decide if the image is clear enough and contains identifiable food or cooking ingredients. If it is blurry, too dark, obstructed, or shows no food ingredients, set isClear=false and write a polite clarityMessage asking the staff to upload a clearer photo.',
        '2. For each clearly visible food ingredient, return its common culinary name (e.g., "Heirloom Roma Tomatoes", "Atlantic Salmon", "Basmati Rice", "Parmesan Cheese"), its category from the allowed list, a short visual note describing freshness/appearance, a sensible stock unit (kg, grams, litres, or pieces), and a typical shelf-life estimate in whole days.',
        '3. CRITICAL: Do NOT invent, guess, or estimate exact weights or quantities from the photo. Kitchen staff will enter exact quantities manually.',
        '4. Only list ingredients you genuinely see in the image. Never fabricate items.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isClear: { type: Type.BOOLEAN },
              clarityMessage: { type: Type.STRING },
              detectedIngredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING, enum: [...CATEGORIES] },
                    suggestedUnit: { type: Type.STRING, enum: [...UNITS] },
                    visualObservation: { type: Type.STRING },
                    typicalShelfLifeDays: { type: Type.INTEGER },
                  },
                  required: [
                    'name',
                    'category',
                    'suggestedUnit',
                    'visualObservation',
                    'typicalShelfLifeDays',
                  ],
                },
              },
            },
            required: ['isClear', 'clarityMessage', 'detectedIngredients'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'The AI vision service returned an empty response. Please try again.',
        });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      return handleGeminiError(error, res);
    }
  });

  // 2. ChefMate AI – Intelligent Executive Chef Assistant (structured cards + grounded prose)
  app.post('/api/ai/assistant', async (req, res) => {
    try {
      const { question, inventory, alerts, recipes, history } = req.body as {
        question?: string;
        inventory?: unknown[];
        alerts?: unknown[];
        recipes?: unknown[];
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      };

      if (!question || !question.trim()) {
        return res.status(400).json({ error: 'Please enter a question for ChefMate AI.' });
      }

      const ai = getGeminiClient();
      const todayIso = new Date().toISOString().split('T')[0];

      const systemInstruction = [
        'You are ChefMate AI — Your Intelligent Executive Chef for a luxury five-star hotel kitchen.',
        `Today's date is ${todayIso}.`,
        'You must ground every inventory claim strictly in the live inventory records and active alerts provided.',
        'Never invent stock quantities or claim an unavailable ingredient is in stock.',
        'If the inventory is empty, state so clearly and offer helpful culinary guidance or suggest loading/adding kitchen stock first.',
        'Respond with refined, executive-chef clarity: structured bullet points, exact stock quantities/expiry dates when referencing inventory, and luxury hotel culinary standards.',
        'When your answer highlights specific ingredients from the live inventory or recommends dishes/recipes from the collection or new menu ideas, populate highlightedIngredients and/or suggestedRecipes in the JSON output so the UI renders rich cards.',
      ].join('\n');

      const contextPayload = JSON.stringify(
        {
          today: todayIso,
          inventoryCount: Array.isArray(inventory) ? inventory.length : 0,
          inventory: inventory ?? [],
          activeAlerts: alerts ?? [],
          availableRecipesSummary: recipes ?? [],
          recentConversation: Array.isArray(history) ? history.slice(-6) : [],
        },
        null,
        2
      );

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Kitchen Data Context:\n${contextPayload}\n\nCulinary Question: ${question.trim()}`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: {
                type: Type.STRING,
                description:
                  'Structured, polished executive-chef response using clean line breaks and bullet points.',
              },
              highlightedIngredients: {
                type: Type.ARRAY,
                description:
                  'Optional list of relevant ingredients actually present in the provided inventory or needing restock.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    quantityLabel: { type: Type.STRING },
                    statusNote: { type: Type.STRING },
                  },
                  required: ['name', 'category', 'quantityLabel', 'statusNote'],
                },
              },
              suggestedRecipes: {
                type: Type.ARRAY,
                description:
                  'Optional list of up to 4 relevant recipes or menu dishes discussed.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    cuisine: { type: Type.STRING },
                    note: { type: Type.STRING },
                  },
                  required: ['title', 'cuisine', 'note'],
                },
              },
            },
            required: ['answer'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'ChefMate AI could not generate a response. Please try again.',
        });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      return handleGeminiError(error, res);
    }
  });

  // 3. Dynamic Chef Recipe Generator
  app.post('/api/ai/generate-recipe', async (req, res) => {
    try {
      const {
        prompt,
        cuisine,
        dietary,
        servings,
        useAvailableInventory,
        inventory,
      } = req.body as {
        prompt?: string;
        cuisine?: string;
        dietary?: string;
        servings?: number;
        useAvailableInventory?: boolean;
        inventory?: unknown[];
      };

      if (!prompt || !prompt.trim()) {
        return res.status(400).json({ error: 'Please describe the dish or ingredients for the recipe.' });
      }

      const ai = getGeminiClient();
      const targetServings = Math.max(1, Math.min(50, Number(servings) || 4));

      const instructions = [
        'You are a five-star hotel executive chef creating a standardized kitchen recipe card.',
        `Generate a complete, authentic fine-dining recipe for ${targetServings} servings.`,
        cuisine ? `Preferred cuisine: ${cuisine}.` : '',
        dietary ? `Dietary preference: ${dietary}.` : '',
        useAvailableInventory && Array.isArray(inventory) && inventory.length > 0
          ? `Prioritize using ingredients currently available in this hotel kitchen inventory when appropriate:\n${JSON.stringify(inventory)}`
          : '',
        'Provide exact numeric ingredient quantities in standard kitchen units (kg, grams, litres, or pieces) scaled for the requested servings so the recipe integrates directly with hotel stock checks.',
        `Dish request: ${prompt.trim()}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: instructions,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              cuisine: {
                type: Type.STRING,
                enum: [
                  'Indian',
                  'Italian',
                  'Chinese & Asian',
                  'Continental',
                  'Desserts & Bakery',
                  'Breakfast & Beverages',
                ],
              },
              foodCategory: {
                type: Type.STRING,
                enum: ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Seafood', 'Pastry', 'Beverage'],
              },
              prepTimeMinutes: { type: Type.INTEGER },
              cookTimeMinutes: { type: Type.INTEGER },
              difficulty: { type: Type.STRING, enum: ['Easy', 'Medium', 'Chef Signature'] },
              servings: { type: Type.INTEGER },
              description: { type: Type.STRING },
              ingredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING, enum: [...UNITS] },
                    prepNote: { type: Type.STRING },
                  },
                  required: ['name', 'quantity', 'unit'],
                },
              },
              instructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              nutrition: {
                type: Type.OBJECT,
                properties: {
                  calories: { type: Type.STRING },
                  protein: { type: Type.STRING },
                  carbs: { type: Type.STRING },
                  fat: { type: Type.STRING },
                },
                required: ['calories', 'protein', 'carbs', 'fat'],
              },
              allergens: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              platingStyle: { type: Type.STRING },
            },
            required: [
              'name',
              'cuisine',
              'foodCategory',
              'prepTimeMinutes',
              'cookTimeMinutes',
              'difficulty',
              'servings',
              'description',
              'ingredients',
              'instructions',
              'nutrition',
              'allergens',
              'platingStyle',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Could not generate recipe. Please try again.' });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      return handleGeminiError(error, res);
    }
  });

  // 4. AI Hotel Menu Generator ("Create Hotel Menu")
  app.post('/api/ai/generate-menu', async (req, res) => {
    try {
      const {
        mealType,
        dietary,
        cuisine,
        budgetRange,
        guests,
        courses,
        inventory,
      } = req.body as {
        mealType?: string;
        dietary?: string;
        cuisine?: string;
        budgetRange?: string;
        guests?: number;
        courses?: number;
        inventory?: unknown[];
      };

      const ai = getGeminiClient();
      const guestCount = Math.max(2, Math.min(500, Number(guests) || 20));
      const courseCount = Math.max(2, Math.min(7, Number(courses) || 4));

      const prompt = [
        'You are the Executive Culinary Director of a five-star luxury hotel.',
        `Design a cohesive, bespoke ${mealType || 'Dinner'} hotel menu for ${guestCount} guests.`,
        `Dietary requirement: ${dietary || 'Mixed (Vegetarian & Non-Vegetarian)'}.`,
        `Cuisine direction: ${cuisine || 'Mixed Luxury'}.`,
        `Budget tier: ${budgetRange || 'Premium Five-Star'}.`,
        `Target course structure: ${courseCount} courses organized across Starters, Main Courses, Side Dishes, Desserts, and Beverages.`,
        'Provide refined, evocative dish titles and tasting descriptions.',
        'Also compile the consolidated list of key ingredients required to execute this menu for the specified guest count, using standard stock units (kg, grams, litres, pieces) so kitchen management can compare it directly against live inventory.',
        Array.isArray(inventory) && inventory.length > 0
          ? `Current hotel kitchen stock for awareness:\n${JSON.stringify(inventory)}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              menuTitle: { type: Type.STRING },
              chefNote: { type: Type.STRING },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    courseName: {
                      type: Type.STRING,
                      enum: ['Starters', 'Main Courses', 'Side Dishes', 'Desserts', 'Beverages'],
                    },
                    dishes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          description: { type: Type.STRING },
                          dietaryTag: { type: Type.STRING },
                          keyIngredients: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                        },
                        required: ['name', 'description', 'dietaryTag', 'keyIngredients'],
                      },
                    },
                  },
                  required: ['courseName', 'dishes'],
                },
              },
              requiredIngredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING, enum: [...CATEGORIES] },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING, enum: [...UNITS] },
                  },
                  required: ['name', 'category', 'quantity', 'unit'],
                },
              },
            },
            required: ['menuTitle', 'chefNote', 'sections', 'requiredIngredients'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Could not generate hotel menu. Please try again.' });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      return handleGeminiError(error, res);
    }
  });

  // 5. Smart Grocery Purchase Generator (Daily / Weekly + Recipe-Aware)
  app.post('/api/ai/grocery-plan', async (req, res) => {
    try {
      const { inventory, cuisineFocus, planHorizon, recipeNeeds } = req.body as {
        inventory?: unknown[];
        cuisineFocus?: string;
        planHorizon?: 'daily' | 'weekly';
        recipeNeeds?: unknown[];
      };

      const ai = getGeminiClient();
      const todayIso = new Date().toISOString().split('T')[0];
      const horizon = planHorizon === 'weekly' ? 'weekly (7-day hotel volume)' : 'daily (next 24-48h prep)';

      const prompt = [
        `Today's date is ${todayIso}.`,
        `Generate a ${horizon} hotel kitchen grocery purchase plan.`,
        'Instructions:',
        '1. Identify all items currently at or below their minStockLevel, or already expired/expiring soon that need replacement.',
        '2. Factor in any recipe requirements provided below if present.',
        '3. Calculate sensible recommended purchase quantities scaled appropriately for the chosen horizon (daily vs weekly).',
        '4. Suggest up to 4 essential missing luxury hotel kitchen staples if gaps exist (mark priority="optional").',
        '5. CRITICAL: Do NOT invent prices or dollar amounts.',
        cuisineFocus ? `Kitchen service focus: ${cuisineFocus}` : '',
        Array.isArray(recipeNeeds) && recipeNeeds.length > 0
          ? `Upcoming Recipe Requirements:\n${JSON.stringify(recipeNeeds, null, 2)}`
          : '',
        `Current Inventory:\n${JSON.stringify(inventory ?? [], null, 2)}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING, enum: [...CATEGORIES] },
                    suggestedQty: { type: Type.NUMBER },
                    unit: { type: Type.STRING, enum: [...UNITS] },
                    priority: {
                      type: Type.STRING,
                      enum: ['urgent', 'recommended', 'optional'],
                    },
                    reason: { type: Type.STRING },
                  },
                  required: ['name', 'category', 'suggestedQty', 'unit', 'priority', 'reason'],
                },
              },
            },
            required: ['summary', 'items'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Could not generate grocery plan. Please try again.',
        });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      return handleGeminiError(error, res);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StockChef AI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
