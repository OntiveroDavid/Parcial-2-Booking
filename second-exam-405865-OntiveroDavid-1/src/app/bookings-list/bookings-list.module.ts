import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookingsListComponent } from './bookings-list.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: BookingsListComponent }])
  ],
  declarations: []
})
export class BookingsListModule { }
