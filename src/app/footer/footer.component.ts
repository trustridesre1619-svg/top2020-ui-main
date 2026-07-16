import { CommonModule, NgOptimizedImage } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { RouterLink, RouterModule } from '@angular/router';
import { Socket } from 'ngx-socket-io';
import { ToastrService } from 'ngx-toastr';
import { SubSink } from 'subsink';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { SocketService } from '../_service/socket.service';

declare var $: any;
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, NgOptimizedImage, FormsModule, RouterLink],
})
export class FooterComponent implements OnInit {
  is_dark: any;
  passwordForm: FormGroup;
  passwordSubmitted = false;
  stake: any = [];
  userData: any;
  sportList: any;
  matchList: any;
  showDeposit: any;

  private subs = new SubSink();

  data: any = [];
  bats: any = [];
  batSearch: any = {
    page: '1',
    next: '',
    prev: '',
    first: '',
    last: '',
    status: 'PLACED',
  };
  marquee: any;
  userId: any;
  casinoAmount = 0;
  casinoTransferType = '';
  socialMedia: any;
  constructor(
    public api: ApiService,
    private fb: FormBuilder,
    private socket: Socket,
    private toasterService: ToastrService,
    private socketService: SocketService,
    private loaderService: LoaderService
  ) {
    this.passwordForm = this.fb.group({
      current_password: ['', [Validators.required]], // Validators.email]],
      password: ['', [Validators.required]],
      password_confirmation: ['', [Validators.required]],
    });
    this.socialMedia = this.api.domain;
    this.userData = this.api.user.value;
    if (this.userData) {
      this.userId = this.userData.mstrid;
    }

    this.subs.sink = this.api.user.subscribe({
      next: (value: any) => {
        this.userData = value;
      },
    });

    this.subs.sink = this.api.sports.subscribe({ next: value => (this.sportList = value.filter((el: any) => el.id != 1234)) });
    // this.getMatches();

    if (sessionStorage.getItem('is_welcome') === null) {
      sessionStorage.setItem('is_welcome', 'true');
      this.activeModel();
    }

    this.showDeposit = this.api.showDeposit;
  }

  get f() {
    return this.passwordForm.controls;
  }

  ngOnInit(): void {
    this.is_dark = sessionStorage.getItem('dark');
    this.socket.emit('room', { name: 'USER_UPDATE_DATA:' + this.userData.mstrid });

    this.socket.on('USER_UPDATE_DATA:' + this.userData.mstrid, (value: any) => {
      let data = JSON.parse(value);
      if (data.type == 'logout') {
        this.toasterService.error(data.data);
        this.logout();
      } else if (data.type == 'balance') {
        this.setUser(data.data);
      }
    });
    // this.socketService.join('marquee');

    // this.socketService.socket.on('marquee', (value: any) => {
    //   this.marquee = value.data;
    // });
  }

  submitPassword() {
    this.passwordSubmitted = true;
    if (this.passwordForm.valid) {
      const sendRequestData = this.passwordForm.value;
      //this.api.loaderToggle(true);
      this.api.post('changePassword', sendRequestData).subscribe({
        next: () => {
          $('#changePasswordModal').modal('hide');
          this.loaderService.toggle(false);
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  showSide() {
    const id = $('body');
    if (id.hasClass('sidebar-enable')) {
      id.removeClass('sidebar-enable');
    } else {
      id.addClass('sidebar-enable');
    }
  }

  logout() {
    this.api.logout().then();
  }

  getMatches() {
    //this.api.loaderToggle(true);
    this.api.get('dashboard?type=nested').subscribe({
      next: (res: any) => {
        this.matchList = res.data;
        res.data.forEach((item: any) => {
          this.data.push({ id: item.matchid, marketId: item.marketid, name: item.matchName });
        });
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  activeModel() {
    setTimeout(function () {
      $('#alertModel').css('display', 'block');
      $('#alertDrop').css('display', 'block');
    }, 2000);
  }

  setUser(data: any) {
    this.userData = { ...this.api.user.value, ...data };
    this.api.user.next(this.userData);
  }

  showExposers() {
    let params = new HttpParams();
    params = params.set('page', this.batSearch.page);
    params = params.set('status', this.batSearch.status);

    //this.api.loaderToggle(true);
    this.api.post('me/trade', { params }).subscribe({
      next: (res: any) => {
        this.bats = res.data;
        if (res.next_page_url != null) {
          this.batSearch.page = res.next_page_url.split('=')[1];
        }
        if (res.first_page_url != null) {
          this.batSearch.first = res.first_page_url.split('=')[1];
        }
        if (res.last_page_url != null) {
          this.batSearch.last = res.last_page_url.split('=')[1];
        }
        if (res.prev_page_url != null) {
          this.batSearch.prev = res.prev_page_url.split('=')[1];
        }
        this.loaderService.toggle(false);
        $('#myMarketModal').css('display', 'block');
        $('#alertDrop').css('display', 'block');
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  openCasinoTransfer(type: 'deposit' | 'withdraw') {
    this.casinoTransferType = type;
    $('#casinoBalance').modal('show');
  }

  saveCasinoTransfer() {
    this.api.post('casino_balance/' + this.casinoTransferType, { amount: this.casinoAmount }).subscribe({
      next: () => {
        $('#casinoBalance').modal('hide');
        this.casinoAmount = 0;
      },
    });
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
    this.socketService.leaveRoom('USER_UPDATE_DATA:' + this.userId, '');
  }

  toggleRight() {
    const id = $('body');
    if (id.hasClass('right-bar-enabled')) {
      id.removeClass('right-bar-enabled');
    } else {
      id.addClass('right-bar-enabled');
    }
  }
}
