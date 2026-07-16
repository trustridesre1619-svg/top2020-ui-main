import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-games-casino',
  templateUrl: './games-casino.component.html',
  styleUrls: ['./games-casino.component.scss'],
  standalone: true,
  imports: [CommonModule, FooterComponent, SidebarComponent, HeaderComponent],
})
export class GamesCasinoComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
