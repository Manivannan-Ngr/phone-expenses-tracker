import {
  Car,
  Clapperboard,
  Coffee,
  Dumbbell,
  Ellipsis,
  Fuel,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Plane,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Utensils,
  type LucideIcon,
} from "lucide-react"

const MAP: Record<string, LucideIcon> = {
  utensils: Utensils,
  "shopping-cart": ShoppingCart,
  car: Car,
  "shopping-bag": ShoppingBag,
  receipt: Receipt,
  clapperboard: Clapperboard,
  "heart-pulse": HeartPulse,
  plane: Plane,
  home: Home,
  gift: Gift,
  "graduation-cap": GraduationCap,
  dumbbell: Dumbbell,
  coffee: Coffee,
  fuel: Fuel,
  smartphone: Smartphone,
  ellipsis: Ellipsis,
}

export function CategoryIcon({
  icon,
  className,
}: {
  icon: string
  className?: string
}) {
  const Icon = MAP[icon] ?? Ellipsis
  return <Icon className={className} aria-hidden="true" />
}
