import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import axios from 'axios';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
import { SocketService } from './socket.service';

declare var bootstrap: any;
declare var $: any;

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  public live: BehaviorSubject<{ type: string; data?: any }> = new BehaviorSubject({ type: '' });
  sports = new BehaviorSubject([]);
  data: any;
  public serviceBase: string = environment.base + '';
  ipAddress = '';
  public domain: any = {
    name: '',
    logo: '',
    mobile: '',
    headline: '',
  };
  user: BehaviorSubject<any> = new BehaviorSubject(null);
  token: any;
  public showDeposit: any;
  public banners: any = [];
  public socialMedia: any = [];
  public demoUser: any;
  constructor(private http: HttpClient, private router: Router, private socketService: SocketService) {
    this.token = sessionStorage.getItem('token');
  }

  get(url: string, httpOptions?: any) {
    return this.http.get(environment.base + url, httpOptions);
  }

  post(url: string, data: any, httpOptions?: any) {
    return this.http.post(environment.base + url, data, httpOptions);
  }

  put(url: string, data: any, httpOptions?: any) {
    return this.http.put(environment.base + url, data, httpOptions);
  }

  delete(url: string, httpOptions?: any) {
    return this.http.delete(environment.base + url, httpOptions);
  }

  async getSports() {
    const value: any = await this.get('sports').toPromise();
    this.sports.next(value.data);
  }

  goTo(page: any) {
    this.router.navigate([page]).then();
  }

  async init() {
    const origin = environment.production ? location.origin : environment.base.replace('/api/', '');
    try {
      const { user, domain, banners, demoUser, socialMedia, systemMaintainance }: any = await this.get('me?origin=' + origin).toPromise();

      // if (systemMaintainance) {
      //   await this.router.navigate(['/maintainance']);
      //   return;
      // }

      if (domain) {
        this.domain = domain;
        // document.getElementById('favicon')?.setAttribute('href', this.domain.logo);
      } else {
        this.domain.name = location.origin.replace('https://', '').replace('http://', '').replace('www.', '').split('.')[0];
      }
      this.demoUser = demoUser;
      // document.title = this.domain.name;
      this.banners = banners;
      this.socialMedia = socialMedia;

      user ? (this.showDeposit = user.allow_deposit_withdraw) : (this.showDeposit = false);

      this.user.next(user);
      if (user) {
        this.setUser(user);
        // this.router.navigate(['/home']);
      } else {
        await this.router.navigate(['/login-m']);
      }
    } catch (e) {
      // await this.router.navigate(['/maintainance']);
      return;
    }
  }

   async login(user: any) {
    let userPayload = {
      ...user,
    };
    try {
      const { data }: any = await axios.get('https://ipapi.co/json');

      userPayload = {
        ...user,
        city: data?.city,
        region: data?.region,
        org: data?.org,
      };
    } catch {}

    const res: any = await this.post('login', userPayload).toPromise();
    if (res.user) {
      $('.modal-backdrop').css('display', 'none');
      const user: any = res.user;

      this.token = user?.TokenId;
      sessionStorage.setItem('token', user?.TokenId);

      this.user.next(user);
      this.setUser(user);
      this.showDeposit = user.allow_deposit_withdraw;

      if (res.change_password) {
        this.goTo('/change-password');
      } else {
        // this.goTo('/home');
        // this.goTo('/rules');
        this.router.navigate(['/rules'], {
          state: { showWelcomeModal: true },
        });
      }

      this.getSports().then();
      // new bootstrap.Modal('#welcome', {}).show();
    }
  }

  setUser(user: any) {
    this.socketService.currentUserId = user.mstrid;
    this.socketService.currentUserType = user.usetype;
    this.socketService.socketAuth();
    this.socketService.connect();
  }

  async logout() {
    this.get('logout').subscribe({
      next: () => {
        this.goTo('/login');

        this.socketService.disconnect();
        this.user.next(null);

        localStorage.clear();
        sessionStorage.clear();

        for (let i = 1; i < 99999; i++) {
          window.clearInterval(i);
          window.clearTimeout(i);
        }
      },
    });
  }

  base() {
    return this.http;
  }

  getIPAddress() {
    this.get('/ip').subscribe((res: any) => {
      this.ipAddress = res.ip;
    });
  }
}
