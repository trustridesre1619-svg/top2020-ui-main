import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-wallet-home',
  standalone: true,
  imports: [CommonModule, RouterLink,HeaderComponent,SidebarComponent,FooterComponent],
  templateUrl: './wallet-home.component.html',
  styleUrls: ['./wallet-home.component.scss'],
})
export class WalletHomeComponent {}
