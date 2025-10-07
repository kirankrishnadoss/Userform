import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

interface UserRegistration {
  id: string;
  submittedAt: string;
  data: {
    fullName: string;
    dob: string;
    email: string;
    mobile: string;
    gender: string;
    occupation: string;
    idType: string;
    idNumber: string;
    issuedAuthority: string;
    issuedState: string;
    issuedDate: string;
    expiryDate: string;
    addressType: string;
    nationality: string;
    state: string;
    district: string;
    blockNumber: number;
    wardNumber: number;
    fatherName: string;
    motherName: string;
    grandFather?: string;
    spouseName?: string;
    fatherInLaw?: string;
    motherInLaw?: string;
  };
}

@Component({
  selector: 'app-success-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './success-page.html',
  styleUrls: ['./success-page.css']
})
export class SuccessPageComponent implements OnInit {
  submissions: UserRegistration[] = [];
  private isBrowser: boolean;
  private readonly STORAGE_KEY = 'userRegistrations';

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.loadSubmissions();
  }

  // Load submissions from localStorage
  loadSubmissions(): void {
    if (!this.isBrowser) return;

    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      this.submissions = data ? JSON.parse(data) : [];
      console.log('📋 Loaded submissions:', this.submissions.length);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    }
  }

  // Edit submission
  editSubmission(sub: UserRegistration): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem('editSubmission', JSON.stringify(sub));
      console.log('✏️ Editing submission:', sub.id);

      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate(['/']).then(() => {
          // Scroll to top
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
    } catch (err) {
      console.error('Failed to set edit submission:', err);
    }
  }

  // Delete submission
  deleteSubmission(sub: UserRegistration): void {
    if (!this.isBrowser) return;

    if (confirm(`Are you sure you want to delete ${sub.data.fullName}'s registration?`)) {
      try {
        const filtered = this.submissions.filter(s => s.id !== sub.id);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));

        // Auto reload the list
        this.loadSubmissions();

        console.log('🗑️ Deleted submission:', sub.id);
        alert('Registration deleted successfully');
      } catch (error) {
        console.error('Failed to delete submission:', error);
        alert('Failed to delete registration');
      }
    }
  }

  addNew(): void {
    this.router.navigate(['/']);
  }

  goToForm(): void {
  if (!this.isBrowser) return;

  this.router.navigate(['/getapi']).then(() => {
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Auto reload after navigation
    setTimeout(() => {
      window.location.reload();
    }, 300); // small delay to ensure route is loaded
  });
}

}
