"use client"

import { useEffect, useState } from "react"
import { formatISO } from "date-fns"
import { Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CategoryIcon } from "@/components/category-icon"
import { CURRENCIES } from "@/lib/currency"
import { useStore } from "@/lib/store"
import type { Expense } from "@/lib/types"
import { cn } from "@/lib/utils"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** when provided the dialog edits this expense */
  expense?: Expense | null
}

export function ExpenseDialog({ open, onOpenChange, expense }: Props) {
  const { data, addExpense, updateExpense, deleteExpense } = useStore()
  const editing = Boolean(expense)

  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState(data.baseCurrency)
  const [categoryId, setCategoryId] = useState(data.categories[0]?.id ?? "other")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(formatISO(new Date(), { representation: "date" }))

  useEffect(() => {
    if (open) {
      setAmount(expense ? String(expense.amount) : "")
      setCurrency(expense?.currency ?? data.baseCurrency)
      setCategoryId(expense?.categoryId ?? data.categories[0]?.id ?? "other")
      setNote(expense?.note ?? "")
      setDate(
        expense?.date ?? formatISO(new Date(), { representation: "date" }),
      )
    }
  }, [open, expense, data.baseCurrency, data.categories])

  function save() {
    const value = Number.parseFloat(amount)
    if (!Number.isFinite(value) || value <= 0) return
    if (editing && expense) {
      updateExpense(expense.id, { amount: value, currency, categoryId, note, date })
    } else {
      addExpense({ amount: value, currency, categoryId, note, date })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-5 rounded-3xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit expense" : "Add expense"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update the details of this transaction."
              : "Log a new transaction. Amounts in other currencies are converted automatically."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="amount" className="mb-1.5">
                Amount
              </Label>
              <Input
                id="amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                autoFocus
                onChange={(e) => setAmount(e.target.value)}
                className="h-14 text-2xl font-semibold tabular-nums"
              />
            </div>
            <div className="w-28">
              <Label className="mb-1.5">Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-14">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="mb-1.5">Category</Label>
            <div className="grid grid-cols-4 gap-2">
              {data.categories.map((c) => {
                const active = c.id === categoryId
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-2xl border p-2 text-center transition-colors",
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card hover:bg-muted",
                    )}
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full"
                      style={{ backgroundColor: `var(--color-${c.color})` }}
                    >
                      <CategoryIcon icon={c.icon} className="h-4 w-4 text-white" />
                    </span>
                    <span className="line-clamp-1 text-[11px] leading-tight text-muted-foreground">
                      {c.name}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="date" className="mb-1.5">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="note" className="mb-1.5">
                Note
              </Label>
              <Input
                id="note"
                placeholder="Optional"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 sm:justify-between">
          {editing && expense ? (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => {
                deleteExpense(expense.id)
                onOpenChange(false)
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          ) : (
            <span />
          )}
          <Button type="button" onClick={save} className="flex-1 sm:flex-none">
            {editing ? "Save changes" : "Add expense"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
