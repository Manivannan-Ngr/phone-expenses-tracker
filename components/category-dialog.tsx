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
import { CategoryIcon } from "@/components/category-icon"
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/categories"
import { useStore } from "@/lib/store"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: Category | null
}

export function CategoryDialog({ open, onOpenChange, category }: Props) {
  const { addCategory, updateCategory, deleteCategory, data } = useStore()
  const editing = Boolean(category)

  const [name, setName] = useState("")
  const [icon, setIcon] = useState<string>(CATEGORY_ICONS[0])
  const [color, setColor] = useState<string>(CATEGORY_COLORS[0])
  const [budget, setBudget] = useState("")

  useEffect(() => {
    if (open) {
      setName(category?.name ?? "")
      setIcon(category?.icon ?? CATEGORY_ICONS[0])
      setColor(category?.color ?? CATEGORY_COLORS[0])
      setBudget(category?.budget ? String(category.budget) : "")
    }
  }, [open, category])

  function save() {
    if (!name.trim()) return
    const b = Number.parseFloat(budget) || 0
    if (editing && category) {
      updateCategory(category.id, { name: name.trim(), icon, color, budget: b })
    } else {
      addCategory({ name: name.trim(), icon, color, budget: b })
    }
    onOpenChange(false)
  }

  const canDelete = editing && category && data.categories.length > 1

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-5 rounded-3xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit category" : "New category"}</DialogTitle>
          <DialogDescription>
            Choose an icon, color, and an optional monthly budget.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <Label htmlFor="cat-name" className="mb-1.5">
              Name
            </Label>
            <Input
              id="cat-name"
              value={name}
              autoFocus
              placeholder="e.g. Coffee"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="cat-budget" className="mb-1.5">
              Monthly budget ({data.baseCurrency})
            </Label>
            <Input
              id="cat-budget"
              inputMode="decimal"
              placeholder="0 = no limit"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>

          <div>
            <Label className="mb-1.5">Color</Label>
            <div className="flex gap-2">
              {CATEGORY_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-9 w-9 rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                    color === c ? "ring-foreground" : "ring-transparent",
                  )}
                  style={{ backgroundColor: `var(--color-${c})` }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-1.5">Icon</Label>
            <div className="grid grid-cols-8 gap-2">
              {CATEGORY_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                    icon === ic
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted",
                  )}
                  aria-label={`Icon ${ic}`}
                >
                  <CategoryIcon icon={ic} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 sm:justify-between">
          {canDelete ? (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => {
                deleteCategory(category!.id)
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
