import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UAParser } from 'ua-parser-js';
import { ApiService } from '../_service/api.service';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { SidebarComponent } from '../sidebar/sidebar.component';

declare var bootstrap: any;
declare var $: any;

@Component({
  selector: 'app-sidebar-poker-url',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, ReactiveFormsModule, FooterComponent, SafeUrlPipe, RouterLink],
  templateUrl: './sidebar-poker-url.component.html',
  styleUrl: './sidebar-poker-url.component.scss',
})
export class SidebarPokerUrlComponent implements OnInit {
  token: any;
  pokerUrl: any;
  mobileUrl: any;
  desktopUrl: any;
  url: any;
  platform = '';
  gameList: any = [];
  parser: any;
  isMobile: any;
  constructor(public api: ApiService) {
    this.parser = new UAParser();
    this.isMobile = this.parser.getDevice().type == 'mobile';
    this.api.get('poker/getPokerGameList').subscribe((rs: any) => {
      this.gameList = rs.data;
    });
  }

  getGame(code: any) {
    let params = new HttpParams();
    params = params.set('gameCode', code);
    this.api.get('poker/getGameUrl', { params }).subscribe({
      next: (res: any) => {
        this.mobileUrl = encodeURI(res.mobileUrl);
        this.desktopUrl = encodeURI(res.desktopUrl);

        if (this.isMobile) {
          this.pokerUrl = this.mobileUrl;
          window.open(this.pokerUrl, '_blank');
        } else {
          this.pokerUrl = this.desktopUrl;
          window.open(this.pokerUrl, '_blank');
        }
      },
    });
  }

  ngOnInit(): void {}
}
