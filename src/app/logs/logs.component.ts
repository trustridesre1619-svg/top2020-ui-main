import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { HttpParams } from '@angular/common/http';
import { HeaderComponent } from '../header/header.component';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule, PaginationInstance } from 'ngx-pagination';

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent, FormsModule, NgxPaginationModule],
  templateUrl: './logs.component.html',
  styleUrl: './logs.component.scss',
})
export class LogsComponent {
  logs: any = [];
  page = 1;
  totalPages = 0;
  itemsPerPage = 1;

  constructor(public api: ApiService, private loaderService: LoaderService) {
    this.getLogs();
  }

  getLogs(page: any = 1) {
    let params = new HttpParams();
    this.page = page;
    params = params.set('page', this.page);

    this.loaderService.toggle(true);

    this.api.get('logs', { params }).subscribe({
      next: (res: any) => {
        this.loaderService.toggle(false);
        this.totalPages = res.total;
        this.itemsPerPage = res.pageSize;
        this.logs = res.data;
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }
}
