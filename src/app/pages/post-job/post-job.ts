import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-post-job',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './post-job.html',
  styleUrl: './post-job.css'
})
export class PostJob {

  private apiUrl = 'https://careconnect-backend-production-fdc77288.up.railway.app/api/jobs';

  jobData = {
    title: '',
    companyName: '',
    jobType: '',
    location: '',
    experience: '',
    salaryRange: '',
    deadline: '',
    description: ''
  };

  isLoading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  publishJob(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.jobData.title ||
      !this.jobData.companyName ||
      !this.jobData.jobType ||
      !this.jobData.location ||
      !this.jobData.experience ||
      !this.jobData.salaryRange ||
      !this.jobData.deadline ||
      !this.jobData.description
    ) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      this.errorMessage = 'Please login again as a recruiter.';
      return;
    }

    if (localStorage.getItem('userRole') !== 'RECRUITER') {
      this.errorMessage = 'Only recruiters can post jobs.';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.isLoading = true;

    this.http.post<any>(
      this.apiUrl,
      this.jobData,
      { headers }
    ).subscribe({

      next: (response) => {

        this.isLoading = false;

        this.successMessage = 'Job published successfully!';

        console.log('Job created:', response);

        this.jobData = {
          title: '',
          companyName: '',
          jobType: '',
          location: '',
          experience: '',
          salaryRange: '',
          deadline: '',
          description: ''
        };

        setTimeout(() => {
          this.router.navigate(['/recruiter-dashboard']);
        }, 1500);

      },

      error: (error) => {

        this.isLoading = false;

        console.error('Post job error:', error);

        this.errorMessage =
          error.error?.message ||
          error.error?.detail ||
          'Unable to publish job. Please try again.';
      }

    });

  }

}