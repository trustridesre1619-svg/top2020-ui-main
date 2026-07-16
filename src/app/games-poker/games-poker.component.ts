import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
@Component({
  selector: 'app-games-poker',
  templateUrl: './games-poker.component.html',
  styleUrls: ['./games-poker.component.scss'],
  standalone: true,
  imports: [CommonModule, FooterComponent, SidebarComponent, HeaderComponent],
})
export class GamesPokerComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
