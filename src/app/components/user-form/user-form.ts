import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

// Interface for submitted form data
interface UserRegistration {
  id: string;
  submittedAt: string;
  updatedAt?: string;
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
  selector: 'app-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './user-form.html',
  styleUrls: ['./user-form.css']
})
export class UserForm implements OnInit {
  userForm!: FormGroup;
  step: number = 1;
  private isBrowser: boolean;
  submitted: boolean = false;
  editMode: boolean = false;
  editingId: string | null = null; // Store the ID of the record being edited

  // LocalStorage keys
  private readonly STORAGE_KEY = 'userRegistrations';
  private readonly DRAFT_KEY = 'userFormDraft';
  private readonly EDIT_KEY = 'editSubmission';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  enableEdit() {
    this.editMode = true;
  }

  disableEdit() {
    this.editMode = false;
    this.editingId = null;
  }

  cancelEdit() {
    if (confirm('Are you sure you want to cancel editing? All changes will be lost.')) {
      this.editMode = false;
      this.editingId = null;
      this.userForm.reset();
      this.step = 1;
      this.router.navigate(['/success']);
    }
  }

  ngOnInit() {
    this.userForm = this.fb.group({
      // Step 1 - Personal Details
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      dob: ['', [Validators.required, this.dateValidator]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      gender: ['', Validators.required],
      occupation: ['', Validators.required],

      // Step 1 - Identity Details
      idType: ['', Validators.required],
      idNumber: ['', [Validators.required, this.idNumberValidator]],
      issuedAuthority: ['', Validators.required],
      issuedState: ['', Validators.required],
      issuedDate: ['', [Validators.required, this.dateValidator]],
      expiryDate: ['', [Validators.required, this.dateValidator]],

      // Step 2 - Address Details
      addressType: ['', Validators.required],
      nationality: ['', Validators.required],
      state: ['', Validators.required],
      district: ['', Validators.required],
      blockNumber: ['', [Validators.required, Validators.min(1)]],
      wardNumber: ['', [Validators.required, Validators.min(1)]],

      // Step 2 - Family Details
      fatherName: ['', Validators.required],
      motherName: ['', Validators.required],
      grandFather: [''],
      spouseName: [''],
      fatherInLaw: [''],
      motherInLaw: ['']
    }, { validators: this.dateRangeValidator });

    if (this.isBrowser) {
      // ✅ FIRST: Check for edit data (higher priority)
      const editData = localStorage.getItem(this.EDIT_KEY);
      if (editData) {
        try {
          const parsedData = JSON.parse(editData);
          
          // Populate the form with edit data
          this.userForm.patchValue(parsedData.data);
          
          // Set edit mode and store the ID
          this.editMode = true;
          this.editingId = parsedData.id;
          
          // Clear the edit data from localStorage
          localStorage.removeItem(this.EDIT_KEY);
          
          // Clear any draft since we're editing
          localStorage.removeItem(this.DRAFT_KEY);
          
          console.log('✏️ Editing submission ID:', this.editingId);
        } catch (error) {
          console.error('Failed to load edit data:', error);
        }
      } else {
        // Only load draft if NOT in edit mode
        this.loadDraft();
      }

      // Auto-save draft only when NOT in edit mode
      this.userForm.valueChanges.subscribe(val => {
        if (!this.editMode) {
          this.saveDraft(val);
        }
      });
    }
  }

  // Custom Validators
  private dateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const date = new Date(control.value);
    
    if (isNaN(date.getTime())) {
      return { invalidDate: 'Invalid date format' };
    }
    
    return null;
  }

  private idNumberValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const value = control.value.toString().trim();
    
    if (value.length < 5) {
      return { invalidId: 'ID number must be at least 5 characters' };
    }
    
    if (!/^[A-Z0-9]+$/i.test(value)) {
      return { invalidId: 'ID number must contain only letters and numbers' };
    }
    
