import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  private apiUrl = 'https://careconnect-backend-production-fdc77288.up.railway.app/api/users/profile';

  user = {
    id: 0,
    fullName: '',
    email: '',
    role: ''
  };

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadProfile(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<any>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({

      next: (response) => {
        this.user = {
          id: response.id,
          fullName: response.fullName,
          email: response.email,
          role: response.role
        };

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Profile loading error:', error);

        this.isLoading = false;
        this.errorMessage = 'Unable to load profile. Please login again.';

        this.cdr.detectChanges();
      }

    });
  }

  updateProfile(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.user.fullName.trim() || !this.user.email.trim()) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    this.isSaving = true;

    const updatedData = {
      fullName: this.user.fullName,
      email: this.user.email
    };

    this.http.put<any>(this.apiUrl, updatedData, {
      headers: this.getHeaders()
    }).subscribe({

      next: (response) => {

        this.user.fullName = response.fullName;
        this.user.email = response.email;

        this.successMessage = 'Profile updated successfully!';
        this.isSaving = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Profile update error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to update profile. Please try again.';

        this.isSaving = false;

        this.cdr.detectChanges();
      }

    });
  }

}