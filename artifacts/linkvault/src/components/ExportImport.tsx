import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { LinkItem, Folder, getLinks, saveLinks, getFolders, saveFolders } from "@/lib/storage";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";

interface Props {
  links: LinkItem[];
  folders: Folder[];
  onImport: () => void;
}

interface BackupFile {
  version: number;
  exportedAt: string;
  links: LinkItem[];
  folders: Folder[];
}

type ImportMode = "merge" | "replace";

export default function ExportImport({ links, folders, onImport }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [showDialog, setShowDialog] = useState(false);

  const handleExport = () => {
    const date = new Date().toISOString().slice(0, 10);
    const backup: BackupFile = { version: 2, exportedAt: new Date().toISOString(), links, folders };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `mylinks-backup-${date}.json`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${links.length} links`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        let backup: BackupFile;
        if (Array.isArray(parsed)) {
          backup = { version: 1, exportedAt: "", links: parsed as LinkItem[], folders: [] };
        } else if (parsed.links && Array.isArray(parsed.links)) {
          backup = parsed as BackupFile;
        } else throw new Error("Invalid");
        setPending(backup);
        setShowDialog(true);
      } catch {
        toast.error("Failed to import: file is invalid or corrupted");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDecision = (mode: ImportMode) => {
    if (!pending) return;
    if (mode === "replace") {
      saveLinks(pending.links);
      saveFolders(pending.folders || []);
      toast.success(`Replaced with ${pending.links.length} links`);
    } else {
      const existingUrls = new Set(getLinks().map(l => l.url));
      const existingFolderIds = new Set(getFolders().map(f => f.id));
      const newLinks = pending.links.filter(l => !existingUrls.has(l.url));
      const newFolders = (pending.folders || []).filter(f => !existingFolderIds.has(f.id));
      saveLinks([...newLinks, ...getLinks()]);
      saveFolders([...getFolders(), ...newFolders]);
      toast.success(`Merged: added ${newLinks.length} links, ${newFolders.length} folders`);
    }
    onImport();
    setShowDialog(false);
    setPending(null);
  };

  return (
    <>
      <div className="flex items-center gap-1" data-tour="export-import" data-testid="export-import">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5 text-muted-foreground hover:text-foreground" data-testid="button-export">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Download backup as JSON — links are stored only in your browser</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-1.5 text-muted-foreground hover:text-foreground" data-testid="button-import">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Import</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Import from a JSON backup file</TooltipContent>
        </Tooltip>

        <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleFileChange} data-testid="input-import-file" />
      </div>

      <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Import {pending?.links.length} links</AlertDialogTitle>
            <AlertDialogDescription>
              You currently have {links.length} link{links.length !== 1 ? "s" : ""}. How would you like to handle the import?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDecision("merge")} className="bg-primary">Merge with existing</AlertDialogAction>
            <AlertDialogAction onClick={() => handleDecision("replace")} className="bg-destructive hover:bg-destructive/90">Replace all</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
