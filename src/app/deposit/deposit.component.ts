import { Clipboard } from '@angular/cdk/clipboard';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Socket } from 'ngx-socket-io';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { SocketService } from '../_service/socket.service';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgArrayPipesModule } from 'ngx-pipes';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { UAParser } from 'ua-parser-js';
import { QrCodeModule } from 'ng-qrcode';
declare var $: any;

@Component({
  selector: 'app-deposit',
  templateUrl: './deposit.component.html',
  styleUrls: ['./deposit.component.css'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, QrCodeModule, SidebarComponent, ReactiveFormsModule, FooterComponent, SafeUrlPipe, NgArrayPipesModule, FormsModule],
})
export class DepositComponent implements OnInit {
  user: any;
  parser: any;
  utr: any = false;
  screenShots: any = true;
  amount: any;
  acc_type: any;
  utrNumber: any;
  desc: any;
  screenShotsFile: any;
  showError: any = false;
  errorMsg: any;
  data: any;
  enableSubmit: any = false;
  payment = [
    {
      id: 1,
      name: 'Phone Pay',
      isActive: false,
      data: [],
      image: 'phonepay.png',
    },
    {
      id: 2,
      name: 'Paytm',
      isActive: false,
      data: [],
      image: 'PayTM.png',
    },
    {
      id: 3,
      name: 'Gpay',
      isActive: false,
      data: [],
      image: 'GPay.png',
    },
    {
      id: 4,
      name: 'IMPS',
      isActive: false,
      data: [],
      image: 'imps.png',
    },
    {
      id: 5,
      name: 'Neteller',
      isActive: false,
      data: [],
      image: 'Neteller.png',
    },
    {
      id: 6,
      name: 'Bkash MFS',
      isActive: false,
      data: [],
      image: 'bkash.png',
    },
    {
      id: 7,
      name: 'Nagad MFS',
      isActive: false,
      data: [],
      image: 'NagadMFS.png',
    },
    {
      id: 8,
      name: 'Rocket MFS',
      isActive: false,
      data: [],
      image: 'RocketMFS.png',
    },
    {
      id: 9,
      name: 'Bank Transfer',
      isActive: false,
      data: [],
      image: 'bank.png',
    },
  ];
  paymentDetails: any = [];
  selectedGateway: any;
  selectedAccount: any;
  file: any;
  settings = {
    fast_withdraw: 0,
    min_deposit: 0,
    max_deposit: 0,
    min_withdraw: 0,
    max_withdraw: 0,
  };
  openedWindow: Window | null = null;
  constructor(
    public api: ApiService,
    private loaderService: LoaderService,
    public router: Router,
    private socketService: SocketService,
    private socket: Socket,
    public clipboard: Clipboard,
    private toasterService: ToastrService
  ) {
    this.parser = new UAParser();
    this.user = this.api.user.getValue();
    this.getBanks();
    this.initSocket();
    this.api.post('fastWithdrawShow', { mstrid: this.user.parentId }).subscribe({
      next: (res: any) => {
        this.settings = res.data;
      },
    });
  }

  ngOnInit(): void {}

  downloadQRCode() {
    let canvas = document.querySelector('canvas');
    let canvasUrl = canvas?.toDataURL();
    let createEl: any = document.createElement('a');
    createEl.href = canvasUrl;
    // This is the name of our downloaded file
    createEl.download = 'download-this-canvas';
    // Click the download button, causing a download, and then remove it
    createEl.click();
    createEl.remove();
  }

