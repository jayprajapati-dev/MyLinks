import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkItem, Folder, getFolderPath } from "@/lib/storage";
import { toast } from "sonner";
import { ChevronRight, Folder as FolderIcon, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (link: Omit<LinkItem, "id" | "createdAt" | "updatedAt">) => void;
  initialData: LinkItem | null;
  folders: Folder[];
  allLinks: LinkItem[];
}

function validateUrl(rawUrl: string): { url: string; error: string | null } {
  let url = rawUrl.trim();
  if (!url) return { url, error: "URL is required" };
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;
    if (!hostname) return { url, error: "Missing domain name" };
    const parts = hostname.split(".");
    if (parts.length < 2 || parts.some(p => p === "")) return { url, error: "Missing domain or TLD (e.g. example.com)" };
    const tld = parts[parts.length - 1];
    if (tld.length < 2) return { url, error: "Invalid TLD in URL" };
    return { url, error: null };
  } catch {
    return { url, error: "Invalid URL format" };
  }
}

function buildTree(folders: Folder[], parentId: string | null, depth: number): Array<{ folder: Folder; depth: number }> {
  return folders
    .filter(f => f.parentId === parentId)
    .flatMap(f => [{ folder: f, depth }, ...buildTree(folders, f.id, depth + 1)]);
}

export default function AddEditModal({ isOpen, onClose, onSave, initialData, folders, allLinks }: Props) {
  const [title, setTitle] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [titleError, setTitleError] = useState("");
  const [urlError, setUrlError] = useState("");
  const [duplicateWarning, setDuplicateWarning] = useState("");
  const [showFolderPicker, setShowFolderPicker] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || "");
      setUrlInput(initialData?.url || "");
      setFolderId(initialData?.folderId ?? null);
      setTitleError("");
      setUrlError("");
      setDuplicateWarning("");
      setShowFolderPicker(false);
    }
  }, [isOpen, initialData]);

  const handleUrlChange = (val: string) => { setUrlInput(val); setUrlError(""); setDuplicateWarning(""); };

  const handleUrlBlur = () => {
    if (!urlInput.trim()) return;
    const { url, error } = validateUrl(urlInput);
    if (error) { setUrlError(error); }
    else {
      setUrlInput(url);
      if (allLinks.some(l => l.url === url && l.id !== initialData?.id)) setDuplicateWarning("You've already saved a link with this URL");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;
    if (!title.trim()) { setTitleError("Title is required"); hasError = true; }
    const { url, error } = validateUrl(urlInput);
    if (error) { setUrlError(error); hasError = true; }
    if (hasError) return;
    if (allLinks.some(l => l.url === url && l.id !== initialData?.id)) setDuplicateWarning("You've already saved a link with this URL");
    onSave({ title: title.trim(), url, folderId });
    toast.success(initialData ? "Link updated!" : "Link saved!");
  };

  const selectedFolder = folderId ? getFolderPath(folderId, folders) : [];
  const flatFolders = buildTree(folders, null, 0);

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md" data-testid="add-edit-modal">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Link" : "Add Link"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" data-testid="input-title" placeholder="e.g. My Favorite Article" value={title}
              onChange={e => { setTitle(e.target.value); setTitleError(""); }}
              className={titleError ? "border-destructive" : ""} />
            {titleError && <p className="text-xs text-destructive">{titleError}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="url">URL</Label>
            <Input id="url" data-testid="input-url" placeholder="https://example.com" value={urlInput}
              onChange={e => handleUrlChange(e.target.value)} onBlur={handleUrlBlur}
              className={urlError ? "border-destructive" : ""} />
            {urlError && <p className="text-xs text-destructive">{urlError}</p>}
            {!urlError && duplicateWarning && <p className="text-xs text-amber-600">{duplicateWarning}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Folder <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <div
              role="button"
              tabIndex={0}
              onClick={() => setShowFolderPicker(o => !o)}
              onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setShowFolderPicker(o => !o); } }}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-border bg-background text-sm hover:border-primary/40 transition-colors cursor-pointer select-none"
              data-testid="button-folder-picker"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FolderIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                {selectedFolder.length > 0 ? (
                  <span className="flex items-center gap-1 min-w-0 truncate">
                    {selectedFolder.map((f, i) => (
                      <span key={f.id} className="flex items-center gap-1">
                        {i > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
                        <span>{f.name}</span>
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="text-muted-foreground">No folder selected</span>
                )}
              </div>
              {folderId && (
                <button type="button" onClick={e => { e.stopPropagation(); setFolderId(null); }}
                  className="flex-shrink-0 text-muted-foreground hover:text-foreground">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {showFolderPicker && (
              <div className="border rounded-lg overflow-hidden shadow-sm bg-card">
                <ScrollArea className="max-h-48">
                  <div className="p-1">
                    <button
                      type="button"
                      onClick={() => { setFolderId(null); setShowFolderPicker(false); }}
                      className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${!folderId ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    >
                      No folder (Uncategorized)
                    </button>
                    {flatFolders.map(({ folder, depth }) => (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => { setFolderId(folder.id); setShowFolderPicker(false); }}
                        style={{ paddingLeft: `${depth * 12 + 12}px` }}
                        className={`w-full text-left text-sm py-2 pr-3 rounded-md transition-colors flex items-center gap-2 ${folderId === folder.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                        data-testid={`folder-option-${folder.id}`}
                      >
                        <FolderIcon className="w-3.5 h-3.5 flex-shrink-0 opacity-60" />
                        <span className="truncate">{folder.name}</span>
                      </button>
                    ))}
                    {folders.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-3">No folders yet. Create one in the sidebar.</p>
                    )}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" data-testid="button-cancel">Cancel</Button>
            <Button type="submit" className="flex-1" data-testid="button-save">{initialData ? "Update" : "Save Link"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
