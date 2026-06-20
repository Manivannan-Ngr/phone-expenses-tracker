import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns"
import type { Category, Expense } from "./types"

export function inMonth(expenses: Expense[], ref: Date): Expense[] {
  return expenses.filter((e) => isSameMonth(parseISO(e.date), ref))
}

export function sumBase(expenses: Expense[]): number {
  return expenses.reduce((acc, e) => acc + e.baseAmount, 0)
}

export interface CategoryBreakdown {
  category: Category
  total: number
  pct: number
}

export function breakdownByCategory(
  expenses: Expense[],
  categories: Category[],
): CategoryBreakdown[] {
  const total = sumBase(expenses)
  const map = new Map<string, number>()
  for (const e of expenses) {
    map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + e.baseAmount)
  }
  return categories
    .map((category) => {
      const t = map.get(category.id) ?? 0
      return {
        category,
        total: t,
        pct: total > 0 ? (t / total) * 100 : 0,
      }
    })
    .filter((b) => b.total > 0)
    .sort((a, b) => b.total - a.total)
}

export interface DailyPoint {
  date: string
  label: string
  total: number
}

export function dailyTrend(expenses: Expense[], ref: Date): DailyPoint[] {
  const start = startOfMonth(ref)
  const end = endOfMonth(ref)
  const days = eachDayOfInterval({ start, end })
  const map = new Map<string, number>()
  for (const e of inMonth(expenses, ref)) {
    map.set(e.date, (map.get(e.date) ?? 0) + e.baseAmount)
  }
  return days.map((d) => {
    const key = format(d, "yyyy-MM-dd")
    return {
      date: key,
      label: format(d, "d"),
      total: map.get(key) ?? 0,
    }
  })
}

export interface MonthlyPoint {
  month: string
  label: string
  total: number
}

export function monthlyTrend(
  expenses: Expense[],
  ref: Date,
  count = 6,
): MonthlyPoint[] {
  const points: MonthlyPoint[] = []
  for (let i = count - 1; i >= 0; i--) {
    const m = subMonths(ref, i)
    const total = sumBase(inMonth(expenses, m))
    points.push({
      month: format(m, "yyyy-MM"),
      label: format(m, "MMM"),
      total,
    })
  }
  return points
}

/** Group expenses by date (yyyy-mm-dd), newest first. */
export function groupByDate(
  expenses: Expense[],
): { date: string; items: Expense[]; total: number }[] {
  const map = new Map<string, Expense[]>()
  for (const e of expenses) {
    const arr = map.get(e.date) ?? []
    arr.push(e)
    map.set(e.date, arr)
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items]) => ({
      date,
      items: items.sort((a, b) => b.createdAt - a.createdAt),
      total: items.reduce((acc, e) => acc + e.baseAmount, 0),
    }))
}
