import { HttpParams } from '@angular/common/http';
import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-login-history',
  templateUrl: './login-history.component.html',
  styleUrls: ['./login-history.component.scss'],
  standalone: true,
  imports: [CommonModule, NgxPaginationModule, HeaderComponent, FormsModule],
})
export class LoginHistoryComponent {
  data: any = [];
  page = 1;
  totalPages = 0;
  itemsPerPage = 1;

  constructor(private http: ApiService, private loaderService: LoaderService) {
    this.init();
  }

  ngOnInit(): void {}

  init(page = 1) {
    let params = new HttpParams();
    params = params.set('page', this.page);
    this.page = page;
    this.loaderService.toggle(true);
    this.http.get('/loginHistory', { params }).subscribe({
      next: (value: any) => {
        this.loaderService.toggle(false);
        this.totalPages = value.meta.total;
        this.itemsPerPage = value.meta.per_page;
        this.data = value.data;
      },
    });
  }
}
