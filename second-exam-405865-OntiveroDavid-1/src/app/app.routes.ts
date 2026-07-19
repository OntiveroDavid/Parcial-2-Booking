import { Routes } from '@angular/router';
import { CreateBookingComponent } from './create-booking/create-booking.component';
import { BookingsListComponent } from './bookings-list/bookings-list.component';

export const routes: Routes = [
    { 
        path: '', redirectTo: 'create-booking', pathMatch: 'full' 
    },
    { 
        path: 'create-booking',
        loadChildren: () =>
            import('./create-booking/create-booking.module').then((m) => m.CreateBookingModule), 
    },
    { 
        path: 'bookings',
        loadChildren: () =>
            import('./bookings-list/bookings-list.module').then((m) => m.BookingsListModule),
    }
];

