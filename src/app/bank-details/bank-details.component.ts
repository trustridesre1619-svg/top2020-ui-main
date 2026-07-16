import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ApiService } from '../_service/api.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';

declare var $: any;

@Component({
  selector: 'app-bank-details',
  standalone: true,
  imports: [CommonModule, SidebarComponent, HeaderComponent, FooterComponent, ReactiveFormsModule, FormlyModule],
  templateUrl: './bank-details.component.html',
  styleUrl: './bank-details.component.scss',
})
export class BankDetailsComponent implements OnDestroy {
  data: any[] = [];
  form = new FormGroup({});
  model: any = {};
  fields: FormlyFieldConfig[] = [];

  constructor(public api: ApiService) {
    this.init();
  }

  init() {
    this.api.get('userBanks').subscribe({
      next: (res: any) => {
        this.data = res.data;
      },
    });
  }

  manage(bank: any = {}) {
    this.fields = [];
    setTimeout(() => {
      this.fields = [
        {
          type: 'input',
          key: 'account_name',
          className: 'col-12 col-md-4',
          templateOptions: {
            label: 'Account Name',
            required: true,
          },
        },
        {
          type: 'input',
          key: 'account_number',
          className: 'col-12 col-md-4',
          templateOptions: {
            label: 'Account Number',
            required: true,
          },
        },
        {
          type: 'input',
          key: 'ifsc_code',
          className: 'col-12 col-md-4',

          templateOptions: {
            label: 'IFSC Code',
            required: true,
          },
        },
        {
          className: 'col-12 col-md-4',
          type: 'input',
          key: 'bank_name',
          templateOptions: {
            label: 'Bank Name',
            required: true,
          },
        },
        {
          className: 'col-12 col-md-4',
          type: 'checkbox',
          key: 'is_default',
          defaultValue: false,
          templateOptions: {
            label: 'Set as default',
          },
        },
      ];
      this.model = { ...bank };
      $('#bankModal').modal('show');
    });
  }

  save() {
    if (this.form.valid) {
      if (this.model.id) {
        this.api.put('userBanks/' + this.model.id, this.form.value).subscribe({
          next: () => {
            $('#bankModal').modal('hide');
            this.init();
          },
        });
      } else {
        this.api.post('userBanks', this.form.value).subscribe({
          next: () => {
            $('#bankModal').modal('hide');
            this.init();
          },
        });
      }
    }
  }

  remove(bank: any) {
    if (confirm('Are you sure?')) {
      this.api.delete('userBanks/' + bank.id).subscribe({
        next: () => {
          this.init();
        },
      });
    }
  }

  ngOnDestroy(): void {
    $('#bankModal').modal('hide');
  }
}
