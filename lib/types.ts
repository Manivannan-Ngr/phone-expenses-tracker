export type CategoryId = string

export interface Category {
  id: CategoryId
  name: string
  /** lucide icon name key, mapped in category-icon.tsx */
  icon: string
  /** one of the chart color tokens: chart-1..chart-5 */
  color: string
  /** monthly budget in the app's base currency, 0 = no budget */
  budget: number
}

export interface Expense {
  id: string
  /** amount in the expense's own currency */
  amount: number
  currency: string
  /** amount converted to base currency, cached at entry time */
  baseAmount: number
  categoryId: CategoryId
  note: string
  /** ISO date string (yyyy-mm-dd) */
  date: string
  createdAt: number
}

export type RecurringInterval = "weekly" | "monthly" | "yearly"

export interface Recurring {
  id: string
  amount: number
  currency: string
  categoryId: CategoryId
  note: string
  interval: RecurringInterval
  /** day of month (1-28) or day of week (0-6) depending on interval */
  anchorDay: number
  /** ISO date string for the next time this should be posted */
  nextDate: string
  active: boolean
  createdAt: number
}

export interface AppData {
  baseCurrency: string
  categories: Category[]
  expenses: Expense[]
  recurring: Recurring[]
}
