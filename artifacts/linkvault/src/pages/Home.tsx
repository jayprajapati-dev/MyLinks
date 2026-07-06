import React, { useState, useEffect } from "react";
import { LinkItem, getLinks, addLink, updateLink, deleteLink, saveLinks } from "@/lib/storage";
import AddEditModal from "@/components/AddEditModal";
import LinkCard from "@/components/LinkCard";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";
import ExportImport from "@/components/ExportImport";
import EmptyState from "@/components/EmptyState";
import WelcomeTour from "@/components/WelcomeTour";
import Fuse from "fuse.js";
import { Plus, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [tourReset, setTourReset] = useState(0);

  useEffect(() => {
    setLinks(getLinks());
  }, []);

  const handleSave = (link: Omit<LinkItem, "id" | "createdAt" | "updatedAt">) => {
    if (editingLink) {
      updateLink(editingLink.id, link);
    } else {
      addLink(link);
    }
    setLinks(getLinks());
    setIsModalOpen(false);
    setEditingLink(null);
  };

  const handleDelete = (id: string) => {
    deleteLink(id);
    setLinks(getLinks());
  };

  const handleImport = () => {
    setLinks(getLinks());
  };

  const openEdit = (link: LinkItem) => {
    setEditingLink(link);
    setIsModalOpen(true);
  };

  const categories = Array.from(new Set(links.map(l => l.category || "Uncategorized"))).sort();

  // Search & Filter
  let filteredLinks = links;
  if (selectedCategory !== "All") {
    filteredLinks = filteredLinks.filter(l => (l.category || "Uncategorized") === selectedCategory);
  }

  if (searchQuery.trim()) {
    const fuse = new Fuse(filteredLinks, {
      keys: ["title", "category"],
      threshold: 0.3,
    });
    filteredLinks = fuse.search(searchQuery).map(res => res.item);
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <WelcomeTour key={tourReset} />
      
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold shadow-sm">
              LV
            </div>
            <h1 className="text-xl font-bold tracking-tight">LinkVault</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <ExportImport onImport={handleImport} links={links} />
            <Button variant="ghost" size="icon" onClick={() => setTourReset(prev => prev + 1)} className="text-muted-foreground" title="Replay Tour">
              <HelpCircle className="w-5 h-5" />
            </Button>
            <Button 
              data-tour="add-link-btn"
              onClick={() => { setEditingLink(null); setIsModalOpen(true); }}
              className="hidden md:flex gap-2 shadow-sm hover:shadow-md transition-all"
            >
              <Plus className="w-4 h-4" /> Add Link
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sticky top-[72px] z-20 bg-background/95 backdrop-blur py-2">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
            <CategoryFilter 
              categories={categories} 
              selected={selectedCategory} 
              onSelect={setSelectedCategory} 
            />
          </div>

          {links.length === 0 ? (
            <EmptyState onAdd={() => { setEditingLink(null); setIsModalOpen(true); }} isSearch={false} />
          ) : filteredLinks.length === 0 ? (
            <EmptyState onAdd={() => {}} isSearch={true} query={searchQuery} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-max">
              {filteredLinks.map((link, i) => (
                <LinkCard 
                  key={link.id} 
                  link={link} 
                  onEdit={() => openEdit(link)} 
                  onDelete={() => handleDelete(link.id)} 
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Mobile FAB */}
      <Button 
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg"
        onClick={() => { setEditingLink(null); setIsModalOpen(true); }}
      >
        <Plus className="w-6 h-6" />
      </Button>

      <AddEditModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        initialData={editingLink} 
        existingCategories={categories.filter(c => c !== "Uncategorized")}
        allLinks={links}
      />
    </div>
  );
}
