import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCallback, useState } from "react";

interface Props {
  value: string;
  onChange: (val: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <div className="relative" data-tour="search-bar" data-testid="search-bar">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      <Input
        type="search"
        placeholder="Search links by title or category..."
        value={value}
        onChange={e => onChange(e.target.value)}
        className="pl-9 pr-9 bg-card border-border shadow-sm"
        data-testid="input-search"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-clear-search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
