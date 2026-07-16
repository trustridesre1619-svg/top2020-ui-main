import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import * as moment from 'moment/moment';
import { ApiService } from '../_service/api.service';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

declare var $: any;

@Component({
  selector: 'app-request',
  templateUrl: './request.component.html',
  styleUrls: ['./request.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, HeaderComponent, FooterComponent, NgxPaginationModule, ReactiveFormsModule],
})
export class RequestComponent implements OnInit {
  user: any;
  req_data: any = [];
  view_req: any;
  view_img: any;
  req_data_meta: any = [];
  filterForm = new FormGroup({
    from_date: new FormControl(moment().format('YYYY-MM-DD')),
    to_date: new FormControl(moment().format('YYYY-MM-DD')),
  });
  payment = [
    {
      id: 1,
      name: 'Phone Pay',
    },
    {
      id: 2,
      name: 'Paytm',
    },
    {
      id: 3,
      name: 'Gpay',
    },
    {
      id: 4,
      name: 'IMPS',
    },
    {
      id: 5,
      name: 'Neteller',
    },
    {
      id: 6,
      name: 'Bkash MFS',
    },
    {
      id: 7,
      name: 'Nagad MFS',
    },
    {
      id: 8,
      name: 'Rocket MFS ',
    },
    {
      id: 9,
      name: 'Bank Transfer',
    },
  ];
  dateFilter = 'today';

  constructor(public api: ApiService, public router: Router) {
    this.user = this.api.user.value;
    this.getRequest(1);
  }

  getRequest(page: number) {
    let params = new HttpParams();
    params = params.set('page', page);

    this.api.post('getRequest', this.filterForm.value, { params }).subscribe({
      next: (res: any) => {
        this.req_data = res.data.data.map((el: any) => {
          el.bank_details = JSON.parse(el.bank_details);
          return el;
        });

        this.req_data_meta = res.data.meta;
      },
    });
  }

  onTableDataChange(data: any) {
    this.getRequest(data);
  }

  view(data: any) {
    $('#viewModal').modal('show');
    this.view_req = data;
  }

  img(data: any) {
    $('#viewImg').modal('show');
    this.view_img = data.screen_shots;
  }

  ngOnInit(): void {}

  filterModel() {
    $('#filterModel').slideToggle();
  }

  amountCal(d: any) {
    if (d.req_method == 1) {
      return Number(d.req_amount) - (Number(d.fast_withdraw) * Number(d.req_amount)) / 100;
    } else {
      return d.req_amount;
    }
  }

  setDate() {
    const f = this.filterForm.get('from_date');
    const t = this.filterForm.get('to_date');

    let fValue = moment();
    let tValue = moment();
    if (this.dateFilter == 'yesterday') {
      fValue = fValue.add(-1, 'day');
    } else if (this.dateFilter == '7_day') {
      fValue = fValue.add(-7, 'day');
    } else if (this.dateFilter == '30_day') {
      fValue = fValue.add(-30, 'day');
    }

    f?.setValue(fValue.format('YYYY-MM-DD'));
    t?.setValue(tValue.format('YYYY-MM-DD'));

    this.getRequest(1);
  }
}
