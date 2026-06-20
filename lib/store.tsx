"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { addMonths, addWeeks, addYears, formatISO, parseISO } from "date-fns"
import { DEFAULT_CATEGORIES } from "./categories"
import { convert } from "./currency"
import type {
  AppData,
  Category,
  Expense,
  Recurring,
  RecurringInterval,
} from "./types"

const STORAGE_KEY = "expenses.v1"

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function todayISO() {
  return formatISO(new Date(), { representation: "date" })
}

function advance(dateISO: string, interval: RecurringInterval): string {
  const d = parseISO(dateISO)
  const next =
    interval === "weekly"
      ? addWeeks(d, 1)
      : interval === "yearly"
        ? addYears(d, 1)
        : addMonths(d, 1)
  return formatISO(next, { representation: "date" })
}

function seedData(): AppData {
  const base = "USD"
  const now = new Date()
  const iso = (daysAgo: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - daysAgo)
    return formatISO(d, { representation: "date" })
  }
  const make = (
    amount: number,
    categoryId: string,
    note: string,
    daysAgo: number,
    currency = "USD",
  ): Expense => ({
    id: uid(),
    amount,
    currency,
    baseAmount: convert(amount, currency, base),
    categoryId,
    note,
    date: iso(daysAgo),
    createdAt: Date.now() - daysAgo * 86400000,
  })
  return {
    baseCurrency: base,
    categories: DEFAULT_CATEGORIES,
    expenses: [
      make(14.5, "food", "Lunch with team", 0),
      make(62.3, "groceries", "Weekly shop", 1),
      make(3.75, "transport", "Bus fare", 1),
      make(48, "shopping", "New headphones case", 3),
      make(120, "bills", "Electricity bill", 4),
      make(22, "entertainment", "Movie night", 5),
      make(9.99, "entertainment", "Music subscription", 6),
      make(31.2, "food", "Dinner takeout", 7),
      make(85, "groceries", "Costco run", 9),
      make(40, "health", "Pharmacy", 11),
    ],
    recurring: [
      {
        id: uid(),
        amount: 9.99,
        currency: "USD",
        categoryId: "entertainment",
        note: "Music subscription",
        interval: "monthly",
        anchorDay: 6,
        nextDate: advance(todayISO(), "monthly"),
        active: true,
        createdAt: Date.now(),
      },
      {
        id: uid(),
        amount: 45,
        currency: "USD",
        categoryId: "bills",
        note: "Internet",
        interval: "monthly",
        anchorDay: 1,
        nextDate: advance(todayISO(), "monthly"),
        active: true,
        createdAt: Date.now(),
      },
    ],
  }
}

/** Post any recurring entries whose nextDate is due, returning new expenses. */
function processRecurring(data: AppData): AppData {
  const today = todayISO()
  let changed = false
  const newExpenses: Expense[] = []
  const recurring = data.recurring.map((r) => {
    if (!r.active) return r
    let next = r.nextDate
    let guard = 0
    while (next <= today && guard < 60) {
      newExpenses.push({
        id: uid(),
        amount: r.amount,
        currency: r.currency,
        baseAmount: convert(r.amount, r.currency, data.baseCurrency),
        categoryId: r.categoryId,
        note: r.note,
        date: next,
        createdAt: Date.now(),
      })
      next = advance(next, r.interval)
      guard++
      changed = true
    }
    return next === r.nextDate ? r : { ...r, nextDate: next }
  })
  if (!changed) return data
  return { ...data, recurring, expenses: [...newExpenses, ...data.expenses] }
}

