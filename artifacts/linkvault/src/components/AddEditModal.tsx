import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkItem } from "@/lib/storage";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (link: Omit<LinkItem, "id" | "createdAt" | "updatedAt">) => void;
  initialData: LinkItem | null;
  existingCategories: string[];
  allLinks: LinkItem[];
}

function validateUrl(rawUrl: string): { url: string; error: string | null } {
  let url = rawUrl.trim();
  if (!url) return { url, error: "URL is required" };

  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;

    if (!hostname) {
      return { url, error: "Missing domain name" };
    }

    const parts = hostname.split(".");
    if (parts.length < 2 || parts.some(p => p === "")) {
      return { url, error: "Missing domain or TLD (e.g. example.com)" };
    }

    const tld = parts[parts.length - 1];
    if (tld.length < 2) {
      return { url, error: "Invalid TLD in URL" };
    }

    return { url, error: null };
  } catch {
    return { url, error: "Invalid URL format" };
  }
}

export default function AddEditModal({ isOpen, onClose, onSave, initialData, existingCategories, allLinks }: Props) {
  const [title, setTitle] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [category, setCategory] = useState("");
  const [titleError, setTitleError] = useState("");
  const [urlError, setUrlError] = useState("");
  const [duplicateWarning, setDuplicateWarning] = useState("");

  useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || "");
      setUrlInput(initialData?.url || "");
      setCategory(initialData?.category || "");
      setTitleError("");
      setUrlError("");
      setDuplicateWarning("");
    }
  }, [isOpen, initialData]);

  const handleUrlChange = (val: string) => {
    setUrlInput(val);
    setUrlError("");
    setDuplicateWarning("");
  };

  const handleUrlBlur = () => {
    if (!urlInput.trim()) return;
    const { url, error } = validateUrl(urlInput);
    if (error) {
      setUrlError(error);
    } else {
      setUrlInput(url);
      const isDuplicate = allLinks.some(l => l.url === url && l.id !== initialData?.id);
      if (isDuplicate) {
        setDuplicateWarning("You've already saved a link with this URL");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    if (!title.trim()) {
      setTitleError("Title is required");
      hasError = true;
    }

    const { url, error } = validateUrl(urlInput);
    if (error) {
      setUrlError(error);
      hasError = true;
    }

    if (hasError) return;

    const isDuplicate = allLinks.some(l => l.url === url && l.id !== initialData?.id);
    if (isDuplicate) {
      setDuplicateWarning("You've already saved a link with this URL");
    }

    onSave({
      title: title.trim(),
      url,
      category: category.trim() || null,
    });

    toast.success(initialData ? "Link updated!" : "Link saved!");
  };

  const handleCategoryChipClick = (cat: string) => {
    setCategory(cat === category ? "" : cat);
  };

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md" data-testid="add-edit-modal">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Link" : "Add Link"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              data-testid="input-title"
              placeholder="e.g. My Favorite Article"
              value={title}
              onChange={e => { setTitle(e.target.value); setTitleError(""); }}
              className={titleError ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {titleError && <p className="text-xs text-destructive">{titleError}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              data-testid="input-url"
              placeholder="https://example.com"
              value={urlInput}
              onChange={e => handleUrlChange(e.target.value)}
              onBlur={handleUrlBlur}
              className={urlError ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {urlError && <p className="text-xs text-destructive">{urlError}</p>}
            {!urlError && duplicateWarning && (
              <p className="text-xs text-amber-600">{duplicateWarning}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <Input
              id="category"
              data-testid="input-category"
              placeholder="e.g. Work, Study, Recipes..."
              value={category}
              onChange={e => setCategory(e.target.value)}
            />
            {existingCategories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {existingCategories.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChipClick(cat)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                      category === cat
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                {category && !existingCategories.includes(category) && (
                  <button
                    type="button"
                    onClick={() => setCategory("")}
                    className="text-xs px-2.5 py-1 rounded-full border border-dashed border-muted-foreground/40 text-muted-foreground flex items-center gap-1"
                  >
                    {category} <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" data-testid="button-cancel">
              Cancel
            </Button>
            <Button type="submit" className="flex-1" data-testid="button-save">
              {initialData ? "Update" : "Save Link"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
