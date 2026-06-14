import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FacultyService, Faculty } from '../../core/services/faculty.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";

@Component({
  selector: 'app-faculty-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HeaderComponent, SidebarComponent, FooterComponent],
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

  // Dodavanje domena modal
  showDomainModal = false;
  facultyForDomain: Faculty | null = null;
  domainForm: FormGroup;
  domainError = '';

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

    this.domainForm = this.fb.group({
      newDomain: ['', [Validators.required, Validators.pattern(/^[a-z0-9.-]+\.[a-z]{2,}$/)]]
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

  onAddDomain(faculty: Faculty): void {
    this.facultyForDomain = faculty;
    this.showDomainModal = true;
    this.domainError = '';
    this.domainForm.reset();
    this.cdr.detectChanges();
  }

  closeDomainModal(): void {
    this.showDomainModal = false;
    this.facultyForDomain = null;
    this.domainForm.reset();
    this.cdr.detectChanges();
  }

  confirmAddDomain(): void {
    if (this.domainForm.invalid || !this.facultyForDomain) return;

    const newDomain = this.domainForm.value.newDomain.trim();
    const facultyToUpdate = this.facultyForDomain;
    
    this.facultyService.addDomain(facultyToUpdate.name, facultyToUpdate.city, [newDomain]).subscribe({
      next: (response) => {
        // Lokalno ažuriramo listu fakulteta kako bi se promena odmah videla
        const index = this.faculties.findIndex(f => f.name === facultyToUpdate.name && f.city === facultyToUpdate.city);
        if (index !== -1 && response.faculty) {
          this.faculties[index] = response.faculty;
        } else if (index !== -1) {
          // Fallback ako response.faculty nije dostupan
          if (!this.faculties[index].allowedDomains.includes(newDomain)) {
            this.faculties[index].allowedDomains.push(newDomain);
          }
        }
        
        this.closeDomainModal();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.domainError = err.error?.message || 'Greška pri dodavanju domena.';
        this.cdr.detectChanges();
      }
    });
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
