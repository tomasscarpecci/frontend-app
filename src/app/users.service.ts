import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  readonly baseUrl = environment.apiUrl;
  constructor(private http: HttpClient) { }

  getUsers() {
    const url = `${this.baseUrl}/api/users`;
    return this.http.get<any>(url);
  }

  deleteUser(id: string) {
    const url = `${this.baseUrl}/api/users/${id}`;
    return this.http.delete<any>(url);
  }

  createUser(userData: any) {
    const url = `${this.baseUrl}/api/users`;
    return this.http.post<any>(url, userData);
  }
}
