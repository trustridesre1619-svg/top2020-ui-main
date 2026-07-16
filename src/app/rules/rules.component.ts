import { Component } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../_service/api.service';
declare var bootstrap: any;

@Component({
  selector: 'app-rules',
  standalone: true,
  imports: [CommonModule, HeaderComponent, RouterLink],
  templateUrl: './rules.component.html',
  styleUrl: './rules.component.scss',
})
export class RulesComponent {
  domains: any;
  banner: any;

  showWelcome = false;

  constructor(private router: Router, public api: ApiService) {
    this.banner = this.api.domain.login_banner || 'assets/img/welcome.png';

    // ✅ read navigation state
    const nav = this.router.getCurrentNavigation();
    this.showWelcome = !!nav?.extras?.state?.['showWelcomeModal'];
  }

  ngAfterViewInit(): void {
    if (!this.showWelcome) return;

    const modalEl = document.getElementById('welcome');
    if (modalEl) {
      new bootstrap.Modal(modalEl).show();
    }
  }
}
