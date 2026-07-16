import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { PaginationInstance } from 'ngx-pagination';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';

import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-account-statement',
  templateUrl: './account-statement.component.html',
  styleUrls: ['./account-statement.component.css'],
  standalone: true,
  imports: [CommonModule, RouterLink, FooterComponent, HeaderComponent, NgxPaginationModule, FormsModule],
})
export class AccountStatementComponent implements OnInit {
  data: any = [];
  pagination: PaginationInstance = {
    currentPage: 1,
    itemsPerPage: 50,
  };
  openingBalance = 0;
  params: any = {
    type: '1',
    from_date: moment().subtract(60, 'days').format('YYYY-MM-DD'),
    to_date: moment().format('YYYY-MM-DD'),
  };
  showFilter = false;

  constructor(public api: ApiService, private loaderService: LoaderService, private router: Router) {}

  ngOnInit(): void {
    if (this.router.url.endsWith('/ledger')) {
      this.params.type = '1';
      this.params.from_date = moment().subtract(60, 'days').format('YYYY-MM-DD');
      this.showFilter = false;
      this.ledger()
    } else {
      this.params.type = 'all';
      this.params.from_date = moment().subtract(10, 'days').format('YYYY-MM-DD');
      this.showFilter = true;
      this.init();
    }
  }

  init(page: any = 1) {
    this.loaderService.toggle(true);
    let params = new HttpParams();
    params = params.set('page', page);
    params = params.set('type', this.params.type);
    params = params.set('from_date', this.params.from_date);
    params = params.set('to_date', this.params.to_date);

    this.api.get('accountStatement', { params }).subscribe({
      next: (res: any) => {
        this.data = res.data;
        this.pagination.totalItems = res.meta.total;
        this.pagination.currentPage = res.meta.current_page;
        this.pagination.itemsPerPage = res.meta.per_page;
        this.openingBalance = res.openingBalance;
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  ledger(page: any = 1) {
    this.loaderService.toggle(true);
    let params = new HttpParams();
    params = params.set('page', page);

    this.api.get('ledger', { params }).subscribe({
      next: (res: any) => {
        this.data = res.data;
        this.pagination.totalItems = res.meta.total;
        this.pagination.currentPage = res.meta.current_page;
        this.pagination.itemsPerPage = res.meta.per_page;
        this.openingBalance = 0;
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }
}
