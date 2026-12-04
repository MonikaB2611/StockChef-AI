import { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { analyzeIngredientImage } from '../services/aiService';
import {
  DetectedIngredientDraft,
  INGREDIENT_CATEGORIES,
  INGREDIENT_UNITS,
  IngredientCategory,
  IngredientItem,
  IngredientUnit,
} from '../types/inventory';
import { addDaysToIsoDate, getTodayIsoDate } from '../utils/inventoryStatus';

interface IngredientScannerProps {
  onAddConfirmedIngredients: (
    items: Array<Omit<IngredientItem, 'id' | 'createdAt' | 'updatedAt'>>
  ) => void;
  onGoToInventory: () => void;
}

const SAMPLE_SCAN_PHOTOS = [
  {
    id: 'produce',
    label: 'Produce Prep Table',
    path: '/src/assets/images/scan_sample_produce_1796358666213.jpg',
  },
  {
    id: 'pantry',
    label: 'Pantry & Dairy Shelf',
    path: '/src/assets/images/scan_sample_pantry_1796358666691.jpg',
  },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

async function urlToBase64(url: string): Promise<{ dataUrl: string; mimeType: string }> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load sample kitchen photo.');
  }
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to encode sample image.'));
    reader.readAsDataURL(blob);
  });
  return { dataUrl, mimeType };
}

