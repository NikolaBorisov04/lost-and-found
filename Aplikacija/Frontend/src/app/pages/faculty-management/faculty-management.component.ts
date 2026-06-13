import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FacultyService, Faculty } from '../../core/services/faculty.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-faculty-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HeaderComponent, SidebarComponent],
  templateUrl: './faculty-management.component.html',
  styleUrl: './faculty-management.component.scss'
})
export class FacultyManagementComponent implements OnInit {
  private facultyService = inject(FacultyService);
  public authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  faculties: Faculty[] = [];
  errorMessage = '';
  showAddForm = false;
  facultyForm: FormGroup;
  currentUser: any = null;

  // Sigurno brisanje modal
  showDeleteModal = false;
  facultyToDelete: Faculty | null = null;
  deleteConfirmForm: FormGroup;
  deleteError = '';

  constructor() {
    this.currentUser = this.authService.getCurrentUser();
    
    this.facultyForm = this.fb.group({
      name: ['', Validators.required],
      city: ['', Validators.required],
      address: ['', Validators.required],
      allowedDomains: ['', Validators.required]
    });

    this.deleteConfirmForm = this.fb.group({
      password: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadFaculties();
  }

  loadFaculties(): void {
    this.facultyService.getAllFaculties().subscribe({
      next: (response) => {
        this.faculties = response.faculties || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Greška pri učitavanju fakulteta.';
        this.cdr.detectChanges();
      }
    });
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) {
      this.facultyForm.reset();
    }
    this.cdr.detectChanges();
  }

  onAddFaculty(): void {
    if (this.facultyForm.invalid) return;

    const formValue = this.facultyForm.value;
    const facultyData: Faculty = {
      ...formValue,
      allowedDomains: formValue.allowedDomains.split(',').map((d: string) => d.trim())
    };

    this.facultyService.registerFaculty(facultyData).subscribe({
      next: () => {
        this.loadFaculties();
        this.toggleAddForm();
      },
      error: (err) => {
        alert(err.error?.message || 'Greška pri dodavanju fakulteta.');
      }
    });
  }

  // Vraceno na window.prompt po zahtevu
  onAddDomain(faculty: Faculty): void {
    const domain = prompt(`Unesite novi domen za ${faculty.name}:`);
    if (domain) {
      this.facultyService.addDomain(faculty.name, faculty.city, [domain.trim()]).subscribe({
        next: () => {
          this.loadFaculties();
        },
        error: (err) => {
          alert(err.error?.message || 'Greška pri dodavanju domena.');
        }
      });
    }
  }

  openDeleteModal(faculty: Faculty): void {
    this.facultyToDelete = faculty;
    this.showDeleteModal = true;
    this.deleteError = '';
    this.deleteConfirmForm.reset();
    this.cdr.detectChanges();
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.facultyToDelete = null;
    this.deleteConfirmForm.reset();
    this.cdr.detectChanges();
  }

  confirmDelete(): void {
    if (this.deleteConfirmForm.invalid || !this.facultyToDelete) return;

    const admin = this.authService.getCurrentUser();
    const password = this.deleteConfirmForm.value.password;

    this.facultyService.deleteFaculty(admin.email, password, this.facultyToDelete.name, this.facultyToDelete.city).subscribe({
      next: () => {
        this.loadFaculties();
        this.closeDeleteModal();
      },
      error: (err) => {
        this.deleteError = err.error?.message || 'Pogrešna lozinka ili greška pri brisanju.';
        this.cdr.detectChanges();
      }
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/welcome']);
  }
}
