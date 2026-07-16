import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-button-value',
  templateUrl: './button-value.component.html',
  styleUrls: ['./button-value.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
})
export class ButtonValueComponent implements OnInit {
  @Output() stakesChanged: EventEmitter<Array<string>> = new EventEmitter<Array<string>>();
  public stake: Array<string> = [];
  userData: any;
  public items = [];
  public errorMessages = {
    must_be_number: { status: false, msg: 'Please be sure to use a valid number format' },
    stake_limit: { status: false, msg: 'Maximum stack button Five!' },
    stake_already: { status: false, msg: 'Already exist..!! Please try another..' },
    must_be_greater_than_zero: { status: false, msg: 'Stake must be greater than zero.' },
  };
  buttonForm: FormGroup;
  buttonSubmitted = false;

  constructor(public api: ApiService, private fb: FormBuilder, private loaderService: LoaderService) {
    this.userData = this.api.user.getValue();

    this.buttonForm = this.fb.group({});
  }

  get f() {
    return this.buttonForm.controls;
  }

  ngOnInit(): void {
    if (this.userData) {
      let stakeVal = this.userData.stakes;
      if (stakeVal.length > 0) {
        this.stake = stakeVal;
        this.stake.forEach((element: any, index: number) => {
          this.buttonForm.addControl('stack_' + index, this.fb.control(element));
        });
      }
    }
  }

  submitStake(): any {
    this.buttonSubmitted = true;
    this.stake = Object.values(this.buttonForm.value);
    if (this.stake.length > 10) {
      this.errorMessages.stake_limit.status = true;
      return true;
    } else {
      this.errorMessages.stake_limit.status = false;
    }
    if (this.stake.filter((item: string, index: number, self: Array<string>) => self.indexOf(item) !== index).length > 0) {
      this.errorMessages.stake_already.status = true;
      return true;
    } else {
      this.errorMessages.stake_already.status = false;
    }
    const NUMBER_REGEXP = /^\d+$/;
    if (this.stake.filter((item: string, index: number) => item != '' && !NUMBER_REGEXP.test(item)).length > 0) {
      this.errorMessages.must_be_number.status = true;
      return false;
    } else {
      this.errorMessages.must_be_number.status = false;
    }
    if (this.stake.filter((item: string, index: number) => parseInt(item) < 1).length > 0) {
      this.errorMessages.must_be_greater_than_zero.status = true;
      return true;
    } else {
      this.errorMessages.must_be_greater_than_zero.status = false;
    }
    if (
      !this.errorMessages.stake_already.status &&
      !this.errorMessages.stake_limit.status &&
      !this.errorMessages.must_be_number.status &&
      !this.errorMessages.must_be_greater_than_zero.status &&
      !this.errorMessages.must_be_greater_than_zero.status
    ) {
      if (this.stake.length !== 0) {
        const sendRequestData = { stakes: this.stake };
        this.loaderService.toggle(true);
        this.api.post('stakes', sendRequestData).subscribe({
          next: () => {
            this.userData.stakes = this.stake;
            this.api.user.next(this.userData);
            this.api.get('me?origin=' + origin).subscribe({
              next: (data: any) => {
                this.stake = data.user.stakes;
                this.stakesChanged.emit(this.stake);
                console.log('emit');
              },
            });
            this.loaderService.toggle(false);
          },
          error: () => {
            this.loaderService.toggle(false);
          },
        });
      }
    }
  }

  removeStack(stake: any) {
    const index = this.stake.indexOf(stake);
    if (index > -1) {
      this.stake.splice(index, 1);
    }
    if (this.stake.length !== 0) {
      const sendRequestData = { stakes: this.stake };
      this.loaderService.toggle(true);
      this.api.post('stakes', sendRequestData).subscribe({
        next: () => {
          this.userData.stakes = this.stake;
          this.api.user.next(this.userData);
          this.loaderService.toggle(false);
          // window.location.reload();
        },
        error: () => this.loaderService.toggle(false),
      });
    }
  }
}
