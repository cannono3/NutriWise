"use client";

import { useState, useRef } from "react";

const DIETARY_OPTIONS = [
  { id: "high-protein", label: "High Protein" },
  { id: "low-carb", label: "Low Carb" },
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "gluten-free", label: "Gluten Free" },
  { id: "dairy-free", label: "Dairy Free" },
];

interface RecipeResult {
  recipe: string;
  macros: { calories: string; protein: string; carbs: string; fat: string; fiber: string };
  tips: string[];
  shoppingList: string[];
}

export default function NutriWise() {
  const [meal, setMeal] = useState("");
  const [preferences, setPreferences] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecipeResult | null>(null);
  const [error, setError] = useState("");
  const [streamedText, setStreamedText] = useState("");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function detectLocation() {
    if (!navigator.geolocation) {
      setLocation("Location not supported");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { "Accept-Language": "en" } }
          );
          const data = await res.json();
          const city =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.county ||
            "";
          const state = data.address?.state || "";
          const country = data.address?.country || "";
          const label = [city, state, country].filter(Boolean).join(", ");
          setLocation(label || "Unknown location");
        } catch {
          setLocation("Could not determine location");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocation("Location access denied");
        setLocating(false);
      }
    );
  }

  async function checkSpelling(value: string) {
    if (!value.trim() || value.trim().length < 3) {
      setSuggestion(null);
      return;
    }
    try {
      const res = await fetch("/api/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meal: value }),
      });
      const data = await res.json();
      setSuggestion(data.correction);
    } catch {
      // silently ignore spell check errors
    }
  }

  function handleMealChange(value: string) {
    setMeal(value);
    setSuggestion(null);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => checkSpelling(value), 600);
  }

  function acceptSuggestion() {
    if (suggestion) {
      setMeal(suggestion);
      setSuggestion(null);
    }
  }

  function togglePreference(id: string) {
    setPreferences((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!meal.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);
    setStreamedText("");

    try {
      const response = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meal, preferences, location }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to generate recipe");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split("\n")) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") break;
              try {
                const parsed = JSON.parse(data);
                if (parsed.type === "text") {
                  fullText += parsed.text;
                  setStreamedText(fullText);
                } else if (parsed.type === "result") {
                  setResult(parsed.data);
                  setStreamedText("");
                } else if (parsed.type === "error") {
                  throw new Error(parsed.message || "Generation failed");
                }
              } catch (parseErr) {
                if (parseErr instanceof Error && parseErr.message !== "Generation failed") {
                  // skip truly malformed SSE lines
                } else {
                  throw parseErr;
                }
              }
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl mb-4 shadow-lg">
          <span className="text-3xl">🥗</span>
        </div>
        <h1 className="text-4xl font-bold text-gray-900">NutriWise</h1>
        <p className="mt-2 text-gray-500 text-lg">
          AI-powered nutritious recipes tailored to your preferences
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-md p-6 mb-8"
      >
        {/* Location */}
        <div className="mb-5 flex items-center gap-3">
          <button
            type="button"
            onClick={detectLocation}
            disabled={locating}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 rounded-full text-gray-600 hover:border-emerald-400 hover:text-emerald-600 transition disabled:opacity-50"
          >
            <span>{locating ? "⏳" : "📍"}</span>
            {locating ? "Detecting…" : "Detect my location"}
          </button>
          {location && (
            <span className="text-sm text-emerald-700 font-medium flex items-center gap-1">
              ✓ {location}
              <button
                type="button"
                onClick={() => setLocation(null)}
                className="ml-1 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </span>
          )}
        </div>

        <div className="mb-5">
          <label
            htmlFor="meal"
            className="block text-sm font-semibold text-gray-700 mb-1"
          >
            Meal Name
          </label>
          <input
            id="meal"
            type="text"
            value={meal}
            onChange={(e) => handleMealChange(e.target.value)}
            placeholder="e.g. Chicken Stir Fry, Pasta, Buddha Bowl…"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition"
          />
          {suggestion && (
            <div className="mt-2 flex items-center gap-2 text-sm">
              <span className="text-gray-500">Did you mean</span>
              <button
                type="button"
                onClick={acceptSuggestion}
                className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-medium hover:bg-emerald-100 transition"
              >
                {suggestion}
              </button>
              <button
                type="button"
                onClick={() => setSuggestion(null)}
                className="text-gray-400 hover:text-gray-600 transition"
                aria-label="Dismiss"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <div className="mb-6">
          <p className="block text-sm font-semibold text-gray-700 mb-2">
            Dietary Preferences
          </p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((opt) => {
              const active = preferences.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => togglePreference(opt.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    active
                      ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:border-emerald-400 hover:text-emerald-600"
                  }`}
                >
                  {active && <span className="mr-1">✓</span>}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !meal.trim()}
          className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors shadow-sm text-base"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Generating your recipe…
            </span>
          ) : (
            "Generate Recipe"
          )}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Crafting your recipe…</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-5">
          {/* Macros */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Estimated Macros</h2>
            <div className="grid grid-cols-5 gap-3">
              {[
                { label: "Calories", value: result.macros.calories, color: "bg-amber-50 text-amber-700 border-amber-200" },
                { label: "Protein", value: result.macros.protein, color: "bg-blue-50 text-blue-700 border-blue-200" },
                { label: "Carbs", value: result.macros.carbs, color: "bg-purple-50 text-purple-700 border-purple-200" },
                { label: "Fat", value: result.macros.fat, color: "bg-orange-50 text-orange-700 border-orange-200" },
                { label: "Fiber", value: result.macros.fiber, color: "bg-green-50 text-green-700 border-green-200" },
              ].map((m) => (
                <div
                  key={m.label}
                  className={`rounded-xl border p-3 text-center ${m.color}`}
                >
                  <p className="text-xs font-medium opacity-70">{m.label}</p>
                  <p className="text-base font-bold mt-0.5">{m.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recipe */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-3">Recipe</h2>
            <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
              {result.recipe}
            </pre>
          </div>

          {/* Nutrition Tips */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-3">Nutrition Tips</h2>
            <ul className="space-y-2">
              {result.tips.map((tip, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-700">
                  <span className="flex-shrink-0 w-6 h-6 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-xs">
                    {i + 1}
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Shopping List */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-3">Shopping List</h2>
            <ul className="grid grid-cols-2 gap-1.5">
              {result.shoppingList.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="w-4 h-4 rounded border border-gray-300 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </main>
  );
}
