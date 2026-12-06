"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SelectDropdown } from "@/components/ui/SelectDropdown";
import {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  OccasionOption,
  ToppingCategory,
} from "@/types/customization";
import {
  SlidersHorizontal,
  Cake,
  Sparkles,
  Layers,
  Plus,
  Save,
  Check,
  Eye,
  EyeOff,
  Calendar,
  Loader2,
} from "lucide-react";

interface CustomizationCmsClientProps {
  initialStyles: BrownieStyle[];
  initialFlavours: CustomizationFlavour[];
  initialToppings: CustomizationTopping[];
  initialOccasions: OccasionOption[];
}

export default function CustomizationCmsClient({
  initialStyles,
  initialFlavours,
  initialToppings,
  initialOccasions,
}: CustomizationCmsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"toppings" | "flavours" | "styles" | "occasions">("toppings");

  const [toppings, setToppings] = useState<CustomizationTopping[]>(initialToppings);
  const [flavours, setFlavours] = useState<CustomizationFlavour[]>(initialFlavours);
  const styles = initialStyles;

  const [savingId, setSavingId] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>("");

  // New Topping / Flavour Form State
  const [newItemType, setNewItemType] = useState<"topping" | "flavour">("topping");
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newCategory, setNewCategory] = useState<ToppingCategory>("crunch");
  const [newPriceAdjustment, setNewPriceAdjustment] = useState<number>(0);
  const [isCreating, setIsCreating] = useState(false);
  const [toppingCategoryFilter, setToppingCategoryFilter] = useState<"all" | ToppingCategory>("all");

  // Toggle active state for topping
  const handleToggleToppingActive = async (topping: CustomizationTopping) => {
    const updated = !topping.active;
    setSavingId(topping.id);
    setToppings((prev) => prev.map((t) => (t.id === topping.id ? { ...t, active: updated } : t)));

    try {
      await fetch("/api/admin/customization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "topping",
          id: topping.id,
          updates: { active: updated },
        }),
      });
      setFeedback(`"${topping.name}" is now ${updated ? "active" : "hidden"}.`);
      setTimeout(() => setFeedback(""), 3000);
    } catch {
      router.refresh();
    } finally {
      setSavingId(null);
    }
  };

  // Toggle active state for flavour
  const handleToggleFlavourActive = async (flavour: CustomizationFlavour) => {
    const updated = !flavour.active;
    setSavingId(flavour.id);
    setFlavours((prev) => prev.map((f) => (f.id === flavour.id ? { ...f, active: updated } : f)));

    try {
      await fetch("/api/admin/customization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "flavour",
          id: flavour.id,
          updates: { active: updated },
        }),
      });
      setFeedback(`"${flavour.name}" is now ${updated ? "active" : "hidden"}.`);
      setTimeout(() => setFeedback(""), 3000);
    } catch {
      router.refresh();
    } finally {
      setSavingId(null);
    }
  };

  // Handle creating new item
  const handleCreateNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsCreating(true);
    try {
      const payload = {
        type: newItemType,
        data: {
          name: newName.trim(),
          description: newDescription.trim(),
          image: newImage.trim() || (newItemType === "topping"
            ? "https://images.unsplash.com/photo-1589218436045-ee320057f443?auto=format&fit=crop&w=500&q=80"
            : "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80"),
          category: newCategory,
          priceAdjustment: newPriceAdjustment,
          active: true,
        },
      };

      const res = await fetch("/api/admin/customization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const json = await res.json();
        if (newItemType === "topping") {
          setToppings((prev) => [...prev, json.item]);
        } else {
          setFlavours((prev) => [...prev, json.item]);
        }
        setShowNewModal(false);
        setNewName("");
        setNewDescription("");
        setNewImage("");
        setNewPriceAdjustment(0);
        setFeedback(`Created "${json.item.name}" successfully!`);
        setTimeout(() => setFeedback(""), 3000);
      }
    } catch {
      alert("Error saving item.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-100 border border-cocoa-900/10 text-[11px] font-bold uppercase tracking-wider text-cocoa-800 mb-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cocoa-700" />
            <span>Atelier Management</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-cocoa-950">
            Custom Brownie Builder CMS
          </h2>
          <p className="text-xs sm:text-sm text-cocoa-800/80 leading-relaxed">
            Manage visual food photography, topping categories, flavour pairing recommendations, and cake cuts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewItemType(activeTab === "flavours" ? "flavour" : "topping");
            setShowNewModal(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-cocoa-900 hover:bg-cocoa-800 text-cream-50 text-xs font-semibold shadow-soft transition-all shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add {activeTab === "flavours" ? "Flavour" : "Topping"}</span>
        </button>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className="p-3 bg-sage-50 border border-sage-200 text-sage-900 rounded-2xl text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-sage-700" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Management Tabs */}
      <div className="flex items-center gap-2 border-b border-cocoa-900/10 pb-2 overflow-x-auto">
        {[
          { id: "toppings", label: `Gourmet Toppings (${toppings.length})`, icon: Sparkles },
          { id: "flavours", label: `Signature Flavours (${flavours.length})`, icon: Cake },
          { id: "styles", label: `Brownie Styles (${styles.length})`, icon: Layers },
          { id: "occasions", label: `Occasion Themes (${initialOccasions.length})`, icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-cream-100 text-cocoa-950 border border-cocoa-900/15 shadow-xs"
                  : "text-cocoa-800 hover:bg-cream-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: TOPPINGS */}
      {activeTab === "toppings" && (
        <div className="space-y-4">
          {/* Subcategory Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: "all", label: "All Items" },
              { id: "nuts", label: "Gourmet Nuts" },
              { id: "crunch", label: "Crunch & Biscuits" },
              { id: "drizzle", label: "Artisanal Drizzles" },
              { id: "spread", label: "Gourmet Spreads" },
              { id: "decoration", label: "Festive Decor" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setToppingCategoryFilter(cat.id as typeof toppingCategoryFilter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  toppingCategoryFilter === cat.id
                    ? "bg-cocoa-900 text-cream-50 shadow-soft"
                    : "bg-cream-100/70 text-cocoa-800 hover:bg-cream-100"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {toppings
              .filter((top) => toppingCategoryFilter === "all" || top.category === toppingCategoryFilter)
              .map((top) => (
                <div
                  key={top.id}
                  className="bg-cream-50 rounded-2xl border border-cocoa-900/10 overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div className="relative aspect-16/9 w-full bg-parchment-medium/50 overflow-hidden">
                    <Image
                      src={top.image}
                      alt={top.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 300px"
                      className="object-cover"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs ${
                          top.active ? "bg-sage-100 text-sage-800 border border-sage-200" : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {top.active ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-cream-50/90 text-cocoa-900 backdrop-blur-xs">
                        {top.category}
                      </span>
                      {Boolean(top.priceAdjustment && top.priceAdjustment > 0) && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cocoa-900 text-cream-50 shadow-xs">
                          +₹{top.priceAdjustment}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-sm font-semibold text-cocoa-950">
                        {top.name}
                      </h4>
                      <p className="text-[11px] text-cocoa-700/80 line-clamp-2 mt-0.5">
                        {top.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-cocoa-900/5 flex items-center justify-between text-xs">
                      <span className="text-[10px] text-cocoa-700/60 font-mono">
                        Order: {top.sortOrder}
                      </span>

                      <button
                        type="button"
                        disabled={savingId === top.id}
                        onClick={() => handleToggleToppingActive(top)}
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-xl transition-colors ${
                          top.active
                            ? "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                            : "bg-sage-50 text-sage-800 hover:bg-sage-100 border border-sage-200"
                        }`}
                      >
                        {top.active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{top.active ? "Hide from Customizer" : "Make Visible"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 2: FLAVOURS */}
      {activeTab === "flavours" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {flavours.map((flavour) => (
              <div
                key={flavour.id}
                className="bg-cream-50 rounded-2xl border border-cocoa-900/10 overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div className="relative aspect-16/9 w-full bg-parchment-medium/50 overflow-hidden">
                  {flavour.image ? (
                    <Image
                      src={flavour.image}
                      alt={flavour.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 300px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-cocoa-700/50">
                      Bespoke Flavour
                    </div>
                  )}

                  <div className="absolute top-2.5 right-2.5">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs ${
                        flavour.active ? "bg-sage-100 text-sage-800 border border-sage-200" : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {flavour.active ? "Active" : "Hidden"}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif text-sm font-semibold text-cocoa-950">
                      {flavour.name}
                    </h4>
                    <p className="text-[11px] text-cocoa-700/80 line-clamp-2 mt-0.5">
                      {flavour.description}
                    </p>
                  </div>

                  {flavour.tastingNotes && flavour.tastingNotes.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {flavour.tastingNotes.map((note) => (
                        <span key={note} className="text-[9px] px-1.5 py-0.5 rounded-md bg-parchment-medium text-cocoa-800 font-medium">
                          {note}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-cocoa-900/5 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-cocoa-700/60 font-mono">
                      Order: {flavour.sortOrder}
                    </span>

                    <button
                      type="button"
                      disabled={savingId === flavour.id}
                      onClick={() => handleToggleFlavourActive(flavour)}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-xl transition-colors ${
                        flavour.active
                          ? "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                          : "bg-sage-50 text-sage-800 hover:bg-sage-100 border border-sage-200"
                      }`}
                    >
                      {flavour.active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{flavour.active ? "Hide" : "Activate"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STYLES */}
      {activeTab === "styles" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {styles.map((style) => (
              <div
                key={style.id}
                className="bg-cream-50 rounded-2xl border border-cocoa-900/10 overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div className="relative aspect-16/9 w-full bg-parchment-medium/50 overflow-hidden">
                  <Image
                    src={style.image}
                    alt={style.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 300px"
                    className="object-cover"
                  />
                  <div className="absolute bottom-2.5 left-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-cream-50/90 text-cocoa-900 backdrop-blur-xs">
                      {style.tagline}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <h4 className="font-serif text-sm font-semibold text-cocoa-950">
                    {style.name}
                  </h4>
                  <p className="text-[11px] text-cocoa-700/80 line-clamp-2">
                    {style.description}
                  </p>
                  <div className="pt-2 border-t border-cocoa-900/5 text-[10px] text-cocoa-700/80">
                    Supports: {style.supportsLetters ? "Monograms • " : ""}{style.supportsNumbers ? "Numbers • " : ""}{style.supportsEggless ? "Eggless" : "Couverture"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: OCCASIONS */}
      {activeTab === "occasions" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {initialOccasions.map((occ) => (
            <div
              key={occ.id}
              className="p-4 rounded-2xl bg-cream-50 border border-cocoa-900/10 space-y-1 text-xs"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: occ.themeColor || "#4a2810" }}
                />
                <h4 className="font-serif font-semibold text-cocoa-950">
                  {occ.name}
                </h4>
              </div>
              <p className="text-[11px] text-cocoa-700/80 line-clamp-1">
                {occ.tagline || "Custom celebration theme"}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Create New Flavour or Topping */}
      {showNewModal && (
        <div className="fixed inset-0 bg-cocoa-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-cream-50 rounded-3xl border border-cocoa-900/15 p-6 max-w-md w-full shadow-elevated space-y-4">
            <div className="flex items-center justify-between border-b border-cocoa-900/10 pb-3">
              <h3 className="font-serif text-lg font-semibold text-cocoa-950">
                Add New {newItemType === "flavour" ? "Flavour" : "Topping"}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="text-cocoa-700 hover:text-cocoa-950 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewItem} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-cocoa-900 uppercase text-[10px] tracking-wider block">
                  Name <span className="text-rose-700">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={newItemType === "flavour" ? "e.g. Raspberry Dark Truffle" : "e.g. Salted Pretzels"}
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-cocoa-900 uppercase text-[10px] tracking-wider block">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Appetizing description for customers..."
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              {newItemType === "topping" && (
                <>
                  <div className="space-y-1">
                    <label className="font-semibold text-cocoa-900 uppercase text-[10px] tracking-wider block">
                      Topping Category
                    </label>
                    <SelectDropdown
                      value={newCategory}
                      onChange={(val) => setNewCategory(val as ToppingCategory)}
                      variant="field"
                      ariaLabel="Topping Category"
                      options={[
                        { value: "nuts", label: "Gourmet Nuts" },
                        { value: "crunch", label: "Crunch & Biscuits" },
                        { value: "drizzle", label: "Artisanal Drizzle" },
                        { value: "spread", label: "Gourmet Spread" },
                        { value: "decoration", label: "Festive Decor" },
                      ]}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-cocoa-900 uppercase text-[10px] tracking-wider block">
                      Price Adjustment (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newPriceAdjustment}
                      onChange={(e) => setNewPriceAdjustment(Number(e.target.value) || 0)}
                      placeholder="0 (leave 0 if included in base)"
                      className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-cocoa-900 uppercase text-[10px] tracking-wider block">
                  Food Image URL (Unsplash or Media Library)
                </label>
                <input
                  type="url"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-parchment-light border border-cocoa-900/15 rounded-xl px-3 py-2 text-cocoa-950 focus:outline-none focus:ring-2 focus:ring-cocoa-700"
                />
              </div>

              <div className="pt-3 border-t border-cocoa-900/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-xl text-cocoa-800 hover:bg-parchment-medium font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 rounded-xl bg-cocoa-900 text-cream-50 font-semibold hover:bg-cocoa-800 transition-colors flex items-center gap-1.5 shadow-soft disabled:opacity-50"
                >
                  {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Publish to Atelier</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
