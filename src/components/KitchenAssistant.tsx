import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChefHat,
  Loader2,
  Package,
  Send,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { askChefMateAssistant } from '../services/aiService';
import {
  AssistantMessage,
  ChefRecipe,
  ComputedAlert,
  IngredientItem,
} from '../types/inventory';

interface KitchenAssistantProps {
  inventory: IngredientItem[];
  alerts: ComputedAlert[];
  recipes: ChefRecipe[];
  onOpenGroceryPlanner: () => void;
  onOpenRecipes: () => void;
}

type PromptTopic =
  | 'Inventory'
  | 'Recipe Suggestions'
  | 'Purchasing'
  | 'Food Management'
  | 'Hotel Menu Planning';

const PROMPT_GROUPS: Record<PromptTopic, string[]> = {
  Inventory: [
    'What ingredients are available today?',
    'Which items are running low?',
    'What ingredients are expiring soon?',
    'Show me all available seafood.',
  ],
  'Recipe Suggestions': [
    "What can our chef prepare with today's ingredients?",
    'Suggest a premium vegetarian dinner menu.',
    'Create a three-course fine-dining menu.',
    'Suggest Italian dishes using available stock.',
    'Recommend desserts for our restaurant.',
  ],
  Purchasing: [
    'What should we purchase today?',
    'Generate a weekly grocery list.',
    'Which ingredients need urgent restocking?',
  ],
  'Food Management': [
    'How can we reduce food wastage?',
    'Suggest ways to use ingredients nearing expiry.',
    'Recommend proper ingredient storage practices.',
  ],
  'Hotel Menu Planning': [
    'Create a breakfast buffet menu.',
    'Design a luxury dinner menu.',
    'Suggest a five-course dining experience.',
    'Create a vegetarian banquet menu.',
  ],
};

const TOPICS = Object.keys(PROMPT_GROUPS) as PromptTopic[];

