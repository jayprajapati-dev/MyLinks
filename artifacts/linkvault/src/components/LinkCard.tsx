import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LinkItem } from "@/lib/storage";
import { formatDistanceToNow, format } from "date-fns";
import { ExternalLink, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const PASTEL_COLORS = [
  "bg-rose-100 text-rose-700 border-rose-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-lime-100 text-lime-700 border-lime-200",
  "bg-teal-100 text-teal-700 border-teal-200",
  "bg-sky-100 text-sky-700 border-sky-200",
  "bg-violet-100 text-violet-700 border-violet-200",
  "bg-pink-100 text-pink-700 border-pink-200",
  "bg-orange-100 text-orange-700 border-orange-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
  "bg-indigo-100 text-indigo-700 border-indigo-200",
];

function hashColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) & 0xffffffff;
  }
  return PASTEL_COLORS[Math.abs(hash) % PASTEL_COLORS.length];
}

interface Props {
  link: LinkItem;
  onEdit: () => void;
  onDelete: () => void;
  index: number;
}

export default function LinkCard({ link, onEdit, onDelete, index }: Props) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-no-card-click]")) return;
    window.open(link.url, "_blank", "noopener,noreferrer");
  };

  const handleConfirmDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      onDelete();
    }, 250);
  };

  let hostname = "";
  try {
    hostname = new URL(link.url).hostname.replace("www.", "");
  } catch {
    hostname = link.url;
  }

  const relativeDate = formatDistanceToNow(new Date(link.createdAt), { addSuffix: true });
  const exactDate = format(new Date(link.createdAt), "PPP 'at' p");

  return (
    <AnimatePresence>
      {!isDeleting && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2, delay: index * 0.04, ease: "easeOut" }}
          data-testid={`card-link-${link.id}`}
          className="group relative bg-card border border-border rounded-xl p-4 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          onClick={handleCardClick}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground leading-snug truncate" title={link.title}>
                {link.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 truncate flex items-center gap-1">
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{hostname}</span>
              </p>
            </div>

            <div data-no-card-click className="flex-shrink-0">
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
                  <DropdownMenuItem onClick={onEdit} data-testid={`button-edit-${link.id}`}>
                    <Pencil className="w-3.5 h-3.5 mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => setDeleteOpen(true)}
                    data-testid={`button-delete-${link.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 gap-2">
            {link.category ? (
              <span
                className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${hashColor(link.category)}`}
                data-testid={`badge-category-${link.id}`}
              >
                {link.category}
              </span>
            ) : (
              <span />
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <time
                  className="text-xs text-muted-foreground ml-auto cursor-default"
                  dateTime={link.createdAt}
                  data-testid={`date-${link.id}`}
                >
                  {relativeDate}
                </time>
              </TooltipTrigger>
              <TooltipContent side="bottom">{exactDate}</TooltipContent>
            </Tooltip>
          </div>

          {/* Delete confirm popover */}
          <Popover open={deleteOpen} onOpenChange={setDeleteOpen}>
            <PopoverTrigger asChild>
              <span className="sr-only" />
            </PopoverTrigger>
            <PopoverContent
              className="w-56 p-3"
              data-no-card-click
              onClick={e => e.stopPropagation()}
            >
              <p className="text-sm font-medium mb-3">Delete this link?</p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDeleteOpen(false)}
                  data-testid={`button-delete-cancel-${link.id}`}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  onClick={handleConfirmDelete}
                  data-testid={`button-delete-confirm-${link.id}`}
                >
                  Delete
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
