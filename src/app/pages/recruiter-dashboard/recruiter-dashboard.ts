import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-recruiter-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './recruiter-dashboard.html',
  styleUrl: './recruiter-dashboard.css'
})
export class RecruiterDashboard implements OnInit {

  jobs: any[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMyJobs();
  }

  loadMyJobs(): void {

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please login again.';
      this.cdr.detectChanges();
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.isLoading = true;
    this.cdr.detectChanges();

    this.http.get<any[]>(
      'https://careconnect-backend-production-fdc77288.up.railway.app/api/jobs/my-jobs',
      { headers }
    ).subscribe({

      next: (response) => {

        this.jobs = Array.isArray(response) ? response : [];
        this.isLoading = false;
        this.errorMessage = '';

        this.cdr.detectChanges();

        console.log('Jobs displayed:', this.jobs.length);
      },

      error: (error) => {

        console.error('Dashboard error:', error);

        this.isLoading = false;
        this.errorMessage = 'Unable to load your posted jobs.';

        this.cdr.detectChanges();
      }

    });
  }
}