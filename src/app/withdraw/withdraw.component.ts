import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { Socket } from 'ngx-socket-io';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { SocketService } from '../_service/socket.service';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormlyModule } from '@ngx-formly/core';
import { NgArrayPipesModule } from 'ngx-pipes';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-withdraw',
  templateUrl: './withdraw.component.html',
  styleUrls: ['./withdraw.component.scss'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, ReactiveFormsModule, FooterComponent, SafeUrlPipe, NgArrayPipesModule, FormsModule, FormlyModule],
})
export class WithdrawComponent implements OnInit {
  user: any;
  bank_name: any;
  acc_num: any;
  acc_name: any;
  ifsc_code: any;
  amount: any;
  desc: any;
  bankDetails: any;
  enableSubmit = false;
  showError = false;
  errorMsg = '';
  fast_withdraw: any;
  payment = [
    {
      id: 1,
      name: 'Phone Pay',
      isActive: false,
      enabled: false,
      bankId: null,
      image: 'phonepay.png',
    },
    {
      id: 2,
      name: 'Paytm',
      enabled: false,
      bankId: null,
      image: 'PayTM.png',
    },
    {
      id: 3,
      name: 'Gpay',
      enabled: false,
      bankId: null,
      image: 'GPay.png',
    },
    {
      id: 4,
      name: 'IMPS',
      enabled: false,
      bankId: null,
      image: 'imps.png',
    },
    {
      id: 5,
      name: 'Neteller',
      enabled: false,
      bankId: null,
      image: 'Neteller.png',
    },
    {
      id: 6,
      name: 'Bkash MFS',
      enabled: false,
      bankId: null,
      image: 'bkash.png',
    },
    {
      id: 7,
      name: 'Nagad MFS',
      enabled: false,
      bankId: null,
      image: 'NagadMFS.png',
    },
    {
      id: 8,
      name: 'Rocket MFS',
      enabled: false,
      bankId: null,
      image: 'RocketMFS.png',
    },
    {
      id: 9,
      name: 'Bank Transfer',
      enabled: false,
      bankId: null,
      image: 'bank.png',
    },
  ];

  selectedGateway: any;

  form: any = new FormGroup({});
  model: any = {};
  fields: FormlyFieldConfig[] = [];

  settings = {
    fast_withdraw: 0,
    min_deposit: 0,
    max_deposit: 0,
    min_withdraw: 0,
    max_withdraw: 0,
  };
  userBanks: any[] = [];
  selectedBank = '';
  constructor(public api: ApiService, public router: Router, private loaderService: LoaderService, private socketService: SocketService, private socket: Socket) {
    this.user = this.api.user.value;
    this.initSocket();
  }

  ngOnInit(): void {
    this.api.get('userBanks').subscribe({
      next: (res: any) => {
        this.userBanks = res.data;
        this.getBanks();
      },
    });
  }

  initSocket() {
    this.socketService.connect();
    this.socket.emit('room', { name: 'BANK_UPDATE:' + this.api.user.value.dealerId });
    this.socket.on('BANK_UPDATE:' + this.api.user.value.dealerId, (value: any) => {
      this.getBanks();
    });
  }

