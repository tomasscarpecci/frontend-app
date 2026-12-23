import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EditorialsService {

  readonly baseUrl = environment.apiUrl;
  constructor(private http: HttpClient) { }

  getEditorials() {
    const url = `${this.baseUrl}/api/editorials`;
    return this.http.get<any>(url);
  }

  deleteEditorial(id: string) {
    const url = `${this.baseUrl}/api/editorials/${id}`;
    return this.http.delete<any>(url);
  }

  createEditorial(editorialData: any) {
    const url = `${this.baseUrl}/api/editorials`;
    return this.http.post<any>(url, editorialData);
  }

  updateEditorial(id: string, editorialData: any) {
    const url = `${this.baseUrl}/api/editorials/${id}`;
    return this.http.put<any>(url, editorialData);
  }
}
