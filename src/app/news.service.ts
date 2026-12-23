import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NewsService {

  readonly baseUrl = environment.apiUrl;
  constructor(private http: HttpClient) { }

  getNews() {
    const url = `${this.baseUrl}/api/news`;
    return this.http.get<any>(url);
  }

  deleteNew(id: string) {
    const url = `${this.baseUrl}/api/news/${id}`;
    return this.http.delete<any>(url);
  }

  createNew(newsData: any) {
    const url = `${this.baseUrl}/api/news`;
    return this.http.post<any>(url, newsData);
  }

  updateNew(id: string, newsData: any) {
    const url = `${this.baseUrl}/api/news/${id}`;
    return this.http.put<any>(url, newsData);
  }
}
