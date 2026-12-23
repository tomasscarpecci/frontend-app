import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  ApiResponse,
  CreateReadingListDto,
  ReadingList,
  ReadingListFilter,
  UpdateReadingListDto,
} from './core/models';

@Injectable({
  providedIn: 'root',
})
export class ReadingListsService {
  readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getReadingLists(filters?: ReadingListFilter): Observable<ApiResponse<ReadingList[]>> {
    let params = new HttpParams();
    if (filters?.user) params = params.set('user', filters.user);

    return this.http.get<ApiResponse<ReadingList[]>>(`${this.baseUrl}/api/reading-lists`, { params });
  }

  getReadingListById(id: string): Observable<ApiResponse<ReadingList>> {
    return this.http.get<ApiResponse<ReadingList>>(`${this.baseUrl}/api/reading-lists/${id}`);
  }

  createReadingList(data: CreateReadingListDto): Observable<ApiResponse<ReadingList>> {
    return this.http.post<ApiResponse<ReadingList>>(`${this.baseUrl}/api/reading-lists`, data);
  }

  updateReadingList(id: string, data: UpdateReadingListDto): Observable<ApiResponse<ReadingList>> {
    return this.http.put<ApiResponse<ReadingList>>(`${this.baseUrl}/api/reading-lists/${id}`, data);
  }

  deleteReadingList(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/api/reading-lists/${id}`);
  }
}
