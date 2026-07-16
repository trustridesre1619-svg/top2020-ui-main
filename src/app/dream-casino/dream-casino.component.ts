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
declare var bootstrap: any;
declare var $: any;

@Component({
  selector: 'app-dream-casino',
  templateUrl: './dream-casino.component.html',
  styleUrls: ['./dream-casino.component.scss'],
  standalone: true,
  imports: [CommonModule, NgArrayPipesModule, CarouselModule, HeaderComponent, SafeUrlPipe, DetailComponent, RouterLink, RouterLinkActive],
})
export class DreamCasinoComponent implements OnInit {
  data: any = [];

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

  platform = '';
  navbarfixed: boolean = false;

  constructor(private api: ApiService, private route: ActivatedRoute) {
    this.route.queryParams.subscribe({
      next: rs => {
        this.platform = rs['product'] || '';
      },
    });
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

  ngOnInit(): void {
    this.api.get('dream/gameList').subscribe({
      next: (res: any) => {
        const d = res.data.map((el: any) => {
          if (!el.hasOwnProperty('product')) {
            el.product = el.sub_provider_name;
          }

          return el;
        });

        this.data = this.groupByCategory(d);
      },
    });
  }

  groupByCategory(games: any[]) {
    const grouped: any = {};

    games.forEach(game => {
      const category = game.category;
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(game);
    });

    return Object.entries(grouped).map(([category, data]) => ({
      label: category,
      data: data,
    }));
  }
}
