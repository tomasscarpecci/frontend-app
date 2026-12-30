import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  ApiResponse,
  CreateNewsDto,
  News,
  NewsFilter,
  UpdateNewsDto,
} from './core/models';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getNews(filters?: NewsFilter): Observable<ApiResponse<News[]>> {
    let params = new HttpParams();
    const categoryId = filters?.categoryId ?? filters?.category;
    const editorialId = filters?.editorialId ?? filters?.editorial;
    const tagId = filters?.tagId ?? filters?.tag;
    const search = filters?.search?.trim();

    if (categoryId) params = params.set('categoryId', categoryId);
    if (editorialId) params = params.set('editorialId', editorialId);
    if (tagId) params = params.set('tagId', tagId);
    if (search) params = params.set('search', search);
    if (filters?.categories && filters.categories.length > 0) {
      params = params.set('categories', filters.categories.join(','));
    }

    return this.http.get<ApiResponse<News[]>>(`${this.baseUrl}/api/news`, { params });
  }

  getNewById(id: string): Observable<ApiResponse<News>> {
    return this.http.get<ApiResponse<News>>(`${this.baseUrl}/api/news/${id}`);
  }

  getRelatedNews(id: string, limit?: number): Observable<ApiResponse<News[]>> {
  let params = new HttpParams();
  if (limit !== undefined) {
    params = params.set('limit', String(limit));
  }

  return this.http.get<ApiResponse<News[]>>(`${this.baseUrl}/api/news/${id}/related`, {
    params,
  });
  }

  createNew(newsData: CreateNewsDto): Observable<ApiResponse<News>> {
    return this.http.post<ApiResponse<News>>(`${this.baseUrl}/api/news`, newsData);
  }

  updateNew(id: string, newsData: UpdateNewsDto): Observable<ApiResponse<News>> {
    return this.http.put<ApiResponse<News>>(`${this.baseUrl}/api/news/${id}`, newsData);
  }

  deleteNew(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/api/news/${id}`);
  }
}
