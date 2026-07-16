import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Socket } from 'ngx-socket-io';
import { SubSink } from 'subsink';
import { ApiService } from '../_service/api.service';
import { SocketService } from '../_service/socket.service';

import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { NgArrayPipesModule } from 'ngx-pipes';
import { LoaderService } from '../_service/loader.service';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
declare var $: any;

@Component({
  selector: 'app-in-play',
  templateUrl: './in-play.component.html',
  styleUrls: ['./in-play.component.css'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, RouterLink, FooterComponent, NgArrayPipesModule, CarouselModule],
})
export class InPlayComponent implements OnDestroy {
  sportList: any = [
    {
      id: 4,
      name: 'Cricket',
      marketCount: 99,
      sport_json_updated_on: '2018-08-02T21:14:56.000Z',
      sport_json: '[]',
      active: 1,
    },
    {
      id: 2,
      name: 'Tennis',
      marketCount: 5468,
      sport_json_updated_on: '2018-07-26T19:15:26.000Z',
      sport_json: '[]',
      active: 1,
    },
    {
      id: 1,
      name: 'Soccer',
      marketCount: 8543,
      sport_json_updated_on: '2018-07-27T11:33:05.000Z',
      sport_json: '[]',
      active: 1,
    },
  ];

  // owl carousel start

  customOptions: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    autoplay: false,
    dots: false,
    navSpeed: 700,
    nav: true,
    navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
    responsive: {
      0: {
        items: 4,
      },
      400: {
        items: 4,
      },
      740: {
        items: 4,
      },
      940: {
        items: 4,
      },
    },
  };

  // owl carousel end
  matchList: any = [];
  activeSport: any = '';
  private subs = new SubSink();
  socketArray: any = [];
  refreshData = true;
  runners: any = [];
  countryOptions: any = [];
  selectedCountry: string | null = null;

  constructor(public api: ApiService, private route: ActivatedRoute, private socketService: SocketService, private socket: Socket, private loader: LoaderService) {
    this.subs.sink = this.api.live.subscribe({
      next: (value: any) => {
        if (['DASHBOARD'].indexOf(value.type) > -1) {
          this.getMatches(this.activeSport);
        }
      },
    });

    // this.api.sports.subscribe({
    //   next: value => {
    //     if (value) {
    //       this.sportList = value
    //         .filter((v: any) => {
    //           return v.id <= 1234;
    //         })
    //         .map((v: any) => {
    //           if (v.id < 10) {
    //             const urlName = `assets/img/login/${this.activeSport == v.id ? v.name : v.name}`.toLowerCase();
    //             return { ...v, image: urlName + '.png', url: '/home', qr: { sport_id: v.id } };
    //           } else if (v.id == 1233) {
    //             return { ...v, image: 'assets/img/login/cricket_casino.png', url: '/poker' };
    //           } else {
    //             return { ...v, name: 'Casino', image: 'assets/img/login/casino.png', url: '/dreamCasino' };
    //           }
    //         });

    //       // this.sportList.push(
    //       //   {
    //       //     id: 0,
    //       //     name: 'Evolution Gaming',
    //       //     active: 1,
    //       //     image: 'assets/img/casino.png',
    //       //     url: '/dreamCasino',
    //       //   },
    //       //   {
    //       //     id: 0,
    //       //     name: 'Ezugi',
    //       //     active: 1,
    //       //     image: 'assets/img/casino.png',
    //       //     url: '/dreamCasino',
    //       //   }
    //       // );
    //     }
    //   },
    // });

    this.route.queryParams.subscribe({
      next: (params: any) => {
        const sportId = params.sport_id;
        this.countryOptions = [];
        this.activeSport = sportId;

        this.getMatches(sportId || '4', true);
        this.initSocket();
      },
    });

    this.socketService.needReload.subscribe({
      next: value => {
        if (value) {
          this.initSocket();
        }
      },
    });

    this.socket.on('DASHBOARD_UPDATE_USER', (v: any) => {
      this.getMatches(this.activeSport || '4');
    });

    this.socket.on('message', (value: any) => {
      const data = JSON.parse(value);
      if (this.refreshData) {
        this.socketService.updateData(this.matchList, this.runners, data);
      }
    });
  }

  getMatches(id: any, loader = false) {
    // tslint:disable-next-line:radix
    this.activeSport = parseInt(id);
    if (loader) {
      this.loader.toggle(true);
    }
    this.api.get('dashboard?sport_id=' + (id > 0 ? id : '')).subscribe({
      next: (res: any) => {
        const temp = [...this.matchList];

        for (const f of temp) {
          if (f.marketid) {
            const marketId = f.marketid.toString();
            if (!res.data.find((el: any) => el.marketid == marketId)) {
              const index = this.matchList.findIndex((el: any) => el.marketid == marketId);
              this.matchList.splice(index, 1);

              const sa = this.socketArray.indexOf(marketId);
              if (sa > -1) {
                this.socketArray.splice(sa, 1);
                this.socketService.leaveRoom(marketId);
              }
            }
          }
        }

        for (const el of res.data) {
          if (el.marketid) {
            const marketId = el.marketid.toString();
            if (!this.matchList.find((f: any) => f.marketid == marketId)) {
              el.runners = JSON.parse(el.runner_json);
              if (el.start_times) {
                const startTimes = el.start_times.split(',');
                el.times = [];

                for (const t of startTimes) {
                  const m = t.split('|');
                  el.times.push({ marketId: m[0].trim(), time: m[1] + 'Z' });
                }
              }
              this.matchList.push(el);
              this.socketArray.push(marketId.toString());
              this.socketService.joinRoom(marketId.toString());
            }
          }
        }

        if (this.activeSport == 7) this.countryOptions = Array.from(new Set(res.data.map((item: any) => item.country_code)));

        this.selectedCountry = this.activeSport == 7 ? this.countryOptions[0] || '' : '';
        this.loader.toggle(false);
        // console.log(this.matchList);
      },
    });
  }

  initSocket() {
    this.socket.connect();
    this.socketArray = this.socketService.manageRoom(this.socketArray);
    this.socket.emit('room', { name: 'DASHBOARD_UPDATE_USER' });
  }

  getValue(match: any, runnerIndex: any, type: any, field: any) {
    const data = match;
    if (data.runners) {
      if (data.runners[runnerIndex]) {
        if (data.runners[runnerIndex][type].length > 0) {
          const v = data.runners[runnerIndex][type][0][field];
          if (v === '--') {
            return false;
          } else {
            return v;
          }
        }
      }
    }
    return false;
  }

  trackByMarket(index: any, item: any) {
    return item.matchid;
  }
  ngOnDestroy() {
    this.subs.unsubscribe();
    this.refreshData = false;
    this.socketService.manageRoom(this.socketArray, false);
    this.socketService.leaveRoom('DASHBOARD_UPDATE_USER', '');
  }
}
