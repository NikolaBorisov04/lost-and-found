import { Component, inject, OnInit, signal, WritableSignal, Signal, afterNextRender, viewChild, ElementRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FacultyService, Faculty } from '../../core/services/faculty.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService, User as AuthUser } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-faculty-management',
  standalone: true,
  imports: [ReactiveFormsModule, HeaderComponent, SidebarComponent, FooterComponent, TranslatePipe],
  templateUrl: './faculty-management.component.html',
  styleUrl: './faculty-management.component.scss'
})
export class FacultyManagementComponent implements OnInit {
  private facultyService = inject(FacultyService);
  public authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private ngZone = inject(NgZone);

  faculties: Signal<Faculty[]> = this.facultyService.faculties;
  errorMessage: WritableSignal<string> = signal('');
  showAddForm: WritableSignal<boolean> = signal(false);
  facultyForm: FormGroup;
  currentUser: Signal<AuthUser | null> = this.authService.user;

  // Leaflet map
  mapContainer = viewChild<ElementRef>('mapContainer');
  private leafletMap: any;
  private leafletMarker: any;
  private L: any;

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
      allowedDomains: ['', [Validators.required, Validators.pattern(/^[a-z0-9.-]+\.[a-z]{2,}$/)]]
    });

    this.deleteConfirmForm = this.fb.group({
      password: ['', Validators.required]
    });

    this.domainForm = this.fb.group({
      newDomain: ['', [Validators.required, Validators.pattern(/^[a-z0-9.-]+\.[a-z]{2,}$/)]]
    });

    afterNextRender(async () => {
      this.L = await import('leaflet');
      const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
      const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';
      const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';

      this.L.Marker.prototype.options.icon = this.L.icon({
        iconUrl,
        shadowUrl,
        iconRetinaUrl,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        tooltipAnchor: [16, -28],
        shadowSize: [41, 41]
      });
    });
  }

  ngOnInit(): void {
    this.loadFaculties();
  }

  loadFaculties(): void {
    this.facultyService.getAllFaculties().subscribe({
      error: (err) => {
        this.errorMessage.set('faculty-loading-err');
      }
    });
  }

  initMap(): void {
    const container = this.mapContainer()?.nativeElement;
    if (!container) return;

    // Centriramo na Srbiju
    this.leafletMap = this.L.map(container).setView([44, 21], 6);

    this.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.leafletMap);

    this.leafletMarker = this.L.marker([44.0165, 21.0059], { draggable: true }).addTo(this.leafletMap);

    this.leafletMap.on('click', (e: any) => {
      const latlng = e.latlng;
      this.ngZone.run(() => {
        this.leafletMarker.setLatLng(latlng);
        this.reverseGeocode(latlng.lat, latlng.lng);
      });
    });

    this.leafletMarker.on('dragend', (e: any) => {
      const latlng = this.leafletMarker.getLatLng();
      this.ngZone.run(() => {
        this.reverseGeocode(latlng.lat, latlng.lng);
      });
    });
  }

  reverseGeocode(lat: number, lng: number): void {
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`)
      .then(res => res.json())
      .then((data) => {
        this.ngZone.run(() => {
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.municipality || '';
            const road = data.address.road || '';
            const houseNumber = data.address.house_number || '';
            const address = road ? (houseNumber ? `${road} ${houseNumber}` : road) : '';

            this.facultyForm.patchValue({
              city: city,
              address: address
            });
            this.facultyForm.markAsDirty();
            this.facultyForm.updateValueAndValidity();
          }
        });
      })
      .catch((err) => {
        console.error('Greška pri reverse geocoding-u:', err);
      });
  }

  geocodeAddress(): void {
    const city = this.facultyForm.get('city')?.value;
    const address = this.facultyForm.get('address')?.value;
    if (!city && !address) return;

    const query = [address, city].filter(Boolean).join(', ');
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`)
      .then(res => res.json())
      .then((data: any[]) => {
        this.ngZone.run(() => {
          if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            if (this.leafletMap && this.leafletMarker) {
              const latlng = [lat, lon];
              this.leafletMap.setView(latlng, 16);
              this.leafletMarker.setLatLng(latlng);
            }
          }
        });
      })
      .catch((err) => {
        console.error('Greška pri geocoding-u:', err);
      });
  }

  toggleAddForm(): void {
    this.showAddForm.update(v => !v);
    if (!this.showAddForm()) {
      this.facultyForm.reset();
      if (this.leafletMap && this.leafletMarker) {
        this.leafletMap.setView([44.0165, 21.0059], 7);
        this.leafletMarker.setLatLng([44.0165, 21.0059]);
      }
    } else {
      setTimeout(() => {
        if (this.L && !this.leafletMap) {
          this.initMap();
        } else if (this.leafletMap) {
          this.leafletMap.invalidateSize();
          this.leafletMap.setView([44.0165, 21.0059], 7);
          this.leafletMarker.setLatLng([44.0165, 21.0059]);
        }
      }, 100);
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
