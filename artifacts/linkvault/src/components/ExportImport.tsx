import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { LinkItem, getLinks, saveLinks } from "@/lib/storage";
import { toast } from "sonner";
import { Download, Upload, Info } from "lucide-react";

interface Props {
  links: LinkItem[];
  onImport: () => void;
}

type ImportMode = "merge" | "replace" | null;

export default function ExportImport({ links, onImport }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingLinks, setPendingLinks] = useState<LinkItem[] | null>(null);
  const [showMergeDialog, setShowMergeDialog] = useState(false);

  const handleExport = () => {
    const date = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(links, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linkvault-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${links.length} links`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(parsed)) throw new Error("Invalid format");
        const valid = parsed.filter(
          (item: unknown) =>
            typeof item === "object" &&
            item !== null &&
            "id" in item &&
            "title" in item &&
            "url" in item
        ) as LinkItem[];
        setPendingLinks(valid);
        setShowMergeDialog(true);
      } catch {
        toast.error("Failed to import: file is invalid or corrupted");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleImportDecision = (mode: ImportMode) => {
    if (!pendingLinks || !mode) return;
    const existing = getLinks();

    if (mode === "replace") {
      saveLinks(pendingLinks);
      toast.success(`Replaced with ${pendingLinks.length} links`);
    } else {
      const existingUrls = new Set(existing.map(l => l.url));
      const existingIds = new Set(existing.map(l => l.id));
      const toAdd = pendingLinks.filter(l => !existingUrls.has(l.url) && !existingIds.has(l.id));
      saveLinks([...toAdd, ...existing]);
      toast.success(`Merged: added ${toAdd.length} new links`);
    }

    onImport();
    setShowMergeDialog(false);
    setPendingLinks(null);
  };

  return (
    <>
      <div className="flex items-center gap-1" data-tour="export-import" data-testid="export-import">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
              data-testid="button-export"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-[200px] text-center">
            <p>Download your links as JSON</p>
            <p className="text-muted-foreground text-xs mt-0.5">
              Back up your data anytime — links are stored only in your browser
            </p>
            <Info className="inline w-3 h-3 mr-0.5" />
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
              data-testid="button-import"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Import</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Import from a JSON backup file</TooltipContent>
        </Tooltip>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
          data-testid="input-import-file"
        />
      </div>

      <AlertDialog open={showMergeDialog} onOpenChange={setShowMergeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Import {pendingLinks?.length} links</AlertDialogTitle>
            <AlertDialogDescription>
              You currently have {links.length} link{links.length !== 1 ? "s" : ""}. How would you like to handle the imported data?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel data-testid="button-import-cancel">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleImportDecision("merge")}
              className="bg-primary"
              data-testid="button-import-merge"
            >
              Merge with existing
            </AlertDialogAction>
            <AlertDialogAction
              onClick={() => handleImportDecision("replace")}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="button-import-replace"
            >
              Replace all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
