import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';

import { ReactiveFormsModule } from '@angular/forms';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, ReactiveFormsModule, FooterComponent],
})
export class ChangePasswordComponent implements OnInit {
  statements: any = [];
  passwordForm: FormGroup;
  passwordSubmitted = false;

  constructor(public api: ApiService, private fb: FormBuilder, private loaderService: LoaderService) {
    this.passwordForm = this.fb.group({
      old_password: ['', [Validators.required]], // Validators.email]],
      newpassword: ['', [Validators.required]],
      Renewpassword: ['', [Validators.required]],
    });
  }

  get f() {
    return this.passwordForm.controls;
  }

  ngOnInit(): void {}

  submitPassword() {
    this.passwordSubmitted = true;
    if (this.passwordForm.valid) {
      const sendRequestData = this.passwordForm.value;
      //this.api.loaderToggle(true);
      this.api.post('changePassword', sendRequestData).subscribe({
        next: (res: any) => {
          if (res.message == 'Password has been changed.') {
            this.api.logout();
          }
          this.loaderService.toggle(false);
          this.passwordForm.reset();
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }
}