export function IngredientScanner({
  onAddConfirmedIngredients,
  onGoToInventory,
}: IngredientScannerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unclearMessage, setUnclearMessage] = useState<string | null>(null);
  const [scanSummary, setScanSummary] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DetectedIngredientDraft[]>([]);
  const [addedSuccessCount, setAddedSuccessCount] = useState<number | null>(null);

  const today = getTodayIsoDate();

  const handleFileSelected = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    try {
      setErrorMsg(null);
      setUnclearMessage(null);
      setScanSummary(null);
      setDrafts([]);
      setAddedSuccessCount(null);
      const dataUrl = await fileToDataUrl(file);
      setPreviewUrl(dataUrl);
      setImageMimeType(file.type || 'image/jpeg');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleSamplePhoto = async (samplePath: string) => {
    try {
      setErrorMsg(null);
      setUnclearMessage(null);
      setScanSummary(null);
      setDrafts([]);
      setAddedSuccessCount(null);
      const { dataUrl, mimeType } = await urlToBase64(samplePath);
      setPreviewUrl(dataUrl);
      setImageMimeType(mimeType);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load sample photo.');
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    setUnclearMessage(null);
    setScanSummary(null);
    setAddedSuccessCount(null);

    try {
      const result = await analyzeIngredientImage(previewUrl, imageMimeType);

      if (!result.isClear) {
        setDrafts([]);
        setUnclearMessage(
          result.clarityMessage ||
            'The uploaded photo is unclear or does not show identifiable food ingredients. Please upload a clearer, well-lit image.'
        );
        return;
      }

      if (!result.detectedIngredients || result.detectedIngredients.length === 0) {
        setDrafts([]);
        setUnclearMessage(
          'No clear kitchen ingredients were detected in this photograph. Try uploading a closer, well-lit photo.'
        );
        return;
      }

      setScanSummary(
        result.clarityMessage || `Detected ${result.detectedIngredients.length} ingredients.`
      );
      setDrafts(
        result.detectedIngredients.map((item, idx) => {
          const shelfDays = Math.max(1, Number(item.typicalShelfLifeDays) || 7);
          return {
            id: `draft_${Date.now()}_${idx}`,
            name: item.name,
            category: INGREDIENT_CATEGORIES.includes(item.category) ? item.category : 'Other',
            suggestedUnit: INGREDIENT_UNITS.includes(item.suggestedUnit)
              ? item.suggestedUnit
              : 'kg',
            visualObservation: item.visualObservation,
            typicalShelfLifeDays: shelfDays,
            quantity: '',
            unit: INGREDIENT_UNITS.includes(item.suggestedUnit) ? item.suggestedUnit : 'kg',
            purchaseDate: today,
            expiryDate: addDaysToIsoDate(today, shelfDays),
            minStockLevel: '3',
            confirmed: true,
          };
        })
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to analyze the image. Please check your connection and try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateDraft = (id: string, patch: Partial<DetectedIngredientDraft>) => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const removeDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  const addEmptyDraft = () => {
    setDrafts((prev) => [
      ...prev,
      {
        id: `draft_${Date.now()}`,
        name: '',
        category: 'Vegetables',
        suggestedUnit: 'kg',
        visualObservation: 'Added manually during review',
        typicalShelfLifeDays: 6,
        quantity: '',
        unit: 'kg',
        purchaseDate: today,
        expiryDate: addDaysToIsoDate(today, 6),
        minStockLevel: '3',
        confirmed: true,
      },
    ]);
  };

  const handleConfirmAll = () => {
    setErrorMsg(null);
    const confirmedDrafts = drafts.filter((d) => d.confirmed);

    if (confirmedDrafts.length === 0) {
      setErrorMsg('Select at least one detected ingredient to add to your inventory.');
      return;
    }

    for (const d of confirmedDrafts) {
      if (!d.name.trim()) {
        setErrorMsg('Every confirmed ingredient must have a name.');
        return;
      }
      const qty = Number(d.quantity);
      if (d.quantity.trim() === '' || Number.isNaN(qty) || qty < 0) {
        setErrorMsg(
          `Please enter the exact quantity for "${d.name || 'unnamed item'}" before adding to inventory.`
        );
        return;
      }
      const minQty = Number(d.minStockLevel);
      if (d.minStockLevel.trim() === '' || Number.isNaN(minQty) || minQty < 0) {
        setErrorMsg(`Please enter a valid minimum stock level for "${d.name}".`);
        return;
      }
    }

    const payload = confirmedDrafts.map((d) => ({
      name: d.name.trim(),
      category: d.category,
      quantity: Number(d.quantity),
      unit: d.unit,
      purchaseDate: d.purchaseDate || today,
      expiryDate: d.expiryDate || addDaysToIsoDate(today, d.typicalShelfLifeDays),
      minStockLevel: Number(d.minStockLevel),
      notes: d.visualObservation,
      source: 'ai_scan' as const,
    }));

    onAddConfirmedIngredients(payload);
    setAddedSuccessCount(payload.length);
    setDrafts([]);
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setDrafts([]);
    setErrorMsg(null);
    setUnclearMessage(null);
    setScanSummary(null);
    setAddedSuccessCount(null);
  };

  return (
    <div className="space-y-6">
      {addedSuccessCount !== null && (
        <div className="bg-[#E5EFE9] border border-[#C8A45D]/50 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0C2B1E] text-[#E4D0A3] flex items-center justify-center shrink-0">
              <Check className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0C2B1E]">
                Added {addedSuccessCount} scanned ingredient{addedSuccessCount === 1 ? '' : 's'} to
                inventory
              </p>
              <p className="text-xs text-[#2B4A3A] mt-0.5">
                Stock levels, expiry alerts, and recipe availability have been updated.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToInventory}
            className="px-4 py-2 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            View in Inventory
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                  Upload Kitchen Photograph
                </h3>
                <p className="text-xs text-[#5B6960]">
                  Gemini Vision identifies food items without guessing weights.
                </p>
              </div>
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD3BE] text-xs font-semibold text-[#0C2B1E] hover:bg-[#FAF6EE] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
                e.target.value = '';
              }}
            />

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileSelected(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#0C2B1E] bg-[#F3F8F5]'
                    : 'border-[#C8A45D]/60 bg-[#FAF6EE]/60 hover:border-[#0C2B1E]'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E5EFE9] text-[#0C2B1E] flex items-center justify-center mx-auto mb-3">
                  <ImagePlus className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-[#0C2B1E]">
                  Drop an ingredient photo here, or click to browse
                </p>
                <p className="text-xs text-[#5B6960] mt-1">
                  Supports JPG, PNG, and WebP photos
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0C2B1E] text-white text-xs font-semibold">
                  <Upload className="w-3.5 h-3.5 text-[#E4D0A3]" aria-hidden="true" />
                  <span>Choose Photo</span>
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F4EDE0] border border-[#C8A45D]/40">
                  <img
                    src={previewUrl}
                    alt="Uploaded kitchen ingredients preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleAnalyze}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C8A45D] hover:bg-[#B58E43] disabled:opacity-60 text-[#081E15] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Analyzing Photo...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>Analyze Ingredients with AI</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-3 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE] hover:bg-[#F4EDE0] text-xs font-semibold text-[#0C2B1E] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Replace
                  </button>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#EFE8D8]">
              <p className="text-xs font-medium text-[#5B6960] mb-2.5">
                Or test live Gemini Vision with a sample kitchen photograph:
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {SAMPLE_SCAN_PHOTOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => handleSamplePhoto(sample.path)}
                    className="group text-left rounded-xl border border-[#C8A45D]/35 hover:border-[#0C2B1E] bg-[#FAF6EE]/60 p-2 transition-colors cursor-pointer"
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#E5EFE9] mb-1.5">
                      <img
                        src={sample.path}
                        alt={sample.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <span className="block text-xs font-semibold text-[#0C2B1E] truncate">
                      {sample.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-sm text-red-800">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{errorMsg}</p>
            </div>
          )}

          {unclearMessage && (
            <div className="bg-[#FBF7EC] border border-[#C8A45D] rounded-2xl p-5 flex items-start gap-3">
              <Camera className="w-5 h-5 text-[#A8823B] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0C2B1E]">
                  Please upload a clearer ingredient photo
                </p>
                <p className="text-xs text-[#5B6960] leading-relaxed">{unclearMessage}</p>
              </div>
            </div>
          )}

          {isAnalyzing && (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-8 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#0C2B1E] animate-spin mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#0C2B1E]">
                Identifying food ingredients with Gemini Vision...
              </p>
              <p className="text-xs text-[#5B6960]">
                Detecting produce, meats, dairy, and pantry items. Quantities remain blank for chef confirmation.
              </p>
            </div>
          )}

          {!isAnalyzing && drafts.length === 0 && !unclearMessage && (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/40 p-8 text-center space-y-2">
              <p className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                Detected ingredients will appear here
              </p>
              <p className="text-xs text-[#5B6960] max-w-md mx-auto leading-relaxed">
                Upload a photo and click &ldquo;Analyze Ingredients with AI&rdquo;. Review names,
                edit categories, remove false detections, and enter exact kitchen quantities.
              </p>
            </div>
          )}

          {!isAnalyzing && drafts.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#C8A45D]/40 overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E7DEC9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="font-luxury text-xl font-semibold text-[#0C2B1E]">
                    Review Detected Ingredients ({drafts.length})
                  </h3>
                  {scanSummary && (
                    <p className="text-xs text-[#5B6960] mt-0.5">{scanSummary}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={addEmptyDraft}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C2B1E] hover:text-[#A8823B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Missed Item</span>
                </button>
              </div>

              <div className="px-6 py-3 bg-[#FBF7EC] border-b border-[#E7DEC9] text-xs text-[#8C6A2A]">
                Quantities are never guessed from photographs. Please enter exact weights or counts for each confirmed item.
              </div>

              <div className="divide-y divide-[#EFE8D8]">
                {drafts.map((item) => (
                  <div key={item.id} className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.confirmed}
                          onChange={(e) =>
                            updateDraft(item.id, { confirmed: e.target.checked })
                          }
                          className="w-4 h-4 rounded border-[#C8A45D] text-[#0C2B1E] focus:ring-[#0C2B1E]"
                        />
                        <span className="text-xs font-semibold text-[#0C2B1E]">
                          Include in inventory
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeDraft(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#7C8880] hover:text-red-700 transition-colors cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4E5E54] mb-1">
                          Ingredient Name
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateDraft(item.id, { name: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4E5E54] mb-1">
                          Category
                        </label>
                        <select
                          value={item.category}
                          onChange={(e) =>
                            updateDraft(item.id, {
                              category: e.target.value as IngredientCategory,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                        >
                          {INGREDIENT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {item.visualObservation && (
                      <p className="text-xs text-[#5B6960]">
                        Visual note: {item.visualObservation}
                      </p>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#A8823B] mb-1">
                          Quantity (Required)
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.quantity}
                          onChange={(e) => updateDraft(item.id, { quantity: e.target.value })}
                          placeholder="Enter qty"
                          className="w-full px-3 py-2 rounded-xl border border-[#C8A45D] bg-white text-sm text-[#14221B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4E5E54] mb-1">
                          Unit
                        </label>
                        <select
                          value={item.unit}
                          onChange={(e) =>
                            updateDraft(item.id, { unit: e.target.value as IngredientUnit })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B]"
                        >
                          {INGREDIENT_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4E5E54] mb-1">
                          Min Stock Par
                        </label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.minStockLevel}
                          onChange={(e) =>
                            updateDraft(item.id, { minStockLevel: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-sm text-[#14221B] tabular-nums"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#4E5E54] mb-1">
                          Expiry Date
                        </label>
                        <input
                          type="date"
                          value={item.expiryDate}
                          onChange={(e) => updateDraft(item.id, { expiryDate: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-[#DDD3BE] bg-[#FAF6EE]/60 text-xs text-[#14221B] tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-4 bg-[#FAF6EE] border-t border-[#E7DEC9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-xs text-[#5B6960]">
                  {drafts.filter((d) => d.confirmed).length} of {drafts.length} selected to save
                </span>
                <button
                  type="button"
                  onClick={handleConfirmAll}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C2B1E] hover:bg-[#113928] text-white text-xs font-semibold border border-[#C8A45D]/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-4 h-4 text-[#E4D0A3]" aria-hidden="true" />
                  <span>Confirm &amp; Add to Inventory</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
