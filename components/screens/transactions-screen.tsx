"use client"

import { useMemo, useState } from "react"
import { format, isToday, isYesterday, parseISO } from "date-fns"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { TransactionRow } from "@/components/transaction-row"
import { ExpenseDialog } from "@/components/expense-dialog"
import { groupByDate } from "@/lib/selectors"
import { formatMoney } from "@/lib/currency"
import { categoryMap, useStore } from "@/lib/store"
import type { Expense } from "@/lib/types"
import { cn } from "@/lib/utils"

function dateLabel(iso: string) {
  const d = parseISO(iso)
  if (isToday(d)) return "Today"
  if (isYesterday(d)) return "Yesterday"
  return format(d, "EEEE, MMM d")
}

export function TransactionsScreen() {
  const { data } = useStore()
  const [query, setQuery] = useState("")
  const [activeCat, setActiveCat] = useState<string>("all")
  const [editing, setEditing] = useState<Expense | null>(null)

  const cats = useMemo(() => categoryMap(data.categories), [data.categories])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.expenses.filter((e) => {
      if (activeCat !== "all" && e.categoryId !== activeCat) return false
      if (!q) return true
      const cat = cats.get(e.categoryId)
      return (
        e.note.toLowerCase().includes(q) ||
        (cat?.name.toLowerCase().includes(q) ?? false)
      )
    })
  }, [data.expenses, query, activeCat, cats])

  const groups = useMemo(() => groupByDate(filtered), [filtered])

  return (
    <div className="flex flex-col gap-4 px-4 pb-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search transactions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 rounded-full pl-9"
        />
      </div>

      {/* Category filter chips */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Chip active={activeCat === "all"} onClick={() => setActiveCat("all")}>
          All
        </Chip>
        {data.categories.map((c) => (
          <Chip
            key={c.id}
            active={activeCat === c.id}
            onClick={() => setActiveCat(c.id)}
          >
            {c.name}
          </Chip>
        ))}
      </div>

      {groups.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
          No matching transactions.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((g) => (
            <section key={g.date}>
              <div className="mb-1 flex items-center justify-between px-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  {dateLabel(g.date)}
                </h3>
                <span className="text-sm font-medium tabular-nums text-muted-foreground">
                  {formatMoney(g.total, data.baseCurrency)}
                </span>
              </div>
              <div className="rounded-2xl border border-border bg-card p-1">
                {g.items.map((e) => (
                  <TransactionRow
                    key={e.id}
                    expense={e}
                    category={cats.get(e.categoryId)}
                    baseCurrency={data.baseCurrency}
                    onClick={() => setEditing(e)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <ExpenseDialog
        open={Boolean(editing)}
        onOpenChange={(o) => !o && setEditing(null)}
        expense={editing}
      />
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:bg-muted",
      )}
    >
      {children}
    </button>
  )
}
