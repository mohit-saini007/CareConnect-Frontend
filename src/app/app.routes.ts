import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { StudentDashboard } from './pages/student-dashboard/student-dashboard';
import { RecruiterDashboard } from './pages/recruiter-dashboard/recruiter-dashboard';
import { Jobs } from './pages/jobs/jobs';
import { PostJob } from './pages/post-job/post-job';
import { Applications } from './pages/applications/applications';
import { Profile } from './pages/profile/profile';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'student-dashboard', component: StudentDashboard },
  { path: 'recruiter-dashboard', component: RecruiterDashboard },
  { path: 'jobs', component: Jobs },
  { path: 'post-job', component: PostJob },
  { path: 'applications', component: Applications },
  { path: 'profile', component: Profile },
  { path: '**', redirectTo: '' }
];