import { BookmarkX, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onAdd: () => void;
  isSearch: boolean;
  query?: string;
}

export default function EmptyState({ onAdd, isSearch, query }: Props) {
  if (isSearch) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4" data-testid="empty-state-search">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
          <BookmarkX className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <p className="font-semibold text-foreground">No links found{query ? ` for "${query}"` : ""}</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different search term or clear the filter</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-5" data-testid="empty-state">
      <div className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center shadow-sm">
        <Link2 className="w-10 h-10 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xl font-bold text-foreground">Your vault is empty</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-xs">
          Save links you want to find again — articles, tools, references, anything.
        </p>
      </div>
      <Button onClick={onAdd} size="lg" className="shadow-sm" data-testid="button-add-first">
        Add your first link
      </Button>
    </div>
  );
}
