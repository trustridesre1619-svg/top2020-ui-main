import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { PaginationInstance } from 'ngx-pagination';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';

import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-ledger-match',
  templateUrl: './ledger-match.component.html',
  styleUrls: ['./ledger-match.component.css'],
  standalone: true,
  imports: [CommonModule, RouterLink, FooterComponent, HeaderComponent, NgxPaginationModule, FormsModule],
})
export class LedgerByMatchComponent implements OnInit {
  id: string = '';
  matchToss: any = [];
  matchOdds: any = [];
  tiedMatch: any = [];
  bookmakerodds: any = [];
  goalBets: any = [];
  fancy: any = [];
  matchtossFinalValue: any;
  fancyFinalValue: any;
  matchOddsFinalValue: any;
  bookmakerOddsFinalValue: any;
  goalFinalValue: any;
  tiedMatchFinalValue: any;

  totalPlusMinus: any;

  commission: any;

  constructor(public api: ApiService, private loaderService: LoaderService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.id = params.get('matchid') ?? '';
    });

    // let params = new HttpParams();
    // params = params.set('matchId', this.id);

    this.api.get('ledger/' + this.id).subscribe({
      next: (res: any) => {
        this.matchToss = res.matchToss;
        this.matchOdds = res.matchodds;
        this.bookmakerodds = res.bookmakerodds;
        this.goalBets = res.goalBets;
        this.tiedMatch = res.tiedMatch;
        this.fancy = res.fancy;

        this.matchtossFinalValue = res.matchTossFinalValue;
        this.matchOddsFinalValue = res.matchOddsFinalValue;
        this.bookmakerOddsFinalValue = res.bookmakerOddsFinalValue;
        this.goalFinalValue = res.goalFinalValue;
        this.tiedMatchFinalValue = res.tiedMatchFinalValue;
        this.fancyFinalValue = res.fancyFinalValue;
        const total = this.matchOddsFinalValue + this.fancyFinalValue;
        this.commission = res.commission;
        this.totalPlusMinus =
          this.matchtossFinalValue + this.matchOddsFinalValue + this.bookmakerOddsFinalValue + this.tiedMatchFinalValue + this.fancyFinalValue + this.goalFinalValue;
      },
    });
  }
}
