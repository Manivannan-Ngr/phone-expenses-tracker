import type { Category } from "./types"

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "food", name: "Food & Dining", icon: "utensils", color: "chart-1", budget: 500 },
  { id: "groceries", name: "Groceries", icon: "shopping-cart", color: "chart-2", budget: 400 },
  { id: "transport", name: "Transport", icon: "car", color: "chart-3", budget: 150 },
  { id: "shopping", name: "Shopping", icon: "shopping-bag", color: "chart-4", budget: 200 },
  { id: "bills", name: "Bills & Utilities", icon: "receipt", color: "chart-5", budget: 300 },
  { id: "entertainment", name: "Entertainment", icon: "clapperboard", color: "chart-1", budget: 120 },
  { id: "health", name: "Health", icon: "heart-pulse", color: "chart-2", budget: 100 },
  { id: "travel", name: "Travel", icon: "plane", color: "chart-3", budget: 0 },
  { id: "other", name: "Other", icon: "ellipsis", color: "chart-5", budget: 0 },
]

export const CATEGORY_ICONS = [
  "utensils",
  "shopping-cart",
  "car",
  "shopping-bag",
  "receipt",
  "clapperboard",
  "heart-pulse",
  "plane",
  "home",
  "gift",
  "graduation-cap",
  "dumbbell",
  "coffee",
  "fuel",
  "smartphone",
  "ellipsis",
] as const

export const CATEGORY_COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const
