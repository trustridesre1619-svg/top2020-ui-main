import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_service/api.service';
import { FooterComponent } from 'src/app/footer/footer.component';
import { HeaderComponent } from 'src/app/header/header.component';
import { SafeUrlPipe } from 'src/app/safe-url.pipe';
import { SidebarComponent } from 'src/app/sidebar/sidebar.component';
import * as UAParser from 'ua-parser-js';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent, SidebarComponent, SafeUrlPipe],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.scss',
})
export class DetailComponent {
  token: any;
  pokerUrl: any;
  mobileUrl: any;
  desktopUrl: any;
  url: any;
  platform = '';
  gameList: any = [];
  parser: any;
  isMobile: any;
  code: any;

  constructor(private api: ApiService, private activatedRoute: ActivatedRoute) {
    this.parser = new UAParser();
    this.isMobile = this.parser.getDevice().type == 'mobile';
    this.activatedRoute.params.subscribe({
      next: (params: any) => {
        this.code = params.id;
        this.getGame();
      },
    });
  }

  getGame() {
    let params = new HttpParams();
    params = params.set('gameCode', this.code);
    console.log(params);
    this.api.get('poker/getGameUrl', { params }).subscribe({
      next: (res: any) => {
        this.mobileUrl = encodeURI(res.mobileUrl);
        this.desktopUrl = encodeURI(res.desktopUrl);

        if (this.isMobile) {
          this.pokerUrl = this.mobileUrl;
        } else {
          this.pokerUrl = this.desktopUrl;
        }
      },
    });
  }
}
