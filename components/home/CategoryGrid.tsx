import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Dumbbell,
  Layers,
  Palette,
  Scissors,
  Shirt,
  ShoppingBag,
  Tag,
  Wind,
} from 'lucide-react';
import { MAIN_CATEGORIES, type TextileCategory } from '@/lib/constants';

const ICON_MAP: Record<TextileCategory['iconName'], React.ComponentType<{ className?: string }>> = {
  Shirt,
  Tag,
  Scissors,
  ShoppingBag,
  Wind,
  Dumbbell,
  Layers,
  Palette,
};

export function CategoryGrid() {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      {MAIN_CATEGORIES.map((category) => {
        const Icon = ICON_MAP[category.iconName];
        return (
          <Link
            key={category.slug}
            href={`/kesfet?category=${encodeURIComponent(category.name)}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-primary hover:shadow-card-hover"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-primary border border-brand-soft-border transition-colors group-hover:bg-brand-primary group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-brand-primary" />
              </div>

              <h3 className="mt-4 font-display text-base font-bold text-brand-navy group-hover:text-brand-primary transition-colors">
                {category.name}
              </h3>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {category.description}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1">
              {category.subTags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-50 border border-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
