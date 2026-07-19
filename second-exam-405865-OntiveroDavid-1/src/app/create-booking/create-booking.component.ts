import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { BookingService } from '../services/booking.service';
import { Booking, Service, Venue } from '../models/interfaces';
import { catchError, map, Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-create-booking',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './create-booking.component.html',
  styleUrl: './create-booking.component.css'
})
export class CreateBookingComponent {
  bookingForm!: FormGroup;
  services: Service[] = [];
  venues: Venue[] = [];
  saving = false;
  errorMessage = '';
  successMessage = '';
  isSubmitting = false;

  constructor(private fb: FormBuilder, private bookingService: BookingService, private http: HttpClient) {
    this.initForm();
  }

  ngOnInit() {
    this.bookingService.getServices().subscribe(services => {
      this.services = services;
    });

    this.bookingService.getVenues().subscribe(venues => {
      this.venues = venues;
    });
  }

  get servicesArray() {
    return this.bookingForm.get('services') as FormArray;
  }

  private initForm(): void {
    this.bookingForm = this.fb.group({
      companyData: this.fb.group({
        companyName: ['', [Validators.required, Validators.minLength(5)]],
        companyEmail: ['', [Validators.required, Validators.email]],
        companyPhone: ['', [Validators.required, this.validatePhone]]
      }),
      eventData: this.fb.group({
        venueId: ['', [Validators.required]],
        eventDate: ['', [Validators.required, this.validateEventDate]],
        startTime: ['', Validators.required],
        endTime: ['', Validators.required],
        totalPeople: ['', [Validators.required, Validators.min(1)]]
      }, { validators: this.validateTimeRange }),
      services: this.fb.array([])
    });

    this.bookingForm.get('eventData.eventDate')?.valueChanges.subscribe(() => {
      this.bookingForm.get('eventData.venueId')?.updateValueAndValidity();
    });
  }

  onProductSelect(index: number) {
    const serviceForm = this.servicesArray.at(index);
    const selectedService = this.services.find(s => s.id === serviceForm.get('serviceId')?.value);
    
    if (selectedService) {
      serviceForm.patchValue({
        pricePerPerson: selectedService.pricePerPerson,
      });
    }
  }

  addService() {
    const serviceForm = this.fb.group({
      serviceId: ['', Validators.required],
      quantity: ['', [Validators.required, Validators.min(10)]],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      pricePerPerson: [0]
    });

    this.servicesArray.push(serviceForm);
  }
  
  public checkAvailability(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const venueId = control.value;
      const date = this.bookingForm?.get('eventData.eventDate')?.value;

      if (!venueId || !date) {
        return of(null);
      }

      return this.bookingService.checkAvailability(venueId, date).pipe(
        map(result => !result.available ? { unavailable: result.message } : null),
        catchError(() => of({ serverError: 'Error al verificar disponibilidad' }))
      );
    };
  }

  private generateBookingCode(companyName: string): string {
    const prefix = companyName.substring(0, 3).toUpperCase();
    const date = new Date();
    const dateStr = date.getDate().toString().padStart(2, '0') + 
                    (date.getMonth() + 1).toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}${dateStr}${random}`;
  }

  private validatePhone(control: AbstractControl) {
    const phone = control.value;
    if (!phone) return null;

    const phonePattern = /^(\+54\s?)?\d{2,3}[\s-]?\d{3,4}[\s-]?\d{4}$/;
    return phonePattern.test(phone) ? null : { invalidPhone: true };
  }

  private validateEventDate(control: AbstractControl) {
    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate < today ? { pastDate: true } : null;
  }

  private validateTimeRange(group: AbstractControl) {
    const start = group.get('startTime')?.value;
    const end = group.get('endTime')?.value;

    if (start && end && start >= end) {
      return { invalidTimeRange: true };
    }
    return null;
  }

  onSubmit() {
    if (this.bookingForm.valid) {
      this.isSubmitting = true;

      const booking = {
        ...this.bookingForm.value.companyData,
        ...this.bookingForm.value.eventData,
        services: this.bookingForm.value.services,
        bookingCode: this.generateBookingCode(this.bookingForm.value.companyData.companyName),
        totalAmount: this.calculateTotalAmount(),
        status: 'pending',
        createdAt: new Date()
      };

      this.bookingService.createBooking(booking).subscribe({
        next: () => {
          alert('Reserva creada exitosamente');
          this.bookingForm.reset();
        },
        error: () => {
          alert('Error al crear la reserva');
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    }
  }

  calculateServicePrice(index: number) {
    const serviceForm = this.servicesArray.at(index);
    const serviceId = serviceForm.get('serviceId')?.value;
    const quantity = serviceForm.get('quantity')?.value;
    
    const service = this.services.find(s => s.id === serviceId);
    if (service && quantity) {
      const price = service.pricePerPerson * quantity;
      serviceForm.patchValue({ pricePerPerson: price });
    }
  }

  public getSubtotal(): number {
    return this.servicesArray.controls.reduce((total, service) => {
      return total + (service.get('pricePerPerson')?.value || 0);
    }, 0);
  }

  public calculateTotalAmount(): number {
    const subtotal = this.getSubtotal();
    const totalPeople = this.bookingForm.get('eventData.totalPeople')?.value;
    return totalPeople > 100 ? subtotal * 0.85 : subtotal;
  }
}