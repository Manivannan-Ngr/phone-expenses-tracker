"use client"

import { useEffect, useState } from "react"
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
import { CURRENCIES } from "@/lib/currency"
import { useStore } from "@/lib/store"
import type { Recurring, RecurringInterval } from "@/lib/types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  recurring?: Recurring | null
}

export function RecurringDialog({ open, onOpenChange, recurring }: Props) {
  const { data, addRecurring, updateRecurring, deleteRecurring } = useStore()
  const editing = Boolean(recurring)

  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState(data.baseCurrency)
  const [categoryId, setCategoryId] = useState(data.categories[0]?.id ?? "other")
  const [note, setNote] = useState("")
  const [interval, setInterval] = useState<RecurringInterval>("monthly")

  useEffect(() => {
    if (open) {
      setAmount(recurring ? String(recurring.amount) : "")
      setCurrency(recurring?.currency ?? data.baseCurrency)
      setCategoryId(recurring?.categoryId ?? data.categories[0]?.id ?? "other")
      setNote(recurring?.note ?? "")
      setInterval(recurring?.interval ?? "monthly")
    }
  }, [open, recurring, data.baseCurrency, data.categories])

  function save() {
    const value = Number.parseFloat(amount)
    if (!Number.isFinite(value) || value <= 0 || !note.trim()) return
    if (editing && recurring) {
      updateRecurring(recurring.id, {
        amount: value,
        currency,
        categoryId,
        note: note.trim(),
        interval,
      })
    } else {
      addRecurring({
        amount: value,
        currency,
        categoryId,
        note: note.trim(),
        interval,
        anchorDay: new Date().getDate(),
        active: true,
      })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-5 rounded-3xl">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Edit recurring" : "New recurring expense"}
          </DialogTitle>
          <DialogDescription>
            Bills and subscriptions are added automatically when due.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <Label htmlFor="r-note" className="mb-1.5">
              Name
            </Label>
            <Input
              id="r-note"
              value={note}
              autoFocus
              placeholder="e.g. Netflix"
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="r-amount" className="mb-1.5">
                Amount
              </Label>
              <Input
                id="r-amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="w-28">
              <Label className="mb-1.5">Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {data.categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5">Repeats</Label>
              <Select
                value={interval}
                onValueChange={(v) => setInterval(v as RecurringInterval)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 sm:justify-between">
          {editing && recurring ? (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => {
                deleteRecurring(recurring.id)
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
            {editing ? "Save" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
