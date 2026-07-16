import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { PaginationInstance } from 'ngx-pagination';
import { SubSink } from 'subsink';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';

import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-bat-history',
  templateUrl: './bat-history.component.html',
  styleUrls: ['./bat-history.component.css'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, NgxPaginationModule, FormsModule],
})
export class BatHistoryComponent implements OnInit {
  bats: any = [];
  pagination: PaginationInstance = {
    currentPage: 1,
    itemsPerPage: 10,
  };
  p1: any = 'pagination';

  batSearch: any = {
    from_date: moment().subtract(10, 'days').format('YYYY-MM-DD'),
    to_date: moment().format('YYYY-MM-DD'),
    page: 1,
    type: 1,
    status: 'M',
    match_id: '',
    market_id: '',
    fancy_id: '',
    sport_id: '4',
  };

  sportList: any = [];
  private subs = new SubSink();
  userData: any;
  showBetHistory: boolean = true;

  constructor(public api: ApiService, private activatedRoute: ActivatedRoute, private loaderService: LoaderService) {
    this.userData = this.api.user.getValue();
    this.activatedRoute.queryParams.subscribe({
      next: (value: any) => {
        this.batSearch.match_id = '';
        this.batSearch.market_id = '';
        this.batSearch.fancy_id = '0';
        this.showBetHistory = true;

        if (value) {
          if (value.hasOwnProperty('marketId')) {
            this.batSearch.market_id = value.marketId;
          }
          if (value.hasOwnProperty('matchId')) {
            this.batSearch.match_id = value.matchId;
          }
          if (value.hasOwnProperty('fancyId')) {
            this.batSearch.fancy_id = value.fancyId;
          }
          if (value.hasOwnProperty('type')) {
            this.showBetHistory = false;
          }

          this.getBats();
        }
      },
    });
    this.subs.sink = this.api.sports.subscribe({ next: value => (this.sportList = value) });
  }

  ngOnInit(): void {
    this.getBats();
  }

  getBats(page: any = 1) {
    if (this.batSearch.match_id !== '' || this.batSearch.market_id !== '' || this.batSearch.fancy_id !== '0') {
      let data = {
        match_id: this.batSearch.match_id,
        market_id: this.batSearch.market_id,
        fancy_id: this.batSearch.fancy_id,
      };
      this.api.post('betHistoryFilter', data).subscribe({
        next: (res: any) => {
          this.bats = res.data.data;

          this.loaderService.toggle(false);
        },
        error: () => this.loaderService.toggle(false),
      });
    } else {
      let data = {
        page_no: page,
        sport_id: this.batSearch.sport_id,
        from_date: this.batSearch.from_date,
        to_date: this.batSearch.to_date,
        bet_type: this.batSearch.status,
        type: this.batSearch.type,
      };

      //this.api.loaderToggle(true);
      this.api.post('betHistory', data).subscribe({
        next: (res: any) => {
          this.bats = res.data.data;
          this.pagination.totalItems = res.data.meta.total;
          this.pagination.currentPage = page;
          this.loaderService.toggle(false);
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  getTypeData(page: any) {
    if (page) {
      this.bats = [];
      this.pagination.totalItems = 0;
      this.pagination.itemsPerPage = 10;
      this.batSearch.page = parseInt(page);
    }
    this.getBats(page);
  }

  record(page: any) {
    if (page != '') {
      this.batSearch.page = page;
      this.getBats();
    }
  }
}
