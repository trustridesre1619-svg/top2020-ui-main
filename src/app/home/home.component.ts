import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Socket } from 'ngx-socket-io';
import { SubSink } from 'subsink';
import { ApiService } from '../_service/api.service';
import { SocketService } from '../_service/socket.service';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { NgArrayPipesModule } from 'ngx-pipes';
import { LoaderService } from '../_service/loader.service';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarPokerUrlComponent } from '../sidebar-poker-url/sidebar-poker-url.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HttpParams } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { NgxCaptureService } from 'ngx-capture';
import { tap } from 'rxjs';
import { UAParser } from 'ua-parser-js';
import { SafeUrlPipe } from '../safe-url.pipe';
declare var bootstrap: any;
declare var $: any;

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, NgOptimizedImage, NgArrayPipesModule, SidebarPokerUrlComponent, RouterLink, CarouselModule],
})
export class HomeComponent implements OnDestroy {
  sportList: any = [];
  banners: any = [];
  matchList: any = [];
  activeSport: any = '4';
  private subs = new SubSink();
  socketArray: any = [];
  refreshData = true;
  runners: any = [];
  countryOptions: any = [];
  selectedCountry: string | null = null;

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
  // casino ver
  userData: any = [];
  inPlay: any = '';
  domain: any;
  horseRace: any = [];
  grayHound: any = [];
  isGreyhound: boolean = false;
  token: any;
  pokerUrl: any;
  mobileUrl: any;
  desktopUrl: any;
  url: any;
  platform = '';
  gameList: any = [];
  parser: any;
  isMobile: any;
  bannerUrl: any = 'assets/img/login1/BannerDefault.jpeg';
  constructor(
    public api: ApiService,
    private route: ActivatedRoute,
    private socketService: SocketService,
    private socket: Socket,
    private loader: LoaderService,
    private captureService: NgxCaptureService,
    private router: Router
  ) {
    this.subs.sink = this.api.live.subscribe({
      next: (value: any) => {
        if (['DASHBOARD'].indexOf(value.type) > -1) {
          this.getMatches(this.activeSport);
        }
      },
    });
    this.userData = this.api.user.value;
    this.banners = this.api.banners;
    this.domain = this.api.domain;

    if (this.domain.login_banner) {
      this.bannerUrl = this.domain.login_banner;
    }

    this.api.sports.subscribe({
      next: value => {
        if (value) {
          this.sportList = value
            .filter((v: any) => v.id <= 4)
            .map((v: any) => {
              if (v.id < 78 || v.id == 4339) {
                const urlName = `assets/img/login/${this.activeSport == v.id ? v.name : v.name}`.toLowerCase();
                return { ...v, image: urlName + '.png', url: '/home', qr: { sport_id: v.id } };
              } else if (v.id == 1233) {
                return { ...v, image: 'assets/img/login1/casino.png', url: '/pokerUrl' };
              } else {
                return { ...v, name: 'Casino', image: 'assets/img/login1/casino.png', url: '/dreamCasino' };
              }
            });
        }
      },
    });

    this.route.queryParams.subscribe({
      next: (params: any) => {
        const sportId = params.sport_id;
        this.activeSport = sportId;
        this.matchList = [];
        this.countryOptions = [];

        // if (sportId) {
        //   this.inPlay = '';
        // } else {
        //   this.inPlay = true;
        // }

        if (params?.nav === 'true') {
          const routePath = ['/event', params.navMatchid, params.navMarketid ? params.navMarketid : params.navMatchid, params.navSportid];

          this.router.navigate(routePath);
        }

        if (sportId == 4339 || sportId == 7) {
          this.isGreyhound = true;
          this.getHorseAndGrey();
        } else {
          this.isGreyhound = false;
          this.getMatches(sportId || '4', true);
        }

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

    this.parser = new UAParser();
    this.isMobile = this.parser.getDevice().type == 'mobile';
    this.api.get('poker/getPokerGameList').subscribe((rs: any) => {
      this.gameList = rs.data;
    });
  }

  // horse and greyhound
  getHorseAndGrey() {
    this.api.get('dashboard/horse?sport_id=' + this.activeSport).subscribe({
      next: (res: any) => {
        this.countryOptions = Array.from(new Set(res.data.filter((el: any) => el.country_code).map((item: any) => item.country_code)));

        if (this.countryOptions.length > 0) {
          this.selectedCountry = this.countryOptions[0];
        }

        this.horseRace = res.data.map((el: any) => {
          el.runners = JSON.parse(el.runner_json);
          if (el.start_times) {
            const startTimes = el.start_times.split(',');
            el.times = [];

            for (const t of startTimes) {
              const m = t.split('|');
              el.times.push({ marketId: m[0].trim(), time: m[1] + 'Z' });
            }
          }

          return el;
        });

        this.horseRace.sort((a: any, b: any) => {
          const timeA = new Date(a.MstDate).getTime();
          const timeB = new Date(b.MstDate).getTime();
          return timeA - timeB;
        });
      },
    });
  }

  // cricket soccer and tennis data

  getMatches(id: any, loader = false) {
    // tslint:disable-next-line:radix
    this.activeSport = parseInt(id);

    if (loader) {
      this.loader.toggle(true);
    }
    this.api.get('dashboard?sport_id=' + (id > 0 ? id : '')).subscribe({
      next: (res: any) => {
        const temp = [...this.matchList];

        if (['11', '6', '77'].indexOf(id) == -1) {
          for (const f of temp) {
            const marketId = f.marketid?.toString();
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

          for (const el of res.data) {
            const marketId = el.marketid?.toString();
            if (!this.matchList.find((f: any) => f.marketid == marketId)) {
              el.runners = JSON.parse(el.runner_json);
              // el.inPlay = false;
              this.matchList.push(el);
              this.socketArray.push(marketId?.toString());
              this.socketService.joinRoom(marketId?.toString());
            }
          }
        } else {
          this.matchList = res.data;
        }

        this.loader.toggle(false);
      },
    });
  }

  getSportId(id: any) {
    this.activeSport = id.sport_id;
  }
  // handleSport(val: any) {
  //   this.selectedCountry = val;
  //   this.getMatches(this.activeSport);
  // }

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
