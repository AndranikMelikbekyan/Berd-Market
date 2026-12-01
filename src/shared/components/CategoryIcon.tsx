import {
  Briefcase,
  Flower2,
  Glasses,
  Pill,
  Shirt,
  ShoppingBasket,
  Stethoscope,
  Store,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import type { CategoryLayoutKey } from '@/types/domain';

interface CategoryIconProps {
  layoutKey: CategoryLayoutKey;
  className?: string;
}

export function CategoryIcon({ layoutKey, className = 'h-5 w-5' }: CategoryIconProps) {
  switch (layoutKey) {
    case 'restaurants':
      return <UtensilsCrossed className={className} />;
    case 'groceries':
      return <ShoppingBasket className={className} />;
    case 'flower_shops':
      return <Flower2 className={className} />;
    case 'optics':
      return <Glasses className={className} />;
    case 'pharmacies':
      return <Pill className={className} />;
    case 'auto_service':
      return <Wrench className={className} />;
    case 'clothing':
      return <Shirt className={className} />;
    case 'medical_centers':
      return <Stethoscope className={className} />;
    case 'other_services':
      return <Briefcase className={className} />;
    default:
      return <Store className={className} />;
  }
}
