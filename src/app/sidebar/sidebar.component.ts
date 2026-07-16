import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { Socket } from 'ngx-socket-io';
import { ToastrService } from 'ngx-toastr';
import { NgArrayPipesModule } from 'ngx-pipes';
import { SubSink } from 'subsink';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { SocketService } from '../_service/socket.service';
declare var $: any;

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, NgArrayPipesModule, RouterLink],
})
export class SidebarComponent implements OnDestroy {
  sportMenu: any = [];
  matchList: any = [];
  private subs = new SubSink();
  userData: any;
  data: any;
  bets: any;
  matchId: any;
  showDeposit: any;
  constructor(private socket: Socket, private socketService: SocketService, private toasterService: ToastrService, public api: ApiService, private loaderService: LoaderService) {
    this.userData = this.api.user.value;
    this.showDeposit = this.api.showDeposit;

    // this.getMatches();
    this.getSport();
  }

  ngOnInit(): void {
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
  }

  setUser(data: any) {
    this.userData = { ...this.api.user.value, ...data };
    this.api.user.next(this.userData);
  }

  sidePopup(id: any) {
    const elem = $('#' + id);
    if (elem.hasClass('multinav-submenu-open')) {
      elem.removeClass('multinav-submenu-open');
    } else {
      elem.addClass('multinav-submenu-open');
    }
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
    this.socketService.leaveRoom('USER_UPDATE_DATA:' + this.userData.mstrid, '');
  }

  getSport() {
    this.api.sports.subscribe({
      next: value => {
        if (value) {
          this.sportMenu = value
            // .filter((v: any) => v.id <= 4 || v.id == 7)
            .filter((v: any) => v.id <= 1236 && v.id != 1234)
            .map((v: any) => {
              if (v.id < 78) {
                const urlName = `assets/img/login/${v.name}`.toLowerCase();
                return { ...v, image: urlName + '.png', url: '/home', qr: { sport_id: v.id } };
              } else if (v.id == 1233) {
                return { ...v, image: 'assets/img/login/cricket_casino.png', url: '/pokerUrl' };
              } else if (v.id == 1235) {
                return { ...v, name: 'Casino', image: 'assets/img/login/casino.png', url: '/dreamCasino' };
              } else if (v.id == 1236) {
                return { ...v, image: 'assets/img/login/casino.png', url: '/gamehubCasino' };
              } else {
                return { ...v, image: 'assets/img/login/casino.png' };
              }
            });
        }
      },
    });
  }

  toggleSideMenu(e: any, id: any) {
    const elem = $('#' + id);
    if (elem.hasClass('d-none')) {
      elem.removeClass('d-none');
    } else {
      elem.addClass('d-none');
    }
    if ($(e.target).hasClass('fa-plus-square')) {
      $(e.target).removeClass('fa-plus-square');
      $(e.target).addClass('fa-minus-square');
    } else {
      $(e.target).removeClass('fa-minus-square');
      $(e.target).addClass('fa-plus-square');
    }
  }

  toggleRight() {
    const id = $('body');
    if (id.hasClass('right-bar-enabled')) {
      id.removeClass('right-bar-enabled');
    } else {
      id.addClass('right-bar-enabled');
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

  getMatches() {
    this.api.get('dashboard?type=nested').subscribe({
      next: (res: any) => {
        this.matchList = res.data;
        res.data.forEach((item: any) => {
          this.matchList.push({ id: item.matchid, marketId: item.marketid, name: item.matchName, sportId: item.SportId });
        });
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  logout() {
    this.api.logout().then();
  }

  view() {
    this.getBets();
    $('#viewOpenBetsModal').modal('show');
  }

  getBets() {
    this.api.get('bets?paginate=no').subscribe({
      next: (res: any) => {
        this.bets = res.data;
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }
}
