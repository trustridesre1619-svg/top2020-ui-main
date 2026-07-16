import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-king-casino',
  templateUrl: './king-casino.component.html',
  styleUrls: ['./king-casino.component.scss'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, FooterComponent, SafeUrlPipe],
})
export class KingCasinoComponent {
  url: any;

  constructor() {
    let token: any = sessionStorage.getItem('token');
    if (token) {
      token = token.replace('auth:', 'AUTHCOLON');
      token = token.replaceAll('|', 'PIPE');
      this.url = encodeURI(`https://casinolive8.io/${token}/${1237}`);
    }
  }
}
