import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { LinkItem, Folder, getFolderPath } from "@/lib/storage";
import { format, formatDistanceToNow } from "date-fns";
import { ExternalLink, Pencil, Trash2, ChevronRight, Calendar, FolderOpen, Globe } from "lucide-react";

interface Props {
  link: LinkItem | null;
  folders: Folder[];
  open: boolean;
  onClose: () => void;
  onEdit: (link: LinkItem) => void;
  onDelete: (id: string) => void;
}

export default function LinkDetail({ link, folders, open, onClose, onEdit, onDelete }: Props) {
  if (!link) return null;

  let domain = "";
  try { domain = new URL(link.url).hostname.replace("www.", ""); } catch { domain = link.url; }

  const folderPath = getFolderPath(link.folderId, folders);

  const handleDelete = () => {
    onDelete(link.id);
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={o => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col" data-testid="link-detail-panel">
        <SheetHeader className="p-6 pb-4 border-b">
          <SheetTitle className="text-left text-lg font-bold leading-snug pr-6">{link.title}</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors group"
            data-testid="button-open-link"
          >
            <ExternalLink className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 truncate text-sm font-medium">{domain}</span>
            <ChevronRight className="w-4 h-4 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </a>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Globe className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">URL</p>
                <p className="text-sm text-foreground break-all">{link.url}</p>
              </div>
            </div>

            {folderPath.length > 0 && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <FolderOpen className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Folder</p>
                  <div className="flex items-center gap-1 flex-wrap">
                    {folderPath.map((f, i) => (
                      <span key={f.id} className="flex items-center gap-1">
                        {i > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
                        <span className="text-sm text-foreground font-medium">{f.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Added</p>
                <p className="text-sm text-foreground">{format(new Date(link.createdAt), "PPP")}</p>
                <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(link.createdAt), { addSuffix: true })}</p>
              </div>
            </div>

            {link.updatedAt !== link.createdAt && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Last updated</p>
                  <p className="text-sm text-foreground">{format(new Date(link.updatedAt), "PPP")}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t flex gap-2">
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={() => { onEdit(link); onClose(); }}
            data-testid="button-detail-edit"
          >
            <Pencil className="w-4 h-4" /> Edit
          </Button>
          <Button
            variant="destructive"
            className="flex-1 gap-2"
            onClick={handleDelete}
            data-testid="button-detail-delete"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
