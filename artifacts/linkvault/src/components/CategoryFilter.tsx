interface Props {
  categories: string[];
  selected: string;
  onSelect: (cat: string) => void;
}

export default function CategoryFilter({ categories, selected, onSelect }: Props) {
  const all = ["All", ...categories];

  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
      data-tour="category-filter"
      data-testid="category-filter"
    >
      {all.map(cat => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          data-testid={`chip-category-${cat}`}
          className={`flex-shrink-0 text-sm px-3.5 py-1.5 rounded-full border font-medium transition-all ${
            selected === cat
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground hover:bg-muted/50"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
