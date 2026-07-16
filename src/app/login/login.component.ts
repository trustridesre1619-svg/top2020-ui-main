import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { AbstractControl, FormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CustomValidators } from '../_helpers/CustomValidators';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { UAParser } from 'ua-parser-js';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormlyModule } from '@ngx-formly/core';
import { ThemeService } from '../_service/theme.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

declare var $: any;

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, FormlyModule],
})
export class LoginComponent {
  forgetForm: FormGroup;
  updatePasswordForm: FormGroup;
  registerForm: FormGroup;
  loginForm: FormGroup;
  loginSubmitted = false;
  submitted = false;
  changeType = true;
  visible = true;
  banners: any = [];
  sportMenu: any = [];
  checkDemoUser: boolean = false;
  parser: any;
  captchaNumbers: any = [];
  captchaTime: any;
  isLoading = false;

  constructor(
    private http: HttpClient,
    public themeService: ThemeService,
    public api: ApiService,
    private fb: UntypedFormBuilder,
    private loaderService: LoaderService,
    private sanitizer: DomSanitizer
  ) {
    this.parser = new UAParser();
    const isMobile = this.parser.getDevice().type == 'mobile';
    const isTablet = this.parser.getDevice().type == 'tablet';
    this.banners = this.api.banners;
    this.http.get(environment.base + 'captcha').subscribe({
      next: (res: any) => {
        this.captchaNumbers = res.captcha;
        this.captchaTime = res.unix;
        this.loginForm.patchValue({
          captcha_time: this.captchaTime,
          captcha_numbers: this.captchaNumbers.join(''),
        });
      },
    });

    if (this.api.demoUser) {
      this.checkDemoUser = true;
    }

    let device = 'Desktop';
    if (isMobile) {
      device = 'Mobile';
    } else if (isTablet) {
      device = 'Tablet';
    }

    this.loginForm = this.fb.group({
      username: ['', [Validators.required]], // Validators.email]],
      password: ['', [Validators.required]],
      captcha: ['', [Validators.required]],
      device_info: device,
      captcha_time: this.captchaTime,
      captcha_numbers: this.captchaNumbers.join(''),
      browser_info: this.parser.getResult().os.name + ' | ' + this.parser.getResult().browser.name,
      dom: environment.socket,
    });

    this.registerForm = this.fb.group(
      {
        username: ['', [Validators.required], this.validateUsername.bind(this)],
        name: ['', [Validators.required]],
        code: [''],
        password: ['', [Validators.required]],
        cPassword: ['', [Validators.required]],
        phone: ['', [Validators.required, Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')]],
        phoneOtp: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4)]],
      },
      {
        validators: [CustomValidators.mustMatch('password', 'cPassword')],
      }
    );

    this.forgetForm = this.fb.group({
      phone: ['', [Validators.required]],
    });

    this.updatePasswordForm = this.fb.group(
      {
        password: ['', [Validators.required]],
        confirmPassword: ['', [Validators.required]],
        otp: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(4)]],
      },
      {
        validators: [CustomValidators.mustMatch('password', 'confirmPassword')],
      }
    );

    this.getSport();
  }

  getSport() {
    this.sportMenu = [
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
  }

  showSide() {
    const id = $('body');
    if (id.hasClass('sidebar-enable')) {
      id.removeClass('sidebar-enable');
    } else {
      id.addClass('sidebar-enable');
    }
  }
  toggleTheme() {
    this.themeService.toggleDarkMode();
  }

  get r() {
    return this.registerForm.controls;
  }

  get f() {
    return this.loginForm.controls;
  }

  get fP() {
    return this.forgetForm.controls;
  }

  get u() {
    return this.updatePasswordForm.controls;
  }

  validateUsername(control: AbstractControl) {
    return this.api
      .post('username', {
        username: control.value,
      })
      .pipe(
        map((res: any) => {
          if (!res.status) {
            return { usernameExists: true };
          }
          return null;
        })
      );
  }

  async loginUser() {
    this.loginSubmitted = true;
    this.submitted = false;

    if (this.loginForm.valid) {
      this.loaderService.toggle(true);
      this.isLoading = true;
      try {
        await this.api.login(this.loginForm.value);
      } finally {
        this.loaderService.toggle(false);
        this.isLoading = false;
        $('#login').modal('hide');
      }
    }
  }

  async loginDemoUser() {
    this.loginForm.get('username')?.setValue(this.api.demoUser.username);
    this.loginForm.get('password')?.setValue(this.api.demoUser.password);
    this.loaderService.toggle(true);
    try {
      await this.api.login(this.loginForm.value);
    } finally {
      this.loaderService.toggle(false);
    }
  }

  forgetUser() {
    this.submitted = true;
    this.loginSubmitted = false;

    if (this.forgetForm.valid) {
      this.loaderService.toggle(true);
      this.http.post(environment.base + 'passwordOtp', this.forgetForm.value).subscribe({
        next: (res: any) => {
          this.loaderService.toggle(false);
          if (res.status) {
            $('#forgetPassword').modal('hide');
            $('#updatePassword').modal('show');
          }
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  updatePassword() {
    this.submitted = true;
    this.loginSubmitted = false;
    console.log(this.updatePasswordForm);

    if (this.updatePasswordForm.valid) {
      this.loaderService.toggle(true);
      this.http.post(environment.base + 'updatePassword', { ...this.updatePasswordForm.value, phone: this.forgetForm.value.phone }).subscribe({
        next: (res: any) => {
          this.loaderService.toggle(false);
          if (res.status) {
            $('#updatePassword').modal('hide');
          }
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  registerUser() {
    this.submitted = true;
    this.loginSubmitted = false;

    if (this.registerForm.valid) {
      this.loaderService.toggle(true);
      this.http.post(environment.base + 'userRegister', this.registerForm.value).subscribe({
        next: (res: any) => {
          this.loaderService.toggle(false);
          if (res.status) {
            $('#register').modal('hide');
          }
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  generateOtpForEmail() {
    if (this.registerForm.value.email) {
      this.loaderService.toggle(true);
      this.http.post(environment.base + 'verifyEmail', { email: this.registerForm.value.email }).subscribe({
        next: () => this.loaderService.toggle(false),
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  generateOtpForPhone() {
    if (this.registerForm.value.phone) {
      let obj;
      if (this.registerForm.value.code) {
        obj = {
          phone: this.registerForm.value.phone,
          code: this.registerForm.value.code,
        };
      } else {
        obj = {
          phone: this.registerForm.value.phone,
        };
      }
      this.loaderService.toggle(true);
      this.http.post(environment.base + 'sendOtp', obj).subscribe({
        next: () => this.loaderService.toggle(false),
        error: () => this.loaderService.toggle(false),
      });
    }
  }

  viewPass() {
    this.visible = !this.visible;
    this.changeType = !this.changeType;
  }
}
