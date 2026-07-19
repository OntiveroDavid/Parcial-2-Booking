import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Booking, Venue } from '../models/interfaces';
import { BookingService } from '../services/booking.service';

@Component({
  selector: 'app-bookings-list',
  templateUrl: './bookings-list.component.html',
  styles: [`
    .badge { text-transform: capitalize; }
  `],
  imports: [CurrencyPipe, FormsModule, CommonModule, ReactiveFormsModule],
  standalone: true
})
export class BookingsListComponent implements OnInit  {
  searchTerm: string = '';
  filteredBookings: Booking[] = [];
  bookings: Booking[] = [];
  venues: Venue[] = [];

  constructor(private bookingService: BookingService) {}

  ngOnInit() {
    this.loadBookings();
    this.loadVenues();
  }

  getStatusBadgeClass(status?: string): string {
    switch (status) {
      case 'confirmed':
        return 'badge bg-success';
      case 'pending':
        return 'badge bg-warning text-dark';
      case 'cancelled':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  private loadBookings() {
    this.bookingService.getBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.filterBookings(); 
      },
      error: (error) => {
        console.error('Error loading bookings:', error);
      }
    });
  }

  private loadVenues() {
    this.bookingService.getVenues().subscribe({
      next: (venues) => {
        this.venues = venues;
      },
      error: (error) => {
        console.error('Error loading venues:', error);
      }
    });
  }

  filterBookings() {
    if (!this.searchTerm) {
      this.filteredBookings = this.bookings;
      return;
    }

    const term = this.searchTerm.toLowerCase().trim();
    this.filteredBookings = this.bookings.filter(booking => 
      booking.companyName?.toLowerCase().includes(term) || booking.bookingCode?.toLowerCase().includes(term)
    );
  }

  getVenueName(venueId: string): string {
    return this.venues.find(v => v.id === venueId)?.name || '';
  }
}
