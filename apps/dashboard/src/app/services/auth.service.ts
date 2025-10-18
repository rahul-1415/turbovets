// apps/dashboard/src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface LoginResponse {
  token: string;
  user: {
    id: number;
    email: string;
    role: string;
    org: any;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Adjust API URL if needed (pointing to NestJS API)
  apiUrl = 'http://localhost:3000/api';  // using the global prefix 'api' from backend

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    this.router.navigate(['/login']);
  }

  // Check if a user is logged in (based on token presence)
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
}
