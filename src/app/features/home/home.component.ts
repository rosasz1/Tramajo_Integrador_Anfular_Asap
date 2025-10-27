// src/app/features/home/home.component.ts
import { Component, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { thumb } from '../../shared/thumb';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html'
})
export default class HomeComponent {
  private api = inject(ApiService);

  q = signal('');
  results = signal<any[]>([]);
  loading = signal(false);

  selected = signal<any | null>(null);
  topComics = signal<any[]>([]);
  topMovies = signal<any[]>([]);
  curios = signal<{ primera?: string; comics?: number; series?: number; events?: number } | null>(null);

  thumb = thumb;

  constructor() {
    const run = effect(() => {
      const query = this.q().trim();
      if (!query) {
        this.results.set([]);
        return;
      }

      this.loading.set(true);

      const sub = this.api.searchCharacters(query).subscribe({
        next: (r: any) => {
          console.log('MARVEL OK:', r);
          this.results.set(r?.results ?? r?.data?.results ?? []);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          console.error('MARVEL ERROR:', {
            status: err?.status,
            statusText: err?.statusText,
            body: err?.error
          });
          alert(`Marvel error ${err?.status}: ${JSON.stringify(err?.error)}`);
          this.results.set([]);
        }
      });

      // cleanup de la suscripción ante cada cambio de q()
      return () => sub.unsubscribe();
    });
  }

  onSearch(v: string) {
    this.q.set(v);
  }

  pick(char: any) {
    this.selected.set(char);
    this.results.set([]);

    this.curios.set({
      comics: char?.comics?.available ?? 0,
      series: char?.series?.available ?? 0,
      events: char?.events?.available ?? 0
    });

    this.api.getFirstAppearance(char.id).subscribe((r: any) => {
      const first = r?.data?.results?.[0];
      this.curios.update(c => ({
        ...(c || {}),
        primera:
          first?.dates?.find((d: any) => d.type === 'onsaleDate')?.date?.slice(0, 10) || 'N/D'
      }));
    });

    this.api.getTopComics(char.id).subscribe((r: any) => {
      this.topComics.set(r?.data?.results ?? []);
    });

    this.api.getTopMoviesByHeroName(char.name).subscribe((r: any) => {
      this.topMovies.set(r?.results ?? []);
    });
  }
}
