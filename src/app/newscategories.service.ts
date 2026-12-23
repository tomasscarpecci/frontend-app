import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NewscategoriesService {

  readonly baseUrl = environment.apiUrl;
  constructor(private http: HttpClient) { }

  getNewscategories() {
    const url = `${this.baseUrl}/api/categories`;
    return this.http.get<any>(url);
  }

  deleteNewCategory(id: string) {
    const url = `${this.baseUrl}/api/categories/${id}`;
    return this.http.delete<any>(url);
  }

  createNewCategory(categoryData: any) {
    const url = `${this.baseUrl}/api/categories`;
    return this.http.post<any>(url, categoryData);
  }

  updateNewCategory(id: string, categoryData: any) {
    const url = `${this.baseUrl}/api/categories/${id}`;
    return this.http.put<any>(url, categoryData);
  }
}