    return null;
  }

  private dateRangeValidator(form: AbstractControl): ValidationErrors | null {
    const issuedDate = form.get('issuedDate')?.value;
    const expiryDate = form.get('expiryDate')?.value;
    
    if (issuedDate && expiryDate) {
      const issued = new Date(issuedDate);
      const expiry = new Date(expiryDate);
      
      if (expiry <= issued) {
        return { dateRange: 'Expiry date must be after issued date' };
      }
    }
    
    return null;
  }

  // Navigation Methods
  goNext(step: number) {
    const step1Fields = [
      'fullName', 'dob', 'email', 'mobile', 'gender', 'occupation',
      'idType', 'idNumber', 'issuedAuthority', 'issuedState', 'issuedDate', 'expiryDate'
    ];

    step1Fields.forEach(field => {
      const control = this.userForm.get(field);
      if (control) {
        control.markAsTouched();
        control.updateValueAndValidity();
      }
    });

    const hasFieldErrors = step1Fields.some(field => {
      const control = this.userForm.get(field);
      return control?.invalid ?? false;
    });

    const hasDateRangeError = this.userForm.errors?.['dateRange'];

    if (hasFieldErrors || hasDateRangeError) {
      if (hasDateRangeError) {
        alert('Please ensure expiry date is after issued date');
      } else {
        alert('Please fill all required fields correctly');
      }
      return;
    }

    this.step = step;
    
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    console.log('Successfully moved to step:', this.step);
  }

  goBack() {
    this.step = 1;
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onSubmit() {
  this.submitted = true;
  Object.keys(this.userForm.controls).forEach(key => this.userForm.get(key)?.markAsTouched());

  if (this.userForm.valid) {
    if (this.editMode && this.editingId) {
      // ✅ UPDATE EXISTING RECORD
      this.updateSubmission(this.editingId, this.userForm.value);
      alert('✅ Submission updated successfully!');
    } else {
      // ✅ CREATE NEW RECORD
      this.saveSubmission(this.userForm.value);
      alert('✅ Form submitted successfully!');
    }

    // Clear draft and edit flags
    if (this.isBrowser) {
      localStorage.removeItem(this.DRAFT_KEY);
      localStorage.removeItem(this.EDIT_KEY);
    }

    // Reset form and edit mode
    this.userForm.reset();
    this.submitted = false;
    this.editMode = false;
    this.editingId = null;
    this.step = 1;

    // ✅ Navigate to Success Page and trigger reload of its component
    this.router.navigate(['/success']).then(() => {
      if (this.isBrowser) {
        // Dispatch a custom event to trigger SuccessPage reload
        window.dispatchEvent(new Event('submissionsUpdated'));
      }
    });
  } else {
    alert('Please fill all required fields correctly');
  }
}



  /**
   * Update an existing submission
   */
  private updateSubmission(id: string, formData: any): void {
    if (!this.isBrowser) return;

    try {
      const submissions = this.getAllSubmissions();
      
      // Find the index of the submission to update
      const index = submissions.findIndex(sub => sub.id === id);
      
      if (index !== -1) {
        // Update the submission while keeping the original ID and timestamp
        submissions[index] = {
          ...submissions[index],
          data: formData,
          // Optionally add an "updated" timestamp
          updatedAt: new Date().toISOString()
        };

        // Save back to localStorage
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(submissions));
        
        console.log('✏️ Submission updated:', id);
        console.log('Updated data:', formData);
      } else {
        console.error('❌ Submission not found:', id);
        alert('Error: Could not find the submission to update');
      }
    } catch (error) {
      console.error('❌ Failed to update submission:', error);
      alert('Error: Could not update submission');
    }
  }

  /**
   * Save submitted form data to localStorage
   * Creates a new entry with unique ID and timestamp
   */
  private saveSubmission(formData: any): void {
    if (!this.isBrowser) return;

    try {
      // Create submission object
      const submission: UserRegistration = {
        id: this.generateUniqueId(),
        submittedAt: new Date().toISOString(),
        data: formData
      };

      // Get existing submissions
      const existingSubmissions = this.getAllSubmissions();

      // Add new submission
      existingSubmissions.push(submission);

      // Save back to localStorage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existingSubmissions));

      console.log('💾 Submission saved to localStorage');
      console.log('Total submissions:', existingSubmissions.length);
      console.log('Submission ID:', submission.id);

    } catch (error) {
      console.error('❌ Failed to save submission:', error);
      alert('Warning: Could not save submission to local storage');
    }
  }

  /**
   * Retrieve all submissions from localStorage
   */
  public getAllSubmissions(): UserRegistration[] {
    if (!this.isBrowser) return [];

    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load submissions:', error);
      return [];
    }
  }

  /**
   * Get a specific submission by ID
   */
  public getSubmissionById(id: string): UserRegistration | undefined {
    const submissions = this.getAllSubmissions();
    return submissions.find(sub => sub.id === id);
  }

  /**
   * Delete a submission by ID
   */
  public deleteSubmission(id: string): boolean {
    if (!this.isBrowser) return false;

    try {
      const submissions = this.getAllSubmissions();
      const filtered = submissions.filter(sub => sub.id !== id);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
      console.log('🗑️ Submission deleted:', id);
      return true;
    } catch (error) {
      console.error('Failed to delete submission:', error);
      return false;
    }
  }

  /**
   * Clear all submissions
   */
  public clearAllSubmissions(): void {
    if (!this.isBrowser) return;
    
    if (confirm('Are you sure you want to delete all submissions?')) {
      localStorage.removeItem(this.STORAGE_KEY);
      console.log('🗑️ All submissions cleared');
      alert('All submissions have been cleared');
    }
  }

  /**
   * Export all submissions as JSON file
   */
  public exportSubmissions(): void {
    if (!this.isBrowser) return;

    const submissions = this.getAllSubmissions();
    
    if (submissions.length === 0) {
      alert('No submissions to export');
      return;
    }

    const dataStr = JSON.stringify(submissions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `user-registrations-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    console.log('📥 Exported', submissions.length, 'submissions');
  }

  // View submissions
  viewSubmissions() {
    const submissions = this.getAllSubmissions();
    console.table(submissions);
    alert(`Total submissions: ${submissions.length}\nCheck console for details`);
  }

  // Get submission count
  public getSubmissionCount(): number {
    return this.getAllSubmissions().length;
  }

  // Generate unique ID for submission
  private generateUniqueId(): string {
    return `REG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private saveDraft(data: any): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(this.DRAFT_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save draft:', e);
    }
  }

  private loadDraft(): void {
    if (!this.isBrowser) return;
    try {
      const draft = localStorage.getItem(this.DRAFT_KEY);
      if (draft) {
        this.userForm.patchValue(JSON.parse(draft));
        console.log('📂 Draft loaded');
      }
    } catch (e) {
      console.error('Failed to load draft:', e);
    }
  }

  hasError(fieldName: string): boolean {
    const control = this.userForm.get(fieldName);
    if (!control) return false;
    return control.invalid && (control.touched || this.submitted);
  }

  getError(fieldName: string): string {
    const control = this.userForm.get(fieldName);
    if (!control || !control.errors) return '';
    
    const errors = control.errors;
    
    if (errors['required']) return `${this.getFieldLabel(fieldName)} is required`;
    if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} characters required`;
    if (errors['email']) return 'Invalid email format';
    if (errors['pattern']) return 'Must be 10 digits';
    if (errors['invalidId']) return errors['invalidId'];
    if (errors['invalidDate']) return errors['invalidDate'];
    if (errors['min']) return `Minimum value is ${errors['min'].min}`;
    
    return 'Invalid value';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      fullName: 'Full Name',
      dob: 'Date of Birth',
      email: 'Email',
      mobile: 'Mobile',
      gender: 'Gender',
      occupation: 'Occupation',
      idType: 'ID Type',
      idNumber: 'ID Number',
      issuedAuthority: 'Issued Authority',
      issuedState: 'Issued State',
      issuedDate: 'Issued Date',
      expiryDate: 'Expiry Date',
      addressType: 'Address Type',
      nationality: 'Nationality',
      state: 'State',
      district: 'District',
      blockNumber: 'Block Number',
      wardNumber: 'Ward Number',
      fatherName: 'Father Name',
      motherName: 'Mother Name'
    };
    
    return labels[fieldName] || fieldName;
  }
}