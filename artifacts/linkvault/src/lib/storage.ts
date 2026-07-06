export interface LinkItem {
  id: string;
  title: string;
  url: string;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "linkvault_data";

export function getLinks(): LinkItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Failed to parse links from localStorage", err);
    return [];
  }
}

export function saveLinks(links: LinkItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

export function addLink(link: Omit<LinkItem, "id" | "createdAt" | "updatedAt">): LinkItem {
  const links = getLinks();
  const newLink: LinkItem = {
    ...link,
    id: crypto.randomUUID?.() || Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveLinks([newLink, ...links]);
  return newLink;
}

export function updateLink(id: string, updates: Partial<Omit<LinkItem, "id" | "createdAt">>): LinkItem | null {
  const links = getLinks();
  const index = links.findIndex(l => l.id === id);
  if (index === -1) return null;

  const updatedLink = {
    ...links[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  links[index] = updatedLink;
  saveLinks(links);
  return updatedLink;
}

export function deleteLink(id: string): void {
  const links = getLinks();
  saveLinks(links.filter(l => l.id !== id));
}
