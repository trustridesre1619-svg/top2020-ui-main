import { Component } from '@angular/core';
import { BnNgIdleService } from 'bn-ng-idle';
import { ApiService } from './_service/api.service';
import { LoaderService } from './_service/loader.service';
import { ThemeService } from './_service/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  user: any;
  banner: any;
  constructor(public api: ApiService, private bnIdle: BnNgIdleService, public loader: LoaderService, private themeService: ThemeService) {
    this.api.user.subscribe({
      next: (value: any) => {
        this.user = value;
        this.banner = this.api.domain.login_banner ? this.api.domain.login_banner : 'assets/img/welcome.png';
      },
    });
    this.themeService.isDarkMode();

    this.api.live.subscribe({
      next: value => {
        if (value.type === 'ME') {
          this.api.get('me').subscribe({
            next: (v: any) => {
              if (v.user) {
                this.api.user.next(v.user);
              } else {
                this.api.logout().then();
              }
            },
          });
        } else if (value.type === 'LOGOUT') {
          this.api.logout().then();
        }
      },
    });

    // this.socketService.needReload.subscribe(value => {
    //   if (this.user && this.user.hasOwnProperty('id') && value) {
    //     this.init(this.user.id);
    //   }
    // });

    this.bnIdle.startWatching(3600).subscribe({
      next: (res: any) => {
        if (res) {
          this.api.logout();
        }
      },
    });

    if (this.api.token) {
      this.api.getSports().then();
    }

    this.registerTabGUID();
  }

  ngOnInit(): void {}

  registerTabGUID() {
    localStorage['tabGUID'] = this.tabGUID();
    window.onstorage = e => {
      if (e.key === 'tabGUID') {
        if (e.oldValue !== e.newValue) {
          this.api.logout();
          window.location.href = 'https://google.com';
        }
      }
    };
  }

  tabGUID() {
    function s4() {
      return Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1);
    }

    return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
  }

  closeWelcome() {}
}