interface StoreContextValue {
  data: AppData
  ready: boolean
  addExpense: (e: Omit<Expense, "id" | "baseAmount" | "createdAt">) => void
  updateExpense: (id: string, patch: Partial<Expense>) => void
  deleteExpense: (id: string) => void
  addCategory: (c: Omit<Category, "id">) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  deleteCategory: (id: string) => void
  addRecurring: (r: Omit<Recurring, "id" | "createdAt" | "nextDate">) => void
  updateRecurring: (id: string, patch: Partial<Recurring>) => void
  deleteRecurring: (id: string) => void
  setBaseCurrency: (code: string) => void
  resetAll: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => seedData())
  const [ready, setReady] = useState(false)
  const firstSave = useRef(true)

  // Load + process recurring on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const loaded: AppData = raw ? JSON.parse(raw) : seedData()
      setData(processRecurring(loaded))
    } catch {
      setData(seedData())
    } finally {
      setReady(true)
    }
  }, [])

  // Persist on change
  useEffect(() => {
    if (!ready) return
    if (firstSave.current) {
      firstSave.current = false
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore quota errors
    }
  }, [data, ready])

  const addExpense = useCallback<StoreContextValue["addExpense"]>((e) => {
    setData((d) => ({
      ...d,
      expenses: [
        {
          ...e,
          id: uid(),
          baseAmount: convert(e.amount, e.currency, d.baseCurrency),
          createdAt: Date.now(),
        },
        ...d.expenses,
      ],
    }))
  }, [])

  const updateExpense = useCallback<StoreContextValue["updateExpense"]>(
    (id, patch) => {
      setData((d) => ({
        ...d,
        expenses: d.expenses.map((x) => {
          if (x.id !== id) return x
          const merged = { ...x, ...patch }
          merged.baseAmount = convert(
            merged.amount,
            merged.currency,
            d.baseCurrency,
          )
          return merged
        }),
      }))
    },
    [],
  )

  const deleteExpense = useCallback<StoreContextValue["deleteExpense"]>((id) => {
    setData((d) => ({ ...d, expenses: d.expenses.filter((x) => x.id !== id) }))
  }, [])

  const addCategory = useCallback<StoreContextValue["addCategory"]>((c) => {
    setData((d) => ({
      ...d,
      categories: [...d.categories, { ...c, id: uid() }],
    }))
  }, [])

  const updateCategory = useCallback<StoreContextValue["updateCategory"]>(
    (id, patch) => {
      setData((d) => ({
        ...d,
        categories: d.categories.map((c) =>
          c.id === id ? { ...c, ...patch } : c,
        ),
      }))
    },
    [],
  )

  const deleteCategory = useCallback<StoreContextValue["deleteCategory"]>(
    (id) => {
      setData((d) => ({
        ...d,
        categories: d.categories.filter((c) => c.id !== id),
        expenses: d.expenses.map((x) =>
          x.categoryId === id ? { ...x, categoryId: "other" } : x,
        ),
      }))
    },
    [],
  )

  const addRecurring = useCallback<StoreContextValue["addRecurring"]>((r) => {
    setData((d) => {
      const nextDate = advance(todayISO(), r.interval)
      return {
        ...d,
        recurring: [
          { ...r, id: uid(), nextDate, createdAt: Date.now() },
          ...d.recurring,
        ],
      }
    })
  }, [])

  const updateRecurring = useCallback<StoreContextValue["updateRecurring"]>(
    (id, patch) => {
      setData((d) => ({
        ...d,
        recurring: d.recurring.map((r) =>
          r.id === id ? { ...r, ...patch } : r,
        ),
      }))
    },
    [],
  )

  const deleteRecurring = useCallback<StoreContextValue["deleteRecurring"]>(
    (id) => {
      setData((d) => ({
        ...d,
        recurring: d.recurring.filter((r) => r.id !== id),
      }))
    },
    [],
  )

  const setBaseCurrency = useCallback<StoreContextValue["setBaseCurrency"]>(
    (code) => {
      setData((d) => ({
        ...d,
        baseCurrency: code,
        expenses: d.expenses.map((x) => ({
          ...x,
          baseAmount: convert(x.amount, x.currency, code),
        })),
      }))
    },
    [],
  )

  const resetAll = useCallback<StoreContextValue["resetAll"]>(() => {
    const seeded = seedData()
    setData(seeded)
  }, [])

  const value = useMemo<StoreContextValue>(
    () => ({
      data,
      ready,
      addExpense,
      updateExpense,
      deleteExpense,
      addCategory,
      updateCategory,
      deleteCategory,
      addRecurring,
      updateRecurring,
      deleteRecurring,
      setBaseCurrency,
      resetAll,
    }),
    [
      data,
      ready,
      addExpense,
      updateExpense,
      deleteExpense,
      addCategory,
      updateCategory,
      deleteCategory,
      addRecurring,
      updateRecurring,
      deleteRecurring,
      setBaseCurrency,
      resetAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}

export function categoryMap(categories: Category[]) {
  return new Map(categories.map((c) => [c.id, c]))
}
