import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NbButtonModule } from '@nebular/theme';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, NbButtonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  private closeTimeouts = new Map<HTMLElement, number>();
  private outsideClickHandler = (e: Event) => this.onDocumentClick(e);

  ngAfterViewInit(): void {
    this.initDropdowns();
    document.addEventListener('click', this.outsideClickHandler);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.outsideClickHandler);
    this.clearAllTimeouts();
  }

  private initDropdowns() {
    const configs: Record<string, string[]> = {
      'Silvester 2026': ['Silvester 2025', 'Silvester 2026', 'Silvester 2027'],
      'Slovensko': ['Vysoké Tatry', 'Liptov', 'Orava', 'Nízke Tatry', 'Slovenský raj'],
      'Česko': ['Šumava', 'Krkonoše', 'Praha', 'Morava', 'Český raj'],
      'Typ objektu': ['Chaty','Drevenice','Penzióny','Apartmány','Ubytovanie v súkromí','Hotely','Ubytovne','Netradičné ubytovanie'],
      'Typ pobytu': ['Vianoce','Silvester','Letná dovolenka','Zimná dovolenka','Jarné prázdniny','Wellness pobyt','Víkendový pobyt','Last minute']
    };

    const items = Array.from(document.querySelectorAll('.header .menu .menu-item')) as HTMLElement[];
    items.forEach(item => {
      const key = item.getAttribute('data-key') || item.textContent?.trim() || '';
      if (!configs[key]) return;

      const dropdown = item.querySelector('.dropdown') as HTMLElement | null;
      if (!dropdown) return;

      // populate
      dropdown.innerHTML = '';
      const ul = document.createElement('ul');
      ul.className = 'custom-dropdown-list';
      configs[key].forEach(label => {
        const li = document.createElement('li');
        li.className = 'custom-dropdown-item';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'custom-dropdown-link';
        button.textContent = label;
        button.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.closeDropdown(item);
        });
        li.appendChild(button);
        ul.appendChild(li);
      });
      dropdown.appendChild(ul);

      // Ensure parent positioning
      item.style.position = item.style.position || 'relative';

      const trigger = item.querySelector('.menu-trigger');
      if (!(trigger instanceof HTMLButtonElement)) return;

      // Click toggles
      trigger.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.toggleDropdown(item);
      });

      // Hover opens, leaves schedule close
      item.addEventListener('mouseenter', () => this.openDropdown(item));
      item.addEventListener('mouseleave', () => this.closeDropdownWithDelay(item));

      dropdown.addEventListener('mouseenter', () => this.clearCloseTimeout(item));
      dropdown.addEventListener('mouseleave', () => this.closeDropdownWithDelay(item));
    });
  }

  private toggleDropdown(item: HTMLElement) {
    const isOpen = item.classList.contains('open');
    if (isOpen) this.closeDropdown(item);
    else this.openDropdown(item);
  }

  private openDropdown(item: HTMLElement) {
    // close others
    const items = Array.from(document.querySelectorAll('.header .menu .menu-item')) as HTMLElement[];
    items.forEach(i => { if (i !== item) this.closeDropdown(i); });
    item.classList.add('open');
  }

  private closeDropdown(item: HTMLElement) {
    item.classList.remove('open');
    this.clearCloseTimeout(item);
  }

  private closeDropdownWithDelay(item: HTMLElement, delay = 200) {
    this.clearCloseTimeout(item);
    const id = window.setTimeout(() => this.closeDropdown(item), delay);
    this.closeTimeouts.set(item, id);
  }

  private clearCloseTimeout(item: HTMLElement) {
    const id = this.closeTimeouts.get(item);
    if (id) {
      clearTimeout(id);
      this.closeTimeouts.delete(item);
    }
  }

  private clearAllTimeouts() {
    this.closeTimeouts.forEach(id => clearTimeout(id));
    this.closeTimeouts.clear();
  }

  private onDocumentClick(e: Event) {
    const target = e.target as Node | null;
    const items = Array.from(document.querySelectorAll('.header .menu .menu-item')) as HTMLElement[];
    let inside = false;
    items.forEach(item => {
      if (item.contains(target as Node)) inside = true;
    });
    if (!inside) items.forEach(i => this.closeDropdown(i));
  }
}
