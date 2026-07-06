import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LinkItem, Folder, getFolderPath } from "@/lib/storage";
import { formatDistanceToNow, format } from "date-fns";
import { ExternalLink, MoreVertical, Pencil, Trash2, Info } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const palette = ["rose","amber","lime","teal","sky","violet","pink","orange","emerald","indigo"];
function hashColor(str: string) {
  if (!str) return "bg-muted text-muted-foreground border-border";
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) & 0xffffffff;
  const col = palette[Math.abs(hash) % palette.length];
  return `bg-${col}-100 text-${col}-700 border-${col}-200`;
}

interface Props {
  link: LinkItem;
  folders: Folder[];
  onEdit: () => void;
  onDelete: () => void;
  onDetails: () => void;
  index: number;
}

export default function LinkCard({ link, folders, onEdit, onDelete, onDetails, index }: Props) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const folderPath = getFolderPath(link.folderId, folders);
  const folderName = folderPath.length > 0 ? folderPath[folderPath.length - 1].name : null;

  let hostname = "";
  try { hostname = new URL(link.url).hostname.replace("www.", ""); } catch { hostname = link.url; }

  const handleConfirmDelete = () => {
    setIsDeleting(true);
    setTimeout(() => onDelete(), 250);
  };

  return (
    <AnimatePresence>
      {!isDeleting && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2, delay: index * 0.03, ease: "easeOut" }}
          data-testid={`card-link-${link.id}`}
          className="group relative bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
        >
          <div className="flex items-start justify-between gap-2">
            <button
              className="min-w-0 flex-1 text-left"
              onClick={onDetails}
              data-testid={`card-detail-${link.id}`}
            >
              <h3 className="font-semibold text-foreground leading-snug truncate" title={link.title}>{link.title}</h3>
              <p className="text-xs text-muted-foreground mt-1 truncate flex items-center gap-1">
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{hostname}</span>
              </p>
            </button>

            <div className="flex-shrink-0 flex items-center gap-0.5">
              <button
                onClick={() => window.open(link.url, "_blank", "noopener,noreferrer")}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100"
                title="Open link"
                data-testid={`card-open-${link.id}`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    data-testid={`button-more-${link.id}`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                  <DropdownMenuItem onClick={onDetails}><Info className="w-3.5 h-3.5 mr-2" /> Details</DropdownMenuItem>
                  <DropdownMenuItem onClick={onEdit}><Pencil className="w-3.5 h-3.5 mr-2" /> Edit</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteOpen(true)}>
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 gap-2">
            {folderName ? (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${hashColor(link.folderId ?? "")}`}>
                {folderName}
              </span>
            ) : <span />}
            <Tooltip>
              <TooltipTrigger asChild>
                <time className="text-xs text-muted-foreground ml-auto cursor-default" dateTime={link.createdAt}>
                  {formatDistanceToNow(new Date(link.createdAt), { addSuffix: true })}
                </time>
              </TooltipTrigger>
              <TooltipContent side="bottom">{format(new Date(link.createdAt), "PPP 'at' p")}</TooltipContent>
            </Tooltip>
          </div>

          <Popover open={deleteOpen} onOpenChange={setDeleteOpen}>
            <PopoverTrigger asChild><span className="sr-only" /></PopoverTrigger>
            <PopoverContent className="w-56 p-3" onClick={e => e.stopPropagation()}>
              <p className="text-sm font-medium mb-3">Delete this link?</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                <Button size="sm" variant="destructive" className="flex-1" onClick={handleConfirmDelete} data-testid={`button-delete-confirm-${link.id}`}>Delete</Button>
              </div>
            </PopoverContent>
          </Popover>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
