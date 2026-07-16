import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { NgxPaginationModule } from 'ngx-pagination';
import { SocketIoConfig, SocketIoModule } from 'ngx-socket-io';
import { ToastrModule } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { NetworkInterceptor } from './_helpers/network.interceptor';
import { ApiService } from './_service/api.service';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

export function RequiredValidatorMessage(err: any, field: FormlyFieldConfig) {
  return `This field is required`;
}

export function minValidationMessage(err: any, field: FormlyFieldConfig) {
  return `This value should be more than ${field.templateOptions?.min}`;
}

export function maxValidationMessage(err: any, field: FormlyFieldConfig) {
  return `This value should be less than ${field.templateOptions?.max}`;
}

const socketIoConfig: SocketIoConfig = {
  url: environment.socket,
  options: {
    autoConnect: false,
    path: '/api/socket.io',
    transports: ['websocket'],
  },
};

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ToastrModule.forRoot({ positionClass: 'toast-top-right', timeOut: 1000 }),
    NgxPaginationModule,
    SocketIoModule.forRoot(socketIoConfig),
    FormlyModule.forRoot({
      validationMessages: [
        { name: 'required', message: RequiredValidatorMessage },
        { name: 'min', message: minValidationMessage },
        { name: 'max', message: maxValidationMessage },
      ],
    }),
    FormlyBootstrapModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: NetworkInterceptor,
      multi: true,
    },
    {
      provide: APP_INITIALIZER,
      useFactory: (api: ApiService) => () => api.init(),
      deps: [ApiService],
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
