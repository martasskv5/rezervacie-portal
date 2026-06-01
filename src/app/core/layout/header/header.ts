import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NbButtonModule, NbIconModule } from '@nebular/theme';
import { Router } from '@angular/router';

import { LanguageCode, LanguageOption, LanguageService } from '@shared/i18n/language.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';
import { Api } from '@core/api/api.service';
import { FavoritesService } from '@core/services/favorites.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, NbButtonModule, NbIconModule, TranslatePipe],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class HeaderComponent implements OnInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly languageService = inject(LanguageService);
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  readonly menuItems = [
    {
      key: 'event',
      labelKey: 'header.event',
      optionKeys: ['menu.event.2025', 'menu.event.2026', 'menu.event.2027']
    },
    {
      key: 'slovakia',
      labelKey: 'header.slovakia',
      optionKeys: ['menu.region.tatry', 'menu.region.liptov', 'menu.region.orava', 'menu.region.lowTatras', 'menu.region.slovakParadise']
    },
    {
      key: 'czechia',
      labelKey: 'header.czechia',
      optionKeys: ['menu.czech.sumava', 'menu.czech.krkonose', 'menu.czech.prague', 'menu.czech.moravia', 'menu.czech.bohemianParadise']
    },
    {
      key: 'objectType',
      labelKey: 'header.objectType',
      optionKeys: ['menu.object.cottages', 'menu.object.logCabins', 'menu.object.guesthouses', 'menu.object.apartments', 'menu.object.private', 'menu.object.hotels', 'menu.object.hostels', 'menu.object.unusual']
    },
    {
      key: 'stayType',
      labelKey: 'header.stayType',
      optionKeys: ['menu.stay.christmas', 'menu.stay.newYear', 'menu.stay.summer', 'menu.stay.winter', 'menu.stay.spring', 'menu.stay.wellness', 'menu.stay.weekend', 'menu.stay.lastMinute']
    }
  ];

  isFavoritesOpen = false;
  constructor() {
    // noop
  }

  ngOnInit(): void {
    this.api.getMenuRegions().subscribe({
      next: (regions) => {
        const slovakia = this.menuItems.find(m => m.key === 'slovakia');
        if (slovakia && Array.isArray(regions) && regions.length > 0) {
          slovakia.optionKeys = regions.slice(0, 12);
        }
      },
      error: () => {
        // ignore - keep default
      }
    });
  }

  readonly favoritesService = inject(FavoritesService);

  toggleFavoritesMenu(): void {
    this.closeMenus();
    this.isFavoritesOpen = !this.isFavoritesOpen;
  }

  openFavorite(id: string): void {
    this.closeMenus();
    this.router.navigate(['/ubytovanie', id]);
    this.isFavoritesOpen = false;
  }

  removeFavorite(id: string): void {
    this.favoritesService.remove(id);
  }

  onMenuOptionSelect(menuKey: string, option: string) {
    // Close menus first
    this.closeMenus();

    // For region selections open search with destination
    if (menuKey === 'slovakia' || menuKey === 'czechia') {
      this.router.navigate(['/search'], { queryParams: { destination: option } });
      return;
    }

    // Other menu items could be enhanced later
  }

  openMenuKey: string | null = null;
  isLanguageMenuOpen = false;

  toggleMenu(key: string): void {
    this.isLanguageMenuOpen = false;
    this.openMenuKey = this.openMenuKey === key ? null : key;
  }

  openMenu(key: string): void {
    this.isLanguageMenuOpen = false;
    this.openMenuKey = key;
  }

  closeMenus(): void {
    this.openMenuKey = null;
    this.isLanguageMenuOpen = false;
  }

  toggleLanguageMenu(): void {
    this.openMenuKey = null;
    this.isLanguageMenuOpen = !this.isLanguageMenuOpen;
  }

  selectLanguage(language: LanguageCode): void {
    this.languageService.setLanguage(language);
    this.isLanguageMenuOpen = false;
  }

  isCurrentLanguage(language: LanguageCode): boolean {
    return this.languageService.currentLanguage() === language;
  }

  getCurrentLanguage(): LanguageOption {
    return this.languageService.languages.find(language => language.code === this.languageService.currentLanguage()) ?? this.languageService.languages[0];
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeMenus();
    }
  }
}
