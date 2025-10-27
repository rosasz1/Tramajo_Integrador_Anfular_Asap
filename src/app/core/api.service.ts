import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiBase;

  searchCharacters(q: string) {
    const params = new HttpParams().set('q', q).set('limit', 10);
    return this.http.get<any>(`${this.base}/api/marvel/characters`, { params });
  }
  getCharacter(id: string) {
    return this.http.get<any>(`${this.base}/api/marvel/characters/${id}`);
  }
  getTopComics(id: string) {
    return this.http.get<any>(`${this.base}/api/marvel/characters/${id}/comics/top`);
  }
  getFirstAppearance(id: string) {
    return this.http.get<any>(`${this.base}/api/marvel/characters/${id}/comics/first`);
  }
  getTopMoviesByHeroName(name: string) {
    const params = new HttpParams().set('q', name);
    return this.http.get<any>(`${this.base}/api/tmdb/movies`, { params });
  }
}
