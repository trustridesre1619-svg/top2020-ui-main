import { Injectable } from '@angular/core';
// import { NgxUiLoaderService } from 'ngx-ui-loader';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  isLoading = false;
  constructor() {} // private ngxService: NgxUiLoaderService

  toggle(flag: any) {
    this.isLoading = flag;
    // if (flag) {
    //   this.ngxService.start();
    // } else {
    //   this.ngxService.stop();
    // }
  }
}
