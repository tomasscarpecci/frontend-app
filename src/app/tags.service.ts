import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  ApiResponse,
  CreateTagDto,
  Tag,
  UpdateTagDto,
} from './core/models';

@Injectable({
  providedIn: 'root',
})
export class TagsService {
  readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getTags(): Observable<ApiResponse<Tag[]>> {
    return this.http.get<ApiResponse<Tag[]>>(`${this.baseUrl}/api/tags`);
  }

  getTagById(id: string): Observable<ApiResponse<Tag>> {
    return this.http.get<ApiResponse<Tag>>(`${this.baseUrl}/api/tags/${id}`);
  }

  createTag(tagData: CreateTagDto): Observable<ApiResponse<Tag>> {
    return this.http.post<ApiResponse<Tag>>(`${this.baseUrl}/api/tags`, tagData);
  }

  updateTag(id: string, tagData: UpdateTagDto): Observable<ApiResponse<Tag>> {
    return this.http.put<ApiResponse<Tag>>(`${this.baseUrl}/api/tags/${id}`, tagData);
  }

  deleteTag(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/api/tags/${id}`);
  }
}
