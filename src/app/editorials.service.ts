import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  ApiResponse,
  CreateEditorialDto,
  Editorial,
  UpdateEditorialDto,
} from './core/models';

@Injectable({
  providedIn: 'root',
})
export class EditorialsService {
  readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getEditorials(search?: string): Observable<ApiResponse<Editorial[]>> {
    let params = new HttpParams();
    const trimmed = search?.trim();
    if (trimmed) {
      params = params.set('search', trimmed);
    }

    return this.http.get<ApiResponse<Editorial[]>>(`${this.baseUrl}/api/editorials`, {
      params,
    });
  }

  getEditorialById(id: string): Observable<ApiResponse<Editorial>> {
    return this.http.get<ApiResponse<Editorial>>(`${this.baseUrl}/api/editorials/${id}`);
  }

  createEditorial(editorialData: CreateEditorialDto): Observable<ApiResponse<Editorial>> {
    return this.http.post<ApiResponse<Editorial>>(`${this.baseUrl}/api/editorials`, editorialData);
  }

  updateEditorial(id: string, editorialData: UpdateEditorialDto): Observable<ApiResponse<Editorial>> {
    return this.http.put<ApiResponse<Editorial>>(`${this.baseUrl}/api/editorials/${id}`, editorialData);
  }

  deleteEditorial(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/api/editorials/${id}`);
  }
}