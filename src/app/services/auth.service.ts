import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://careconnect-backend-production-fdc77288.up.railway.app/api/users';

  constructor(private http: HttpClient) { }

  register(userData: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/register`,
      userData
    );
  }

  login(loginData: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/login`,
      loginData
    );
  }

}