import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Booking, Service, Venue } from '../models/interfaces';
import { map, Observable } from 'rxjs';
import { environment } from '../models/environment';

interface AvailabilityResponse {
  id: string;
  venueId: string;
  date: string;
  available: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  constructor(private http: HttpClient) {
  }

  private bookingsUrl = 'http://localhost:3000/bookings';
  private venuesUrl = 'http://localhost:3000/venues';
  private servicesUrl = 'http://localhost:3000/services';

  // getBookings(): Observable<Booking[]> {
  //   return this.http.get<Booking[]>(environment.apiBookings)
  // }

  // getVenues(): Observable<Venue[]> {
  //   return this.http.get<Venue[]>(environment.apiVenues)
  // }

  // getServices(): Observable<Service[]> {
  //   return this.http.get<Service[]>(environment.apiServices)
  // }

  // createBooking(booking: Booking): Observable<Booking> {
  //   return this.http.post<Booking>(environment.apiBookings, booking)
  // }

  getBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.bookingsUrl)
  }

  getVenues(): Observable<Venue[]> {
    return this.http.get<Venue[]>(this.venuesUrl)
  }

  getServices(): Observable<Service[]> {
    return this.http.get<Service[]>(this.servicesUrl)
  }

  createBooking(booking: Booking): Observable<Booking> {
    return this.http.post<Booking>(this.bookingsUrl, booking)
  }

  checkAvailability(venueId: string, date: string): Observable<{available: boolean, message: string | null}> {
    return this.http.get<AvailabilityResponse[]>(`${environment.apiAvailability}`)
      .pipe(
        map((availabilities: AvailabilityResponse[]) => {
          const found = availabilities.find(a => 
            a.venueId === venueId && a.date === date
          );
          return {
            available: found ? found.available : true,
            message: found?.available === false ? 
              'Lugar no disponible para la fecha seleccionada' : null
          };
        })
      );
  }

}
