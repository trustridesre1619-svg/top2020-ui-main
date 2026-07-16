import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { ApiService } from '../_service/api.service';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule, FooterComponent, HeaderComponent, SidebarComponent, NgxPaginationModule, FormsModule],
  templateUrl: './results.component.html',
  styleUrl: './results.component.scss',
})
export class ResultsComponent {
  data: any = [];
  sportData: any = [];
  newDate = '';
  sportId: any = 4;
  page = 1;
  totalPages = 0;
  itemsPerPage = 70;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get('sports').subscribe({
      next: (rs: any) => {
        this.sportData = rs.data;
        this.sportData = this.sportData.filter((el: any) => {
          if (!(el.id == 77 || el.id == 1233 || el.id == 1234 || el.id == 1235)) return el;
        });
      },
    });
    this.result();
  }

  result(page = 1) {
    let params = new HttpParams();
    params = params.set('sport_id', this.sportId);
    params = params.set('date', this.newDate);
    params = params.set('page', page);
    this.page = page;
    this.api.get('results', { params }).subscribe({
      next: (rs: any) => {
        this.data = rs.data;
        this.totalPages = rs.meta.total;
        this.itemsPerPage = rs.meta.per_page;
      },
    });
  }

  getDate(e: any) {
    this.newDate = e.target.value;
  }
  getSportId(id: any) {
    this.sportId = id;
    this.newDate = '';
    this.result();
  }
}
