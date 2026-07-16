import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { ApiService } from '../_service/api.service';

import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { NgArrayPipesModule } from 'ngx-pipes';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { DetailComponent } from './detail/detail.component';
import { LoaderService } from '../_service/loader.service';
import { NgxPaginationModule } from 'ngx-pagination';
import { HttpParams } from '@angular/common/http';
import { UAParser } from 'ua-parser-js';
declare var $: any;

@Component({
  selector: 'app-gamehub-casino',
  templateUrl: './gamehub-casino.component.html',
  styleUrls: ['./gamehub-casino.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    NgArrayPipesModule,
    CarouselModule,
    FooterComponent,
    SidebarComponent,
    HeaderComponent,
    SafeUrlPipe,
    DetailComponent,
    RouterLink,
    RouterLinkActive,
    NgxPaginationModule,
  ],
})
export class GamehubCasinoComponent implements OnInit {
  data: any = [];
  categories: any = [];
  page = 1;
  totalPages = 0;
  itemsPerPage = 1;
  // owl corousel
  customOptions: OwlOptions = {
    loop: false,
    slideBy: 'page',
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    autoplay: true,
    dots: true,
    navSpeed: 700,
    nav: false,
    navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      767: {
        items: 2,
      },
      992: {
        items: 3,
      },
    },
  };
  slides = [
    { id: 1, img: 'assets/img/casino-banner/1.png' },
    { id: 2, img: 'assets/img/casino-banner/2.png' },
    { id: 3, img: 'assets/img/casino-banner/3.png' },
    { id: 4, img: 'assets/img/casino-banner/4.png' },
    { id: 5, img: 'assets/img/casino-banner/5.png' },
    { id: 6, img: 'assets/img/casino-banner/6.png' },
    { id: 7, img: 'assets/img/casino-banner/7.png' },
    { id: 8, img: 'assets/img/casino-banner/8.png' },
    { id: 9, img: 'assets/img/casino-banner/9.png' },
  ];
  // owl code end

  type = '';
  navbarfixed: boolean = false;

  constructor(private api: ApiService, private route: ActivatedRoute, private loader: LoaderService) {
    this.init();
  }

  ngAfterViewInit() {
    // new bootstrap.Modal('#warningDreamCasino', {
    //   keyboard: false,
    // }).show();
  }

  onSubmit() {
    $('.modal-backdrop').css('display', 'none');
  }

  @HostListener('window:scroll', ['$event']) onscroll() {
    if (window.scrollY > 210) {
      this.navbarfixed = true;
    } else {
      this.navbarfixed = false;
    }
  }

  ngOnInit(): void {}

  async init(page = 1) {
    const parser = new UAParser();
    let params = new HttpParams();

    params = params.set('page', page);
    params = params.set('type', this.type);
    params = params.set('mobile', parser.getDevice().type == 'mobile' ? 1 : 0);
    this.page = page;
    this.loader.toggle(true);
    this.api.get('gamehub/gameList', { params }).subscribe({
      next: (value: any) => {
        const data = value.data;
        this.categories = value.categories;
        this.totalPages = data.meta.total;
        this.itemsPerPage = data.meta.per_page;
        this.data = data.data;
        this.loader.toggle(false);
      },
      error: () => this.loader.toggle(true),
    });
  }
}
