"use client"

import { CategoryIcon } from "@/components/category-icon"
import { formatMoney } from "@/lib/currency"
import type { Category, Expense } from "@/lib/types"

export function TransactionRow({
  expense,
  category,
  baseCurrency,
  onClick,
}: {
  expense: Expense
  category?: Category
  baseCurrency: string
  onClick?: () => void
}) {
  const showOriginal = expense.currency !== baseCurrency
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-muted"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: `var(--color-${category?.color ?? "chart-5"})` }}
      >
        <CategoryIcon
          icon={category?.icon ?? "ellipsis"}
          className="h-5 w-5 text-white"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground">
          {expense.note || category?.name || "Expense"}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          {category?.name ?? "Other"}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-semibold tabular-nums text-foreground">
          {"-"}
          {formatMoney(expense.baseAmount, baseCurrency)}
        </span>
        {showOriginal ? (
          <span className="block text-xs text-muted-foreground tabular-nums">
            {formatMoney(expense.amount, expense.currency)}
          </span>
        ) : null}
      </span>
    </button>
  )
}
