import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../_service/api.service';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-userhome',
  standalone: true,
  imports: [CommonModule, HeaderComponent, RouterLink, CarouselModule],
  templateUrl: './userhome.component.html',
  styleUrl: './userhome.component.scss',
})
export class UserhomeComponent implements OnInit {
  showDeposit: any;
  banners: any = [];
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    autoplay: true,
    dots: false,
    navSpeed: 700,
    nav: false,
    autoHeight: true,
    navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      740: {
        items: 1,
      },
      940: {
        items: 1,
      },
    },
  };

  constructor(public api: ApiService) {}

  async ngOnInit() {
    await this.api.init();
    this.showDeposit = this.api.showDeposit;
    this.banners = this.api.banners;
  }
}
