import { Component } from '@angular/core';

@Component({
  selector: 'app-maintainance',
  standalone: true,
  imports: [],
  templateUrl: './maintainance.component.html',
  styleUrl: './maintainance.component.scss',
})
export class MaintainanceComponent {
  origin: any;
  constructor() {
    this.origin = location.origin.split('//')[1];
  }
}
