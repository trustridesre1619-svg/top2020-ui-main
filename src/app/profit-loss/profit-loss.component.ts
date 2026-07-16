import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { PaginationInstance } from 'ngx-pagination';

import { CommonModule } from '@angular/common';
import { SubSink } from 'subsink';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
declare var $: any;

@Component({
  selector: 'app-profit-loss',
  templateUrl: './profit-loss.component.html',
  styleUrls: ['./profit-loss.component.css'],
  standalone: true,
  imports: [CommonModule, FooterComponent, HeaderComponent, SidebarComponent, NgxPaginationModule, FormsModule, RouterLink],
})
export class ProfitLossComponent implements OnInit {
  profits: any = [];
  sports: any = [];
  sportList: any = [];
  private subs = new SubSink();
  pagination: PaginationInstance = {
    currentPage: 1,
    itemsPerPage: 10,
  };

  pages: any = {
    sport_id: 0,
    page: '1',
    totalItems: '',
    itemsPerPage: '',
    from: '',
    start_date: moment().subtract(10, 'days').format('YYYY-MM-DD'),
    start_time: '00:00',
    end_date: moment().format('YYYY-MM-DD'),
    end_time: '23:00',
    mode: 'SPORTS',
  };
  base = 'profitloss';
  currentId: any;
  sportProfit: any = [];
  casinoProfit: any = [];
  isCasino: boolean = false;
  data: any = [];
  sportName = 'Cricket';
  user: any;

  constructor(public api: ApiService, private loaderService: LoaderService) {
    this.subs.sink = this.api.sports.subscribe({ next: value => (this.sportList = value) });
    this.user = this.api.user.value;
  }

  ngOnInit(): void {
    this.getProfits();
  }

  getProfits(page: any = 1) {
    this.data = [];
    this.sportName = this.getSportName(this.pages.sport_id);
    let data = {
      page: page,
      sportId: this.pages.sport_id,
      fromDate: this.pages.start_date,
      toDate: this.pages.end_date,
    };

    this.loaderService.toggle(true);
    this.api.post('profitLoss', data).subscribe({
      next: (res: any) => {
        this.profits = res.data;
        this.pagination.totalItems = res.meta.total;
        this.pagination.currentPage = res.meta.current_page;
        this.pagination.itemsPerPage = res.meta.per_page;
        this.profits.forEach((el: any) => (el.markets = []));
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  innercollapse(data: any, index: any) {
    if (this.profits[index].is_active) {
      this.profits[index].is_active = false;
      const el = $('#A' + data.matchId);
      el.slideToggle();
      return;
    }
    this.loaderService.toggle(true);
    this.api
      .post('profitLossByMatch', {
        matchId: data.matchId,
        sportId: this.pages.sport_id,
        fromDate: this.pages.start_date,
        toDate: this.pages.end_date,
        userId: this.user.mstrid,
      })
      .subscribe({
        next: (res: any) => {
          this.profits[index].innerData = res.data;
          this.profits[index].is_active = !this.profits[index].is_active;
          setTimeout(function () {
            const el = $('#A' + data.matchId);
            el.slideToggle();
            if (el.hasClass('show')) {
              el.removeClass('show');
            } else {
              el.addClass('show');
            }
          }, 500);
          this.loaderService.toggle(false);
        },
        error: () => this.loaderService.toggle(false),
      });
  }

  getTypeData(page: any) {
    if (page) {
      this.profits = [];
      this.pagination.currentPage = page;
      this.pages.page = page;
    }
    this.getProfits(page);
  }

  async viewByMarket(id: any) {
    this.loaderService.toggle(true);
    try {
      const value: any = await this.api.get(this.base + '/' + id).toPromise();
      const m = this.profits.find((el: any) => el.id === id);
      this.currentId = id;
      if (m) {
        m.markets = value.data;
      }
    } finally {
      this.loaderService.toggle(false);
    }
  }

  checkSign(val: any) {
    return Math.sign(val);
  }

  getSportName(id: any) {
    let sp = this.sportList.find((el: any) => el.id == id);
    return sp ? sp.name : 'All';
  }
}
