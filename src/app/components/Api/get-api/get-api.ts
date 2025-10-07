import { Component, OnInit } from '@angular/core';
import { Api } from '../../../services/api';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-api',
  standalone: true,
  templateUrl: './get-api.html',
  styleUrls: ['./get-api.css'],
  imports: [CommonModule]
})
export class ApiComponent implements OnInit {
  users: any[] = [];
  loading = false;
  errorMessage = '';

  constructor(private apiService: Api) {}

  ngOnInit(): void {
    this.loadUsers();
    // Auto-refresh every 30 seconds
  setInterval(() => this.loadUsers(), 30000);
  }

  // ✅ Load data using GET
  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.apiService.get<any[]>('users').subscribe({
      next: (res) => {
        this.users = res;
        console.log('✅ Users loaded:', res);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to load users';
        console.error('❌ Error loading users:', err);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  // ✅ Submit new data using POST
  addUser(): void {
    const newUser = {
      name: 'John Doe',
      email: 'john@example.com'
    };

    this.apiService.post('users', newUser).subscribe({
      next: (res) => {
        console.log('✅ User added:', res);
        alert('User added successfully!');
        this.loadUsers(); // Auto refresh after add
      },
      error: (err) => {
        console.error('❌ Failed to add user:', err);
        alert('Failed to add user');
      }
    });
  }
}
