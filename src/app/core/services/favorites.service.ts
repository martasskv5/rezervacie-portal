import { Injectable, signal } from '@angular/core';

export interface FavoriteItem {
  id: string;
  title?: string;
  imageUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly STORAGE_KEY = 'rezervacie-favorites';

  readonly favorites = signal<FavoriteItem[]>([]);

  constructor() {
    this.loadFromStorage();
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.favorites()));
    } catch {
      // ignore storage failures
    }
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as FavoriteItem[];
      if (Array.isArray(parsed)) {
        this.favorites.set(parsed);
      }
    } catch {
      // ignore corrupt storage
    }
  }

  isFavorite(id: string): boolean {
    return this.favorites().some(f => f.id === id);
  }

  toggle(item: FavoriteItem): void {
    const exists = this.isFavorite(item.id);
    if (exists) {
      this.favorites.update(list => list.filter(f => f.id !== item.id));
    } else {
      this.favorites.update(list => [item, ...list].slice(0, 100));
    }
    this.saveToStorage();
  }

  add(item: FavoriteItem): void {
    if (!this.isFavorite(item.id)) {
      this.favorites.update(list => [item, ...list].slice(0, 100));
      this.saveToStorage();
    }
  }

  remove(id: string): void {
    if (this.isFavorite(id)) {
      this.favorites.update(list => list.filter(f => f.id !== id));
      this.saveToStorage();
    }
  }
}