  getBanks() {
    this.selectedGateway = undefined;
    this.selectedAccount = undefined;
    this.loaderService.toggle(true);
    this.api.post('getBanks', { parentId: this.user.parentId, type: 0 }).subscribe({
      next: (res: any) => {
        this.payment.forEach((a: any) => {
          a.isActive = false;
          a.data = [];

          res.data.filter((b: any) => {
            if (a.id == b.payment) {
              a.isActive = true;
              this.paymentDetails.push(a);
            }
          });

          a.data = res.data.filter((el: any) => el.payment == a.id);
          if (a.data.length > 0 && a.isActive && !this.selectedGateway) {
            this.selectedGateway = a;
            if (a.data.length > 0) {
              this.selectedAccount = a.data[0];
            }
          }
        });
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  async onChange(v: any) {
    this.selectedGateway = v;
    if (v.data.length > 0) {
      this.selectedAccount = v.data[0];
    }
    this.utr = false;
    this.screenShots = true;
  }

  urtShow(evt: any) {
    const target = evt.target;

    if (target.value == 'utr') {
      this.utr = true;
      this.screenShots = false;
    } else {
      this.utr = false;
      this.screenShots = true;
    }
  }

  checkPass() {
    this.showError = false;
    this.errorMsg = '';

    if (!this.acc_type) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please select account type';
    } else if (!this.amount) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter amount';
    } else if (this.amount <= 0) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter valid amount';
    } else if (this.utr && !this.utrNumber) {
      this.showError = true;
      this.errorMsg = 'Please enter utr number';
    } else if (this.screenShots && !this.screenShotsFile) {
      this.showError = true;
      this.errorMsg = 'Please select screenshot';
    } else if (this.amount < this.settings.min_deposit && this.settings.min_deposit > 0) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter amount greater than ' + this.settings.min_deposit;
    } else if (this.amount > this.settings.max_deposit && this.settings.max_deposit > 0) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter amount less than ' + this.settings.max_deposit;
    }
  }

  onFileSelected(event: any) {
    this.file = event.target.files[0];
  }

  onSubmit() {
    this.checkPass();
    if (!this.showError) {
      const formData = new FormData();

      if (this.utr) {
        formData.append('is_utr', '1');
        formData.append('utr_no', this.utrNumber.toString());
      } else {
        formData.append('is_utr', '0');
        formData.append('screenShotsFile', this.file);
      }

      formData.append('amount', this.amount);
      formData.append('acc_type', this.acc_type);

      this.loaderService.toggle(true);
      this.api.post('deposit', formData).subscribe({
        next: (res: any) => {
          this.loaderService.toggle(false);

          if (res.status) {
            this.router.navigate(['/request']).then();
          }
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  initSocket() {
    this.socketService.connect();
    this.socket.emit('room', { name: 'BANK_UPDATE:' + this.api.user.value.dealerId });
    this.socket.on('BANK_UPDATE:' + this.api.user.value.dealerId, (value: any) => {
      this.getBanks();
    });

    this.socket.emit('room', { name: 'PAYMENT_UPDATE:' + this.api.user.value.mstrid });
    this.socket.on('PAYMENT_UPDATE:' + this.api.user.value.mstrid, (value: any) => {
      if (value.message) {
        this.toasterService.info(value.message);
        if (this.openedWindow) {
          this.openedWindow.close();
        }
      }
    });
  }

  copy(message: any) {
    this.clipboard.copy(message);
    this.toasterService.info('Copied!');
  }

  checkPaymentAmount() {
    this.showError = false;
    this.errorMsg = '';
    if (!this.amount) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Amount is required';
    } else if (this.amount < 200) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter minimum 200 amount';
    } else if (this.amount < this.settings.min_deposit && this.settings.min_deposit > 0) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter amount greater than ' + this.settings.min_deposit;
    } else if (this.amount > this.settings.max_deposit && this.settings.max_deposit > 0) {
      this.enableSubmit = false;
      this.showError = true;
      this.errorMsg = 'Please enter amount less than ' + this.settings.max_deposit;
    }
  }

  onPaymentSubmit() {
    // let isMobile = this.deviceService.isMobile();
    let isMobile = this.parser.getDevice().type == 'mobile';
    let obj = {
      amount: this.amount,
      isMobile: isMobile ? true : false,
    };
    this.checkPaymentAmount();
    if (!this.showError) {
      this.loaderService.toggle(true);
      this.api.post('depositNew', obj).subscribe({
        next: (res: any) => {
          this.loaderService.toggle(false);
          if (res.status) {
            this.openedWindow = window.open(res.data, 'Payment', 'popup');
          }
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }
}
