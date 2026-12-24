import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})

export class Login {

  showPassword = false;

  loginData = {
    email: '',
    password: ''
  };

  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  loginUser() {

    this.errorMessage = '';

    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = 'Please enter email and password.';
      return;
    }

    this.isLoading = true;

    this.authService.login(this.loginData).subscribe({

      next: (response) => {

        this.isLoading = false;

        if (!response.token || !response.role) {
          this.errorMessage = 'Invalid login response from server.';
          return;
        }

        // Save authentication information
        localStorage.setItem('token', response.token);
        localStorage.setItem('userRole', response.role);
        localStorage.setItem('userId', response.id.toString());
        localStorage.setItem('userName', response.fullName);
        localStorage.setItem('userEmail', response.email);

        // Redirect according to user role
        if (response.role === 'STUDENT') {

          this.router.navigate(['/student-dashboard']);

        } else if (response.role === 'RECRUITER') {

          this.router.navigate(['/recruiter-dashboard']);

        } else {

          this.errorMessage = 'Invalid user role.';
          localStorage.removeItem('token');

        }

      },

      error: (error) => {

        this.isLoading = false;

        this.errorMessage =
          error.error?.message ||
          'Invalid email or password. Please try again.';

      }

    });

  }
}