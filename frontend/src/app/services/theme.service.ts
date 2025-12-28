import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme';
  private readonly DARK_THEME = 'dark';
  private readonly LIGHT_THEME = 'light';
  
  private currentThemeSubject: BehaviorSubject<string>;
  public currentTheme$: Observable<string>;

  constructor() {
    const savedTheme = localStorage.getItem(this.THEME_KEY);
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? this.DARK_THEME 
      : this.LIGHT_THEME;
    const initialTheme = savedTheme || systemTheme;
    
    this.currentThemeSubject = new BehaviorSubject<string>(initialTheme);
    this.currentTheme$ = this.currentThemeSubject.asObservable();
    
    this.applyTheme(initialTheme);
  }

  getCurrentTheme(): string {
    return this.currentThemeSubject.value;
  }

  isDarkMode(): boolean {
    return this.currentThemeSubject.value === this.DARK_THEME;
  }

  toggleTheme(): void {
    const newTheme = this.isDarkMode() ? this.LIGHT_THEME : this.DARK_THEME;
    this.setTheme(newTheme);
  }

  setTheme(theme: string): void {
    if (theme === this.DARK_THEME || theme === this.LIGHT_THEME) {
      this.currentThemeSubject.next(theme);
      localStorage.setItem(this.THEME_KEY, theme);
      this.applyTheme(theme);
    }
  }

  private applyTheme(theme: string): void {
    const htmlElement = document.documentElement;
    if (theme === this.DARK_THEME) {
      htmlElement.classList.add('dark-theme');
      htmlElement.classList.remove('light-theme');
    } else {
      htmlElement.classList.add('light-theme');
      htmlElement.classList.remove('dark-theme');
    }
  }
}

