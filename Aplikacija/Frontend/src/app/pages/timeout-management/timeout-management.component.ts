import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TimeoutService, Timeout } from '../../core/services/timeout.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";

@Component({
  selector: 'app-timeout-management',
  standalone: true,
  imports: [ReactiveFormsModule, HeaderComponent, SidebarComponent, FooterComponent],
  templateUrl: './timeout-management.component.html',
  styleUrl: './timeout-management.component.scss'
})
export class TimeoutManagementComponent implements OnInit {
  private timeoutService = inject(TimeoutService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  timeouts = signal<Timeout[]>([]);
  errorMessage = signal('');
  isAdmin = computed(() => this.authService.user()?.rank === 'admin');
  showAddForm = signal(false);
  timeoutForm: FormGroup;

  constructor() {
    this.timeoutForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.loadTimeouts();
  }

  loadTimeouts(): void {
    this.timeoutService.getAllTimeouts().subscribe({
      next: (response) => {
        this.timeouts.set(response.timeouts || []);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Greška pri učitavanju zabrana.');
      }
    });
  }

  toggleAddForm(): void {
    this.showAddForm.update(v => !v);
    if (!this.showAddForm()) {
      this.timeoutForm.reset();
    }
  }

  onCreateTimeout(): void {
    if (this.timeoutForm.invalid) return;

    this.timeoutService.createTimeout(this.timeoutForm.value.email).subscribe({
      next: () => {
        this.loadTimeouts();
        this.toggleAddForm();
      },
      error: (err) => {
        alert(err.error?.message || 'Greška pri kreiranju tajmauta.');
      }
    });
  }

  onReset(timeout: Timeout): void {
    this.timeoutService.resetTimeout(timeout.email).subscribe({
      next: () => this.loadTimeouts(),
      error: (err) => alert(err.error?.message || 'Greška pri resetovanju tajmauta.')
    });
  }

  onBan(timeout: Timeout): void {
    if (!this.isAdmin()) return;
    this.timeoutService.banUser(timeout.email).subscribe({
      next: () => this.loadTimeouts(),
      error: (err) => alert(err.error?.message || 'Greška pri banovanju korisnika.')
    });
  }

  onUnban(timeout: Timeout): void {
    if (!this.isAdmin()) return;
    this.timeoutService.unbanUser(timeout.email).subscribe({
      next: () => this.loadTimeouts(),
      error: (err) => alert(err.error?.message || 'Greška pri uklanjanju bana.')
    });
  }
}