export function KitchenAssistant({
  inventory,
  alerts,
  recipes,
  onOpenGroceryPlanner,
  onOpenRecipes,
}: KitchenAssistantProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [activeTopic, setActiveTopic] = useState<PromptTopic>('Inventory');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: AssistantMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await askChefMateAssistant({
        question: trimmed,
        inventory,
        alerts,
        recipes,
        history: nextHistory,
      });

      const assistantMsg: AssistantMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        text: response.answer,
        highlightedIngredients: response.highlightedIngredients,
        suggestedRecipes: response.suggestedRecipes,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach ChefMate AI right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-6">
      {/* Executive Chef Header */}
      <div className="bg-gradient-to-r from-[#0C2B1E] to-[#113928] text-white rounded-2xl border border-[#C8A45D]/45 p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#C8A45D] text-[#081E15] flex items-center justify-center shrink-0">
            <ChefHat className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-luxury text-2xl font-semibold text-white leading-tight">
              ChefMate AI – Your Intelligent Executive Chef
            </h2>
            <p className="text-xs text-[#E4D0A3]">
              Live context: <span className="font-mono tabular-nums">{inventory.length}</span>{' '}
              inventory items · <span className="font-mono tabular-nums">{activeAlertsCount}</span>{' '}
              alerts · <span className="font-mono tabular-nums">{recipes.length}</span> signature
              recipes
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenRecipes}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C8A45D]/50 bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
            <span>Chef&apos;s Recipes</span>
          </button>
          <button
            type="button"
            onClick={onOpenGroceryPlanner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] text-xs font-bold text-[#081E15] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Purchase List</span>
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-[#FAF6EE]/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Categorized Suggested Questions */}
      <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-5 space-y-3.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setActiveTopic(topic)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTopic === topic
                  ? 'bg-[#0C2B1E] text-[#E4D0A3]'
                  : 'bg-[#FAF6EE] text-[#4E5E54] hover:bg-[#F4EDE0]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {PROMPT_GROUPS[activeTopic].map((q) => (
            <button
              key={q}
              type="button"
              disabled={isLoading}
              onClick={() => sendQuestion(q)}
              className="px-3.5 py-2 rounded-xl border border-[#C8A45D]/40 bg-[#FAF6EE]/70 hover:border-[#0C2B1E] hover:bg-[#F3F8F5] text-xs font-medium text-[#0C2B1E] transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Consultation Thread */}
      <div className="bg-white rounded-2xl border border-[#C8A45D]/40 overflow-hidden flex flex-col">
        <div className="p-5 sm:p-6 space-y-5 min-h-[340px] max-h-[560px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="py-12 text-center space-y-3 max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-[#E5EFE9] text-[#0C2B1E] border border-[#C8A45D]/40 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-[#A8823B]" aria-hidden="true" />
              </div>
              <h3 className="font-luxury text-2xl font-semibold text-[#0C2B1E]">
                Consult Your Executive Chef
              </h3>
              <p className="text-xs text-[#5B6960] leading-relaxed">
                Select any question above or write a culinary prompt below. ChefMate AI audits your
                actual hotel inventory and recipe library—never inventing unavailable stock.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-5 py-4 text-sm leading-relaxed space-y-3 ${
                    msg.role === 'user'
                      ? 'bg-[#0C2B1E] text-white border border-[#C8A45D]/40'
                      : 'bg-[#FAF6EE] border border-[#C8A45D]/35 text-[#14221B]'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.text}</div>

                  {/* Structured Ingredient Cards when returned */}
                  {msg.role === 'assistant' &&
                    msg.highlightedIngredients &&
                    msg.highlightedIngredients.length > 0 && (
                      <div className="pt-2 border-t border-[#E7DEC9] space-y-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#A8823B]">
                          Inventory Snapshot
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.highlightedIngredients.map((ing, i) => (
                            <div
                              key={`${ing.name}_${i}`}
                              className="p-3 rounded-xl bg-white border border-[#E7DEC9] flex items-start justify-between gap-2"
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                <Package
                                  className="w-3.5 h-3.5 text-[#0C2B1E] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#0C2B1E] truncate">
                                    {ing.name}
                                  </p>
                                  <p className="text-[11px] text-[#5B6960] truncate">
                                    {ing.category} · {ing.statusNote}
                                  </p>
                                </div>
                              </div>
                              <span className="text-[11px] font-mono tabular-nums font-semibold text-[#0C2B1E] whitespace-nowrap">
                                {ing.quantityLabel}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Structured Recipe Cards when returned */}
                  {msg.role === 'assistant' &&
                    msg.suggestedRecipes &&
                    msg.suggestedRecipes.length > 0 && (
                      <div className="pt-2 border-t border-[#E7DEC9] space-y-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#A8823B]">
                          Culinary Recommendations
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.suggestedRecipes.map((rec, i) => (
                            <button
                              key={`${rec.title}_${i}`}
                              type="button"
                              onClick={onOpenRecipes}
                              className="text-left p-3 rounded-xl bg-white border border-[#E7DEC9] hover:border-[#0C2B1E] transition-colors cursor-pointer"
                            >
                              <p className="text-xs font-semibold text-[#0C2B1E]">
                                {rec.title}
                              </p>
                              <p className="text-[11px] text-[#A8823B] font-medium">
                                {rec.cuisine}
                              </p>
                              <p className="text-[11px] text-[#5B6960] mt-0.5">{rec.note}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  <div
                    className={`text-[11px] font-mono tabular-nums ${
                      msg.role === 'user' ? 'text-[#E4D0A3]/80' : 'text-[#7C8880]'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FAF6EE] border border-[#C8A45D]/40 text-xs font-semibold text-[#0C2B1E]">
                <Loader2 className="w-4 h-4 animate-spin text-[#A8823B]" aria-hidden="true" />
                <span>ChefMate AI is reviewing your kitchen stock and recipes...</span>
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mx-5 mb-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 bg-[#FAF6EE] border-t border-[#E7DEC9] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ChefMate AI about stock, menus, waste reduction, or purchasing..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#DDD3BE] bg-white text-sm text-[#14221B] placeholder:text-[#8A948D] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40 focus:border-[#0C2B1E]"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] disabled:opacity-50 text-white text-xs font-semibold border border-[#C8A45D]/40 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4 text-[#E4D0A3]" aria-hidden="true" />
            <span className="hidden sm:inline">Consult Chef</span>
          </button>
        </form>
      </div>
    </div>
  );
}
