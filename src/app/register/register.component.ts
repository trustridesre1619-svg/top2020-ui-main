import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import * as moment from 'moment';
import { map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ApiService } from '../_service/api.service';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormlyModule } from '@ngx-formly/core';
import { UAParser } from 'ua-parser-js';
declare var $: any;

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, FormlyModule],
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  parser: any;
  submitted = false;
  device: string = '';
  browser: string = '';
  session: string = '';
  data: { device_info: string; browser_info: string; username: any; password: any; ipaddress: string; SessionID: string; dom: string } | undefined;

  constructor(private http: HttpClient, public api: ApiService, private fb: UntypedFormBuilder) {
    this.parser = new UAParser();
    this.registerForm = this.fb.group({
      username: ['', [Validators.required], this.validateUsername.bind(this)],
      password: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      FromDate: [moment().format('YYYY-MM-DD'), [Validators.required]],
      otp: ['', [Validators.required]],
      name: ['', [Validators.required]],
      cPassword: ['', [Validators.required]],
      ip_address: ['1'],
      session: ['1'],
      rememberMe: [false],
    });
  }

  get r() {
    return this.registerForm.controls;
  }

  isShow = false;

  validateUsername(control: AbstractControl) {
    return this.api
      .post('username', {
        username: control.value,
      })
      .pipe(
        map(res => {
          if (!res) {
            return { usernameExists: true };
          }
          return null;
        })
      );
  }

  ngOnInit(): void {}

  registerUser() {
    this.browser = this.parser.getResult().browser.name;
    const isMobile = this.parser.getDevice().type == 'mobile';
    const isTablet = this.parser.getDevice().type == 'tablet';
    const isDesktopDevice = this.parser.getDevice().type == undefined;
    if (isDesktopDevice) {
      this.device = 'Desktop';
    } else if (isMobile) {
      this.device = 'Mobile';
    } else if (isTablet) {
      this.device = 'Tablet';
    }
    this.submitted = true;
    if (this.registerForm.valid) {
      this.http.post(environment.base + 'userRegister', this.registerForm.value).subscribe({
        next: (res: any) => {
          if (res.status) {
            $('#registerModal').modal('hide');
          }
        },
      });
    }
  }
}
