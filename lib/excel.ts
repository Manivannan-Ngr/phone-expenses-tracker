import * as XLSX from "xlsx"
import { DEFAULT_CATEGORIES } from "./categories"
import type { AppData, Category, Expense, Recurring, RecurringInterval } from "./types"

/**
 * Excel <-> AppData serialization.
 *
 * The workbook contains four sheets:
 *  - Expenses
 *  - Categories
 *  - Recurring
 *  - Settings  (single row: baseCurrency)
 */

function toBool(v: unknown): boolean {
  if (typeof v === "boolean") return v
  if (typeof v === "number") return v !== 0
  if (typeof v === "string") return ["true", "1", "yes", "y"].includes(v.trim().toLowerCase())
  return false
}

function toNum(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v)
  return Number.isFinite(n) ? n : fallback
}

function str(v: unknown, fallback = ""): string {
  if (v === null || v === undefined) return fallback
  return String(v)
}

/** Build an xlsx workbook (as an ArrayBuffer) from the app data. */
export function appDataToWorkbook(data: AppData): ArrayBuffer {
  const catName = new Map(data.categories.map((c) => [c.id, c.name]))

  const expenseRows = data.expenses.map((e) => ({
    id: e.id,
    date: e.date,
    amount: e.amount,
    currency: e.currency,
    baseAmount: e.baseAmount,
    category: catName.get(e.categoryId) ?? "",
    categoryId: e.categoryId,
    note: e.note,
    createdAt: e.createdAt,
  }))

  const categoryRows = data.categories.map((c) => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    color: c.color,
    budget: c.budget,
  }))

  const recurringRows = data.recurring.map((r) => ({
    id: r.id,
    amount: r.amount,
    currency: r.currency,
    categoryId: r.categoryId,
    note: r.note,
    interval: r.interval,
    anchorDay: r.anchorDay,
    nextDate: r.nextDate,
    active: r.active,
    createdAt: r.createdAt,
  }))

  const settingsRows = [{ key: "baseCurrency", value: data.baseCurrency }]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expenseRows), "Expenses")
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(categoryRows), "Categories")
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recurringRows), "Recurring")
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(settingsRows), "Settings")

  return XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer
}

/** Parse an xlsx workbook (ArrayBuffer) back into AppData. */
export function workbookToAppData(buffer: ArrayBuffer): AppData {
  const wb = XLSX.read(buffer, { type: "array" })

  const readSheet = (name: string): Record<string, unknown>[] => {
    const ws = wb.Sheets[name]
    if (!ws) return []
    return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" })
  }

  // Categories (fall back to defaults if sheet is missing/empty)
  let categories: Category[] = readSheet("Categories").map((row) => ({
    id: str(row.id),
    name: str(row.name),
    icon: str(row.icon, "ellipsis"),
    color: str(row.color, "chart-5"),
    budget: toNum(row.budget),
  }))
  if (categories.length === 0) categories = DEFAULT_CATEGORIES
  const validCategoryIds = new Set(categories.map((c) => c.id))

  // Settings
  const settingsRows = readSheet("Settings")
  let baseCurrency = "USD"
  for (const row of settingsRows) {
    if (str(row.key) === "baseCurrency" && str(row.value)) {
      baseCurrency = str(row.value)
    }
  }

  // Expenses
  const expenses: Expense[] = readSheet("Expenses").map((row) => {
    const categoryId = str(row.categoryId)
    return {
      id: str(row.id) || Math.random().toString(36).slice(2, 10),
      amount: toNum(row.amount),
      currency: str(row.currency, baseCurrency),
      baseAmount: toNum(row.baseAmount, toNum(row.amount)),
      categoryId: validCategoryIds.has(categoryId) ? categoryId : "other",
      note: str(row.note),
      date: str(row.date),
      createdAt: toNum(row.createdAt, Date.now()),
    }
  })

  // Recurring
  const recurring: Recurring[] = readSheet("Recurring").map((row) => {
    const categoryId = str(row.categoryId)
    const interval = str(row.interval, "monthly") as RecurringInterval
    return {
      id: str(row.id) || Math.random().toString(36).slice(2, 10),
      amount: toNum(row.amount),
      currency: str(row.currency, baseCurrency),
      categoryId: validCategoryIds.has(categoryId) ? categoryId : "other",
      note: str(row.note),
      interval: ["weekly", "monthly", "yearly"].includes(interval) ? interval : "monthly",
      anchorDay: toNum(row.anchorDay, 1),
      nextDate: str(row.nextDate),
      active: toBool(row.active),
      createdAt: toNum(row.createdAt, Date.now()),
    }
  })

  return { baseCurrency, categories, expenses, recurring }
}

/** Trigger a browser download of the data as an .xlsx file. */
export function downloadExcel(data: AppData, filename = "expenses.xlsx") {
  const buffer = appDataToWorkbook(data)
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** Read a File/Blob (from an <input type=file>) into AppData. */
export async function readExcelFile(file: Blob): Promise<AppData> {
  const buffer = await file.arrayBuffer()
  return workbookToAppData(buffer)
}
