import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-main',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './login-main.component.html',
  styleUrl: './login-main.component.scss',
})
export class LoginMainComponent {}
