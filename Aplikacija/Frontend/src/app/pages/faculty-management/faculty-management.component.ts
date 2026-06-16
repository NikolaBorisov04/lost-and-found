import { Component, inject, OnInit, signal, WritableSignal, Signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FacultyService, Faculty } from '../../core/services/faculty.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService, User as AuthUser } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";

@Component({
  selector: 'app-faculty-management',
  standalone: true,
  imports: [ReactiveFormsModule, HeaderComponent, SidebarComponent, FooterComponent],
  templateUrl: './faculty-management.component.html',
  styleUrl: './faculty-management.component.scss'
})
export class FacultyManagementComponent implements OnInit {
  private facultyService = inject(FacultyService);
  public authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  faculties: Signal<Faculty[]> = this.facultyService.faculties;
  errorMessage: WritableSignal<string> = signal('');
  showAddForm: WritableSignal<boolean> = signal(false);
  facultyForm: FormGroup;
  currentUser: Signal<AuthUser | null> = this.authService.user;

  // Sigurno brisanje modal
  showDeleteModal: WritableSignal<boolean> = signal(false);
  facultyToDelete: WritableSignal<Faculty | null> = signal<Faculty | null>(null);
  deleteConfirmForm: FormGroup;
  deleteError: WritableSignal<string> = signal('');

  // Dodavanje domena modal
  showDomainModal: WritableSignal<boolean> = signal(false);
  facultyForDomain: WritableSignal<Faculty | null> = signal<Faculty | null>(null);
  domainForm: FormGroup;
  domainError: WritableSignal<string> = signal('');

  constructor() {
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
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Greška pri učitavanju fakulteta.');
      }
    });
  }

  toggleAddForm(): void {
    this.showAddForm.update(v => !v);
    if (!this.showAddForm()) {
      this.facultyForm.reset();
    }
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
    this.facultyForDomain.set(faculty);
    this.showDomainModal.set(true);
    this.domainError.set('');
    this.domainForm.reset();
  }

  closeDomainModal(): void {
    this.showDomainModal.set(false);
    this.facultyForDomain.set(null);
    this.domainForm.reset();
  }

  confirmAddDomain(): void {
    const facultyToUpdate = this.facultyForDomain();
    if (this.domainForm.invalid || !facultyToUpdate || !facultyToUpdate._id) return;

    const newDomain = this.domainForm.value.newDomain.trim();
    
    this.facultyService.addDomain(facultyToUpdate._id, [newDomain]).subscribe({
      next: () => {
        this.closeDomainModal();
      },
      error: (err) => {
        this.domainError.set(err.error?.message || 'Greška pri dodavanju domena.');
      }
    });
  }

  openDeleteModal(faculty: Faculty): void {
    this.facultyToDelete.set(faculty);
    this.showDeleteModal.set(true);
    this.deleteError.set('');
    this.deleteConfirmForm.reset();
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.facultyToDelete.set(null);
    this.deleteConfirmForm.reset();
  }

  confirmDelete(): void {
    const faculty = this.facultyToDelete();
    const admin = this.authService.user();
    if (this.deleteConfirmForm.invalid || !faculty || !faculty._id || !admin) return;

    const password = this.deleteConfirmForm.value.password;

    this.facultyService.deleteFaculty(admin.email, password, faculty._id).subscribe({
      next: () => {
        this.loadFaculties();
        this.closeDeleteModal();
      },
      error: (err) => {
        this.deleteError.set(err.error?.message || 'Pogrešna lozinka ili greška pri brisanju.');
      }
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/welcome']);
  }
}