  getBanks() {
    this.api.post('fastWithdrawShow', { mstrid: this.user.parentId }).subscribe({
      next: (res: any) => {
        this.settings = res.data;
        this.fast_withdraw = res.data.fast_withdraw;
        let limitDescription = 'Min: 1 - Max: 1000000';
        const minWithdraw = this.settings.min_withdraw;
        const maxWithdraw = this.settings.max_withdraw;
        if (minWithdraw > 0 && maxWithdraw > 0) {
          limitDescription = `Min: ${minWithdraw} - Max: ${maxWithdraw}`;
        } else if (minWithdraw > 0) {
          limitDescription = `Min: ${minWithdraw} `;
        } else if (maxWithdraw > 0) {
          limitDescription = `Max: ${maxWithdraw}`;
        }
        this.fields = [
          {
            key: 'payment',
          },
          {
            type: 'input',
            key: 'acc_name',
            className: 'col-12 col-md-4',
            templateOptions: {
              label: 'ACCOUNT NAME',
              required: true,
            },
          },
          {
            type: 'input',
            key: 'acc_num',
            hideExpression: (model: any) => {
              return [4, 9].indexOf(parseInt(model.payment)) < 0;
            },
            className: 'col-12 col-md-4',
            templateOptions: {
              label: 'ACCOUNT NUMBER',
              required: true,
            },
          },
          {
            type: 'input',
            key: 'ifsc_code',
            className: 'col-12 col-md-4',
            hideExpression: (model: any) => {
              return [4, 9].indexOf(parseInt(model.payment)) < 0;
            },
            templateOptions: {
              label: 'IFSC CODE',
              required: true,
            },
          },
          {
            type: 'input',
            key: 'upi',
            className: 'col-12 col-md-4',
            hideExpression: (model: any) => {
              return model.payment == 4 || model.payment == 9;
            },
            templateOptions: {
              label: 'UPI ID/ MOBILE NUMBER',
              required: true,
            },
          },
          {
            className: 'col-12 col-md-4',
            type: 'input',
            key: 'bank_name',
            hideExpression: (model: any) => {
              return [4, 9].indexOf(parseInt(model.payment)) < 0;
            },
            templateOptions: {
              label: 'BANK NAME',
              required: true,
            },
          },
          {
            className: 'col-12 col-md-4',
            type: 'input',
            key: 'branch_name',
            hideExpression: (model: any) => {
              return model.payment != 9;
            },
            templateOptions: {
              label: 'BRANCH NAME',
              required: true,
            },
          },
          {
            type: 'input',
            key: 'amount',
            className: 'col-12 col-md-4',
            templateOptions: {
              label: 'AMOUNT',
              type: 'number',
              required: true,
              min: this.settings.min_withdraw == 0 ? 1 : this.settings.min_withdraw,
              max: this.settings.max_withdraw == 0 ? undefined : this.settings.max_withdraw,
              description: limitDescription,
            },
          },
          {
            className: 'col-12 col-md-4',
            key: 'req_method',
            type: 'radio',
            hideExpression: () => {
              return this.fast_withdraw == 0;
            },
            templateOptions: {
              label: 'Request Method',

              required: true,
              options: [
                { value: 0, label: 'Normal' },
                { value: 1, label: 'Fast' },
              ],
            },
          },
          {
            key: 'fast_withdraw',
          },
        ];
      },
    });

    for (const a of this.payment) {
      a.enabled = false;
      a.bankId = null;
    }

    this.api.post('getBanks', { parentId: this.user.parentId, type: 1 }).subscribe({
      next: (res: any) => {
        for (const a of this.payment) {
          const p = res.data.find((el: any) => el.payment == a.id);
          if (p) {
            a.enabled = true;
            a.bankId = p.id;
          }
        }

        const enabledGateway = this.payment.find(el => el.enabled);
        if (enabledGateway && !this.selectedGateway) {
          this.selectedGateway = enabledGateway;
          this.form.get('payment')?.setValue(this.selectedGateway.id.toString());
        }
      },
    });
  }

  onChange(d: any) {
    this.selectedGateway = d;
    this.form.get('payment')?.setValue(this.selectedGateway.id.toString());
  }

  changeBank() {
    const defaultBank = this.userBanks.find(el => el.id == this.selectedBank);

    this.model = { ...this.model, ...defaultBank, acc_name: defaultBank.account_name, acc_num: defaultBank.account_number };
  }
  onSubmit() {
    if (this.form.valid) {
      if (this.form.value.req_method == 1) {
        this.form.value.fast_withdraw = this.fast_withdraw;
      } else {
        this.form.value.fast_withdraw = 0;
        this.form.value.req_method = 0;
      }
      const data = {
        ...this.form.value,
        acc_type: this.selectedGateway.bankId.toString(),
      };
      this.loaderService.toggle(true);

      this.api.post('withdraw', data).subscribe({
        next: (res: any) => {
          if (res.status) {
            this.router.navigate(['/request']).then();
          }
          this.loaderService.toggle(false);
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }
}
