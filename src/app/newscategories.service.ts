import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  ApiResponse,
  Category,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './core/models';

@Injectable({
  providedIn: 'root',
})
export class NewscategoriesService {
  readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getNewscategories(): Observable<ApiResponse<Category[]>> {
    return this.http.get<ApiResponse<Category[]>>(`${this.baseUrl}/api/categories`);
  }

  getNewCategoryById(id: string): Observable<ApiResponse<Category>> {
    return this.http.get<ApiResponse<Category>>(`${this.baseUrl}/api/categories/${id}`);
  }

  createNewCategory(categoryData: CreateCategoryDto): Observable<ApiResponse<Category>> {
    return this.http.post<ApiResponse<Category>>(`${this.baseUrl}/api/categories`, categoryData);
  }

  updateNewCategory(id: string, categoryData: UpdateCategoryDto): Observable<ApiResponse<Category>> {
    return this.http.put<ApiResponse<Category>>(`${this.baseUrl}/api/categories/${id}`, categoryData);
  }

  deleteNewCategory(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/api/categories/${id}`);
  }
}
