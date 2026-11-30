import { HomeSectionHeader } from "./HomeSectionHeader";
import { HomeCategoryCard } from "./HomeCategoryCard";

import type { HomeCategory } from "../types/home.types";

interface HomeCategoriesProps {
  categories: HomeCategory[];
  onCategorySelect: (category: HomeCategory) => void;
  onViewAll: () => void;
}

const allCategories: HomeCategory = {
  id: "all",
  name: "Ver categorías",
  icon: "grid",
  color: "slate",
};

export function HomeCategories({
  categories,
  onCategorySelect,
  onViewAll,
}: HomeCategoriesProps) {
  return (
    <section className="space-y-5">
      <HomeSectionHeader
        title="Explorá por categoría"
        description="Encontrá fácilmente los productos que necesitás."
      />

      <div
        className="
          grid grid-cols-2 gap-3

          sm:grid-cols-3
          xl:grid-cols-6

          sm:gap-4
        "
      >
        {categories.map((category) => (
          <HomeCategoryCard
            key={category.id}
            category={category}
            onClick={() => onCategorySelect(category)}
          />
        ))}

        <HomeCategoryCard category={allCategories} onClick={onViewAll} />
      </div>
    </section>
  );
}
