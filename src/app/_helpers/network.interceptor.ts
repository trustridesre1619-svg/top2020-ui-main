import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SocketService } from '../_service/socket.service';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../_service/api.service';

@Injectable()
export class NetworkInterceptor implements HttpInterceptor {
  constructor(private socketService: SocketService, private toasterService: ToastrService, private api: ApiService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    request = request.clone({
      headers: request.headers.set('Authorization', 'Bearer ' + this.api.token),
    });

    return next.handle(request).pipe(
      map((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          const url: any = event.url?.toString();
          const fullPath: string = new URL(url).pathname;
          const desiredPath: string = fullPath.replace(/^\/api/, '');
          if (desiredPath == '/bets/fancy' || desiredPath == '/bets/market') {
            return event;
          }

          if (event.url != 'https://top2020.fun/api/bets/market') {
            const body = event.body;

            if (body) {
              if (body.hasOwnProperty('status') && body.status == true) {
                if (body.hasOwnProperty('message') && body.message != null && body.message != 'Bet Placed' && body.message != 'Bet placed Successfully.') {
                  this.toasterService.success(body.message);
                }
              } else {
                if (body.hasOwnProperty('message') && body.message != null) {
                  this.toasterService.error(body.message);
                }
              }
            }
          }
        }
        return event;
      }),

      catchError((error: HttpErrorResponse) => {
        if (error.status === 422) {
          if (error.error.hasOwnProperty('errors')) {
            const errors = error.error.errors;
            for (const e of errors) {
              this.toasterService.error(e.field + ' - ' + e.message);
            }
          }
        } else if (error.status === 400) {
          if (error.error.hasOwnProperty('message')) {
            const errors = error.error.message;
            this.toasterService.error(errors);
          }
        } else if (error.status === 401) {
          this.api.logout();
          this.socketService.disconnect();
        } else if (error.status == 429) {
          console.log(error);
          const { errors } = error.error;
          this.toasterService.error(errors[0].message);
        }
        return throwError(error);
      })
    );
  }
}
