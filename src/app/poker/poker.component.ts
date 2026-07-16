import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../_service/api.service';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { UAParser } from 'ua-parser-js';
@Component({
  selector: 'app-poker',
  templateUrl: './poker.component.html',
  styleUrls: ['./poker.component.scss'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, ReactiveFormsModule, FooterComponent, SafeUrlPipe],
})
export class PokerComponent implements OnInit {
  token: any;
  pokerUrl: any;
  mobileUrl: any;
  desktopUrl: any;
  parser: any;
  data: any;
  isGameEnable = false;

  constructor(public api: ApiService) {
    this.parser = new UAParser();
    const isMobile = this.parser.getDevice().type == 'mobile';
    this.api.get('poker/getUrl').subscribe({
      next: (res: any) => {
        this.mobileUrl = encodeURI(res.mobileUrl);
        this.desktopUrl = encodeURI(res.desktopUrl);

        if (isMobile) {
          this.pokerUrl = this.mobileUrl;
        } else {
          this.pokerUrl = this.desktopUrl;
        }
      },
    });

    // *******************
    this.api.get('poker/getUserCasinoLimit').subscribe((rs: any) => {
      this.data = rs.data;
      const casinoLimit = Number(this.data?.casino_limit);
      const netChips = Number(this.data?.data?.[0]?.NetChips);

      if (casinoLimit == 0) {
        this.isGameEnable = false;
      } else if (isNaN(casinoLimit) || isNaN(netChips)) {
        this.isGameEnable = true;
      } else {
        this.isGameEnable = netChips > -casinoLimit;
      }
    });
  }

  ngOnInit(): void {}
}
