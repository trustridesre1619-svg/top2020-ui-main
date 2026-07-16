import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { Component, OnDestroy, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgArrayPipesModule } from 'ngx-pipes';
import { Socket } from 'ngx-socket-io';
import { ToastrService } from 'ngx-toastr';
import { SubSink } from 'subsink';
import { UAParser } from 'ua-parser-js';
import { ApiService } from '../_service/api.service';
import { LoaderService } from '../_service/loader.service';
import { SocketService } from '../_service/socket.service';
import { HeaderComponent } from '../header/header.component';
import { SafeUrlPipe } from '../safe-url.pipe';
import { ButtonValueComponent } from '../button-value/button-value.component';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
declare var $: any;
declare var bootstrap: any;
// import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-event',
  templateUrl: './event.component.html',
  styleUrls: ['./event.component.css'],
  standalone: true,
  imports: [CommonModule, HeaderComponent, ReactiveFormsModule, CarouselModule, RouterLink, SafeUrlPipe, NgArrayPipesModule, FormsModule, ButtonValueComponent],
})
export class EventComponent implements OnDestroy {
  @ViewChild(ButtonValueComponent) buttonValueComponent!: ButtonValueComponent;
  onStakeValueChanged(newValue: Array<string>) {
    this.stake = newValue;
    console.log('s', this.stake);
  }
  banners: any = [];
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    autoplay: true,
    dots: false,
    navSpeed: 700,
    nav: false,
    autoHeight: true,
    navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 1,
      },
      740: {
        items: 1,
      },
      940: {
        items: 1,
      },
    },
  };
  showTv = false;
  tvUrl = '';
  tvUrls = '';
  showScore = false;
  scoreUrl = '';
  scoreUrl1 = '';
  showLoader: boolean = false;
  inPlay: any;
  matchOddsId: any;
  betForm: FormGroup;
  betType: any;
  submitted = false;
  betVal: any = [];
  betStatus = false;
  match: any = [];
  markets: any = [];
  bets: any = [];
  goals: any = [];
  matchOddsBets: any = [];
  winnerBets: any = [];
  tied: any = [];
  bookmaker: any = [];
  toWinTheToss: any = [];
  runners: any = [];
  matchId: any;
  stake: any = [];
  activeFancy: any;
  side: any;
  stakeError = null;
  userData: any;
  private subs = new SubSink();
  currentMarket: any;
  fancies: any = [];
  isFancyBet = false;
  tempBet: any;
  books: any = [];
  score: any = '';
  url: any;
  refreshData = true;
  socketArray: any = [];
  marketId: any;
  sportId: any;
  minStake: any;
  maxStake: any;
  market_name: any;
  lineVolume = 1;
  fancyFilter = 1;
  priorityFilter: any = '';
  priorities: any = [];
  category: any = 'All';
  filter: any;
  parser: any;
  matchList: any = [];
  isLoading: boolean = false;
  countdown: number = 8;
  countdownInterval: any;
  fancyLiability: any;
  resultStatus = false;
  notificationMsg: any;
  errorMsgStatus: any;

  constructor(
    public api: ApiService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private socketService: SocketService,
    private socket: Socket,
    private loaderService: LoaderService,
    private toasterService: ToastrService
  ) {
    this.parser = new UAParser();
    this.banners = this.api.banners;
    this.userData = this.api.user.value;
    this.stake = this.userData.stakes;

    this.betForm = this.fb.group({
      matchId: ['', [Validators.required]],
      matchName: ['', [Validators.required]],
      selectionId: ['', [Validators.required]],
      runnerName: ['', [Validators.required]],
      marketId: ['', [Validators.required]],
      stake: ['', [Validators.required]],
      price: ['', [Validators.required]],
      isBack: ['', [Validators.required]],
      deviceInfo: ['', [Validators.required]],
      inPlay: ['', [Validators.required]],
      profit: ['', [Validators.required]],
      isCashout: [false],
    });

    this.load();

    this.socketService.needReload.subscribe({
      next: value => {
        if (value) {
          this.initSocket();
        }
      },
    });
  }

  load() {
    this.subs.unsubscribe();
    this.subs.sink = this.route.params.subscribe({
      next: (value: any) => {
        this.socketArray = this.socketService.manageRoom(this.socketArray, false);
        this.fancies = [];
        this.markets = [];

        this.matchId = value.event_id;
        this.marketId = value.market_id;
        this.sportId = value.sport_id;

        // this.scoreUrl = `https://exchbetpro.com/live/score/${this.sportId}/${this.matchId}`;
        // this.scoreUrl = `https://bhola.bet/live/score2/${this.sportId}/${this.matchId}`;
        // this.scoreUrl = `https://Bholabet.com/live/score/${this.sportId}/${this.matchId}`;
        // this.scoreUrl = `https://bholabet.com/scoreboard/scoreboard/${this.matchId}`;
        // this.scoreUrl1 = `https://Bholabet.com/live/score/${this.sportId}/${this.matchId}`;

        this.scoreUrl = `https://bsftest.co/scoreboard/scoreboard/${this.matchId}`;
        this.scoreUrl1 = `https://bsftest.co/scoreboard/scoreboard/${this.matchId}`;
        // this.scoreUrl = `https://score2.dbx99.store/score-widget8/${this.matchId}`;
        //score2.dbx99.store/score-widget8/34334102
        // this.scoreUrl = `https://bscore4.aobexch.com/#/score6/${this.matchId}`;
        // https://bscore4.aobexch.com/#/score6/34320624

        https: this.getMatch();
        this.getMarket();
        this.getFancies(this.matchId).then();
        this.getBets();
        this.initSocket();
        this.getMatches(this.sportId);
        this.getFancyLiability(this.matchId);
        this.showLoader = true;

        setTimeout(() => {
          this.showLoader = false;
        }, 5000);
        this.socket.on('BETS_UPDATE_DATA:' + this.userData.mstrid + '_' + this.matchId, () => {
          setTimeout(() => {
            this.getBets();
            this.getFancyLiability(this.matchId);
          }, 3000);
        });

        this.socket.on('MATCH_UPDATE_DATA:' + this.matchId, (v: any) => {
          let data = JSON.parse(v);
          if (data.matchId && (data.tvUrl || data.score_board_json)) {
            console.log(data.tvUrl);
            if (data.tvUrl) {
              this.tvUrl = data.tvUrl;
              console.log(this.tvUrl);
            } else {
              this.tvUrl = '';
            }
            if (data.score_board_json) {
              this.score = data.score_board_json;
            } else {
              this.score = '';
            }
          } else {
            this.tvUrl = '';
            this.score = '';
            this.getMatch();
          }
        });

        this.socket.on('UPDATE_MARKETS' + this.matchId, () => {
          this.getMarket();
        });

        this.socket.on('UPDATE_MATCH_EVENT:' + this.matchId, (v: any) => {
          let data = JSON.parse(v);
          this.match.maxStack = data.maxStack;
          this.match.minStack = data.minStack;
          this.match.volumeLimit = data.volumeLimit;
          this.clearBet();
        });

        this.socket.on('MARKET_UPDATE_DATA:' + this.matchId, (v: any) => {
          let data = JSON.parse(v);
          this.markets.forEach((el: any) => {
            if (data.data.hasOwnProperty('market_id')) {
              if (el.marketid == data.data.market_id) {
                Object.assign(el, data.data);
              }
            }
          });
        });

        this.socket.on('UPDATE_FANCY' + this.matchId, (v: any) => {
          if (v.hasOwnProperty('ID')) {
            this.fancies.forEach((f: any) => {
              if (f.ID == v.ID) {
                for (let field in v) {
                  if (field !== 'SessInptNo' && field !== 'SessInptYes') {
                    if (f.hasOwnProperty(field)) {
                      f[field] = v[field];
                    }
                  }
                }
              }
            });
          } else {
            this.getFancies(this.matchId).then();
          }
        });

        this.socket.on('message', (value: any) => {
          const data = JSON.parse(value);
          if (this.refreshData) {
            this.socketService.updateData(this.markets, this.runners, data);
            if (this.matchOddsId == data?.id) {
              this.inPlay = data.marketDefinition.inPlay;
            }
            this.socketService.updateLineFancyData(this.fancies, data, this.lineVolume);
            if (this.showLoader) {
              setTimeout(() => {
                this.showLoader = false;
              }, 500);
            }
          }
        });

        this.socket.on('FANCY' + this.matchId, (value: any) => {
          const dd = JSON.parse(value);
          this.socketService.updateFancyData(this.fancies, dd, this.activeFancy, this.side, this.stakeError);
        });
      },
    });
  }

  initSocket() {
    this.socket.connect();
    this.socketArray = this.socketService.manageRoom(this.socketArray);
    this.socket.emit('room', { name: 'BETS_UPDATE_DATA:' + this.userData.mstrid + '_' + this.matchId });
    this.socket.emit('room', { name: 'MATCH_UPDATE_DATA:' + this.matchId });
    this.socket.emit('room', { name: 'UPDATE_MATCH_EVENT:' + this.matchId });
    this.socket.emit('room', { name: 'MARKET_UPDATE_DATA:' + this.matchId });
    this.socket.emit('UPDATE_MARKETS', this.matchId);
    this.socket.emit('UPDATE_FANCY', this.matchId);
    this.socket.emit('room', { name: 'FANCY' + this.matchId });
  }

  getMatch() {
    let params = new HttpParams();

    if (this.marketId) {
      params = params.set('marketId', this.marketId);
    }

    this.api.get('matches/' + this.matchId, { params }).subscribe({
      next: (res: any) => {
        this.match = res.data;
        this.lineVolume = this.match.line_fancy_volume;
        if (this.match?.tvUrl) {
          console.log(this.match?.tvUrl);
          this.tvUrl = this.match?.tvUrl;
        } else {
          this.tvUrl = '';
        }
        if (this.match?.score_board_json) {
          this.score = this.match.score_board_json;
        } else {
          this.score = '';
        }
        this.loaderService.toggle(false);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  betPlaced() {
    const modalElement = document.getElementById('myModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();

      setTimeout(() => {
        modal.hide();
      }, 2800);
    }
  }

  getMarket() {
    let params = new HttpParams();

    params = params.set('marketId', this.marketId);
    params = params.set('sportId', this.sportId);

    this.api.get('matches/' + this.matchId + '/markets', { params }).subscribe({
      next: (res: any) => {
        const temp = [...this.markets];

        for (const f of temp) {
          if (f.marketid) {
            const marketId = f.marketid.toString();
            if (!res.data.find((el: any) => el.marketid == marketId)) {
              const index = this.markets.findIndex((el: any) => el.marketid == marketId);
              this.markets.splice(index, 1);

              const sa = this.socketArray.indexOf(marketId);
              if (sa > -1) {
                this.socketArray.splice(sa, 1);
                this.socketService.leaveRoom(marketId);
              }
            }
          }
        }

        for (const el of res.data) {
          if (el.marketid) {
            const marketId = el.marketid.toString();
            const fm = this.markets.find((f: any) => f.marketid == marketId);
            if (!fm) {
              el.runners = JSON.parse(el.runner_json);

              // sort runner by name
              try {
                el.runners.sort((a: any, b: any) => {
                  if (a.name === 'The Draw') {
                    return 1;
                  } else if (b.name === 'The Draw') {
                    return -1;
                  }

                  if (a.hasOwnProperty('sortPriority') && b.hasOwnProperty('sortPriority')) {
                    return a.sortPriority - b.sortPriority;
                  }

                  const [homeTeam, awayTeam] = this.match.matchName.split(' v ');

                  if (a.name === homeTeam) {
                    return -1;
                  } else if (b.name === homeTeam) {
                    return 1;
                  }

                  if (a.name === awayTeam) {
                    return 1;
                  } else if (b.name === awayTeam) {
                    return -1;
                  }

                  return 1;
                });
              } catch {}

              this.markets.push(el);
              this.socketArray.push(marketId.toString());
              this.socketService.joinRoom(marketId.toString());
            } else {
              fm.min_stack = el.min_stack;
              fm.max_stack = el.max_stack;
            }
          }
        }

        const index = this.markets.findIndex((el: any) => el.market_name === 'Bookmaker');
        if (index > -1) {
          //@ts-ignore
          this.markets.move(index, this.markets.length > 1 ? 1 : 0);
        }

        const matchOddsIndex = this.markets.findIndex((el: any) => el.market_name === 'Match Odds');

        if (matchOddsIndex > -1) {
          this.matchOddsId = this.markets[0].marketid;
        }
        this.sortMarkets();
        // console.log(this.markets);
      },
      error: () => {
        this.loaderService.toggle(false);
      },
    });
  }

  // Function to check if Toss market should be hidden
  isTossHidden(matchDateTime: string): boolean {
    if (!matchDateTime) return false;

    const matchTime = new Date(matchDateTime); // UTC from API
    const hideTime = new Date(matchTime.getTime() - 90 * 60000); // 90 min before

    const now = new Date(); // Local time (JS handles conversion internally)

    return now >= hideTime; // true => hide Toss
  }

  sortMarkets() {
    const order = ['Match Odds', 'Bookmaker', 'Toss', 'Tied Match'];

    this.markets?.sort((a: any, b: any) => {
      const indexA = order.indexOf(a.market_name);
      const indexB = order.indexOf(b.market_name);

      // If market_name is not in the order list, push it to the end
      return (indexA === -1 ? order.length : indexA) - (indexB === -1 ? order.length : indexB);
    });
  }

  // getBets() {
  //   let params = new HttpParams();
  //   params = params.set('paginate', 'no');
  //   params = params.set('matchId', this.matchId);

  //   // if (this.sportId == 7) {
  //   //   params = params.set('marketId', this.marketId);
  //   // }

  //   this.api.get('allBets', { params }).subscribe({
  //     next: (res: any) => {
  //       this.matchOddsBets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Match Odds');
  //       this.bookmaker = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Bookmaker');
  //       this.tied = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Tied Match');
  //       this.toWinTheToss = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Toss');
  //       this.winnerBets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Winner');
  //       this.goals = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName.includes('Goals'));
  //     },
  //   });

  //   if (this.sportId == 4) {
  //     // this.api.get('bookmakerBets', { params }).subscribe({
  //     //   next: (res: any) => {
  //     //     this.bookmaker = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Bookmaker');
  //     //   },
  //     // });

  //     // this.api.get('tiedMatchBets', { params }).subscribe({
  //     //   next: (res: any) => {
  //     //     this.tied = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Tied Match');
  //     //   },
  //     // });

  //     // this.api.get('tossBets', { params }).subscribe({
  //     //   next: (res: any) => {
  //     //     this.toWinTheToss = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Toss');
  //     //   },
  //     // });

  //     this.api.get('fancyBets', { params }).subscribe({
  //       next: (res: any) => {
  //         this.bets = res.data.filter((ele: any) => ele.is_fancy == 1);
  //       },
  //     });
  //   }

  //   // if (this.sportId == 1) {
  //   //   this.api.get('goalsBets', { params }).subscribe({
  //   //     next: (res: any) => {
  //   //       this.bets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName.includes('Goals'));
  //   //     },
  //   //   });
  //   // }

  //   // this.api.get('matchOddsBets', { params }).subscribe({
  //   //   next: (res: any) => {
  //   //     this.matchOddsBets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Match Odds');
  //   //   },
  //   // });
  //   // this.api.get('winnerBets', { params }).subscribe({
  //   //   next: (res: any) => {
  //   //     this.winnerBets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Winner');
  //   //   },
  //   // });
  // }

  // getBets() {
  //   let params = new HttpParams();
  //   params = params.set('paginate', 'no');
  //   params = params.set('matchId', this.matchId);

  //   if (this.sportId == 7) {
  //     params = params.set('marketId', this.marketId);
  //   }
  //   this.api.get('bets', { params }).subscribe({
  //     next: (res: any) => {
  //       this.bets = res.data;
  //     },
  //   });
  // }

  getBets() {
    let params = new HttpParams();
    params = params.set('paginate', 'no');
    params = params.set('matchId', this.matchId);

    if (this.sportId == 7) {
      params = params.set('marketId', this.marketId);
    }

    if (this.sportId == 4) {
      this.api.get('bookmakerBets', { params }).subscribe({
        next: (res: any) => {
          this.bookmaker = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Bookmaker');
        },
      });

      this.api.get('tiedMatchBets', { params }).subscribe({
        next: (res: any) => {
          this.tied = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Tied Match');
        },
      });

      this.api.get('tossBets', { params }).subscribe({
        next: (res: any) => {
          this.toWinTheToss = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Toss');
        },
      });

      this.api.get('fancyBets', { params }).subscribe({
        next: (res: any) => {
          this.bets = res.data.filter((ele: any) => ele.is_fancy == 1);
        },
      });
    }

    if (this.sportId == 1) {
      this.api.get('goalsBets', { params }).subscribe({
        next: (res: any) => {
          this.bets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName.includes('Goals'));
        },
      });
    }

    this.api.get('matchOddsBets', { params }).subscribe({
      next: (res: any) => {
        this.matchOddsBets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Match Odds');
      },
    });

    this.api.get('winnerBets', { params }).subscribe({
      next: (res: any) => {
        this.winnerBets = res.data.filter((ele: any) => ele.is_fancy == 0 && ele.marketName == 'Winner');
      },
    });
  }

  async getFancies(id: any) {
    let params = new HttpParams();
    params = params.append('category', this.category);
    params = params.append('filter', this.priorityFilter);
    const { data, priorities }: any = await this.api.get('/matches/' + id + '/fancies', { params }).toPromise();
    const temp = [...this.fancies];
    this.priorities = [{ name: 'All', value: '' }, ...priorities];
    for (const f of temp) {
      if (!data.find((el: any) => el.ID == f.ID)) {
        const index = this.fancies.findIndex((el: any) => el.ID == f.ID);
        this.fancies.splice(index, 1);
        if (f.market_id) {
          this.socketService.leaveRoom(f.market_id);
        }
      }
    }

    const priorityHeads = ['6 over run', '10 over run', '15 over run', '20 over run'];
    const sortedData = data.sort((a: any, b: any) => {
      const aPriority = priorityHeads.findIndex(prefix => a.HeadName.toLowerCase().startsWith(prefix));
      const bPriority = priorityHeads.findIndex(prefix => b.HeadName.toLowerCase().startsWith(prefix));

      if (aPriority === -1 && bPriority === -1) return 0;
      if (aPriority === -1) return 1;
      if (bPriority === -1) return -1;

      return aPriority - bPriority;
    });

    for (const el of sortedData) {
      const existingIndex = this.fancies.findIndex((f: any) => f.ID == el.ID);
      if (existingIndex === -1) {
        this.fancies.push(el);
        if (el.market_id) {
          this.socketService.joinRoom(el.market_id);
        }
      } else {
        this.fancies[existingIndex].active = el.active;
        this.fancies[existingIndex].in_priority = el.in_priority;
        this.fancies[existingIndex].message = el.message;
        this.fancies[existingIndex].min_stack = el.min_stack;
        this.fancies[existingIndex].max_stack = el.max_stack;
      }
    }
  }

  getFancyLiability(id: any) {
    this.api.get('matches/' + id + '/fancyLiability').subscribe({
      next: (res: any) => {
        this.fancyLiability = res.data;
      },
    });
  }

  changePriorityFilter(val: any) {
    this.priorityFilter = val;
  }

  changeFancyFilter(val: any) {
    this.category = val;
    this.resultStatus = false;

    if (val === 'Session') {
      this.fancyFilter = 0;
      this.priorityFilter = 1;
    } else if (val == 'Result') {
      this.fancyFilter = 1;
      this.priorityFilter = '';
      this.resultStatus = true;
    } else {
      this.fancyFilter = 1;
      this.priorityFilter = '';
    }
  }

  getFixedValue(val: any) {
    return val.toFixed(2);
  }

  // @ts-ignore
  viewBook(runner: any, minValue = 5, needLiabilityOnly = false) {
    const r: any = [];
    const data: any = this.bets.filter((el: any) => el.SelectionId.toString() === runner.ID.toString()).sort((a: any, b: any) => (a.Odds > b.Odds ? 1 : -1));
    const min = Math.min(...data.map((a: any) => a.Odds)) - minValue;
    const max = Math.max(...data.map((a: any) => a.Odds)) + minValue;
    for (let i = min < minValue ? 0 : min; i < max; i++) {
      r.push({
        odds: i,
        value: 0,
      });
    }

    data.forEach((fancy: any) => {
      // const stake = fancy.Stack * fancy.partnership / 100;
      const stake = fancy.Stack;
      // Yes
      if (fancy.isBack === 0) {
        r.forEach((rs: any) => {
          if (rs.odds >= fancy.Odds) {
            // tslint:disable-next-line:radix
            rs.value = rs.value + (stake * fancy.volume) / 100;
          } else {
            // tslint:disable-next-line:radix
            rs.value = rs.value - stake;
          }
        });
      } else {
        r.forEach((rs: any) => {
          if (rs.odds < fancy.Odds) {
            // tslint:disable-next-line:radix
            rs.value = rs.value + stake;
          } else {
            // tslint:disable-next-line:radix
            rs.value = rs.value - (stake * fancy.volume) / 100;
          }
        });
      }
    });

    if (needLiabilityOnly) {
      const liability = Math.min(...r.map((a: any) => a.value));
      return liability < 0 ? liability : 0;
    }
    this.books = r;
    const bookModel = $('#bookModel');
    bookModel.addClass('show');
    bookModel.css('display', 'block');
    $('#alertDrop').css('display', 'block');
  }

  getMatches(id: any) {
    this.api.get('dashboard?sport_id=' + id).subscribe({
      next: (res: any) => {
        // this.matchList = res.data;
        this.matchList = res.data.filter((elem: any) => elem.matchid != this.matchId);
      },
    });
  }

  openBetSlip(market: any, runner: any, side: 'back' | 'lay' | 'auto') {
    let stake: any = '';
    let isCashout = false;

    if (!this.getIsBookmaker(market.marketid) && market.odds_limit <= 0) {
      return;
    }
    if (market.market_name === 'Toss' && side === 'lay') {
      return;
    }
    if (!runner && side == 'auto') {
      // code for cash out
      if (this.getBetCount(market.marketid) > 0) {
        const runners = market.runners;
        let redAmount = 0;
        let greenAmount = 0;

        let currentBackRedOdds = 0;
        let currentLayGreenOdds = 0;
        let greenId: any;
        let redId: any;

        for (const r of runners) {
          const pl = parseFloat(this.getProfitLoss(market.marketid, r.id));
          if (pl < 0 && !currentBackRedOdds) {
            redAmount = pl;
            currentBackRedOdds = r.back0.price;
            redId = r.id;
          }

          if (pl > 0 && !currentLayGreenOdds) {
            greenAmount = pl;
            currentLayGreenOdds = r.lay0.price;
            greenId = r.id;
          }
        }

        const backStake = (greenAmount - redAmount) / currentBackRedOdds;
        const layStake = (greenAmount - redAmount) / currentLayGreenOdds;

        if (backStake > 0 && currentBackRedOdds <= 2) {
          side = 'back';
          runner = runners.find((el: any) => el.id == redId);
          console.log(runners);
          stake = parseInt(backStake.toString());
          isCashout = true;
        }

        if (layStake > 0 && currentLayGreenOdds <= 2) {
          side = 'lay';
          runner = runners.find((el: any) => el.id == greenId);
          console.log(runners);

          stake = parseInt(layStake.toString());
          isCashout = true;
        }
        // console.log(`Place Bet of ${layStake.toFixed(2)} on Green Lay`)
        // console.log(`Place Bet of ${backStake.toFixed(2)} on Red Back`)
      } else {
        return;
      }
    }

    if (side === 'lay' && this.sportId == 7) {
      return;
    }

    if (!runner) {
      return;
    }

    if (!runner.hasOwnProperty(side + '0')) {
      return;
    }

    // clearTimeout(this.activeTimeout);
    this.minStake = market.min_stack;
    this.maxStake = market.max_stack;
    this.betType = side;
    this.market_name = market.market_name;
    this.isFancyBet = false;
    let odds = runner[side + '0'].price;

    if (!odds) {
      return;
    }

    if (this.getIsBookmaker(market.marketid)) {
      odds = parseFloat((parseFloat((odds / 100).toFixed(3)) + 1).toFixed(3));
    }

    this.betStatus = true;
    this.betVal = {
      match: this.match.matchName,
      type: this.match.market_name,
      runnerName: runner.name,
      value: odds,
      profit: '',
      side,
    };

    this.currentMarket = market;
    let stackValidation = [];
    stackValidation.push(Validators.required);
    stackValidation.push(Validators.min(market.min_stack));

    if (market.max_stack > 0) {
      stackValidation.push(Validators.max(market.max_stack));
    }

    this.betForm = this.fb.group({
      matchId: [this.match.MstCode, [Validators.required]],
      matchName: [this.match.matchName, [Validators.required]],
      selectionId: [runner.id.toString(), [Validators.required]],
      runnerName: [runner.name, [Validators.required]],
      marketId: [market.marketid, [Validators.required]],
      stake: [stake, stackValidation],
      price: [odds, [Validators.required]],
      isBack: [side == 'back' ? 0 : 1, [Validators.required]],
      deviceInfo: ['1', [Validators.required]],
      inPlay: [true, [Validators.required]],
      profit: ['', [Validators.required]],
      isCashout: [isCashout, [Validators.required]],
    });

    if (isCashout) {
      this.calProfit();
    }

    this.setTempBet();
    // new bootstrap.Tab('#home-tab').show();

    $('.desktop_betslip').css('display', 'block');
    // $('#mobile_betslip').css('display', 'block');

    if (window.innerWidth < 992) {
      new bootstrap.Modal('#mobile_betslip').show();
      $('#accordion').css('display', 'block');
    }

    // for clearing countdown interval
    clearInterval(this.countdownInterval);

    this.countdown = 8;

    this.startCountdown();
    // this.activeTimeout = setTimeout(function () {
    //   this.clearBet();
    // }, 150000);
  }

  openFancyBetSlip(fancy: any, side: any) {
    // clearTimeout(this.activeTimeout);
    this.activeFancy = fancy;
    this.isFancyBet = true;
    let odds;
    let volume;
    this.betType = side;
    this.market_name = 'Fancy';

    if (side == 'back') {
      odds = fancy['SessInptYes'];
      volume = fancy['YesValume'];
    } else {
      odds = fancy['SessInptNo'];
      volume = fancy['NoValume'];
    }

    if (!odds) {
      return;
    }

    let size = 0;
    if (side == 'back') {
      size = fancy['YesValume'];
    } else if (side == 'lay') {
      size = fancy['NoValume'];
    }
    this.betStatus = true;

    this.betVal = {
      match: this.match.matchName,
      type: 'Fancy',
      runnerName: fancy.HeadName,
      value: odds,
      profit: '',
      side,
    };

    this.currentMarket = fancy;

    let stackValidation = [];

    stackValidation.push(Validators.required);
    stackValidation.push(Validators.min(fancy.min_stack));
    if (fancy.max_stack > 0) {
      stackValidation.push(Validators.max(fancy.max_stack));
    }

    this.betForm = this.fb.group({
      matchId: [this.match.MstCode, [Validators.required]],
      matchName: [this.match.matchName, [Validators.required]],
      volume: [volume, [Validators.required]],

      selectionId: [fancy.ID.toString(), [Validators.required]],
      runnerName: [fancy.HeadName, [Validators.required]],
      marketId: [this.marketId, [Validators.required]],
      stake: ['', stackValidation],
      price: [odds, [Validators.required]],
      isBack: [side == 'back' ? 0 : 1, [Validators.required]],
      deviceInfo: ['1', [Validators.required]],
      inPlay: [true, [Validators.required]],
      profit: ['', [Validators.required]],
    });

    this.setTempBet();
    // $('#home-tab').click();
    // new bootstrap.Tab('#home-tab').show();

    $('.desktop_betslip').css('display', 'block');
    // $('#mobile_betslip').css('display', 'block');

    if (window.innerWidth < 992) {
      new bootstrap.Modal('#mobile_betslip').show();
      $('#accordion').css('display', 'block');
    }

    clearInterval(this.countdownInterval);

    this.countdown = 8;

    this.startCountdown();
    // this.activeTimeout = setTimeout(function () {
    //   this.clearBet();
    // }, 15000);
  }

  startCountdown() {
    this.countdownInterval = setInterval(() => {
      if (this.countdown > 1) {
        this.countdown = this.countdown - 1;
      } else {
        this.clearBet();
        clearInterval(this.countdownInterval); // Stop the countdown when it reaches 0
      }
    }, 1000); // Update every second (1000 milliseconds)
  }

  activeTab(e: any, id: any) {
    this.betVal = [];
    this.betStatus = false;
    const elem = $('#' + id);
    if (elem.hasClass('multinav-submenu-open')) {
      $(e.target).closest('li').removeClass('active');
      elem.removeClass('multinav-submenu-open');
    } else {
      $(e.target).closest('li').addClass('active');
      elem.addClass('multinav-submenu-open');
    }
  }

  betPlace() {
    if (this.betForm.valid && !this.submitted) {
      this.submitted = true;

      this.isLoading = true;

      // let sendRequestData = this.betForm.value;
      let sendRequestData = {
        ...this.betForm.value,
        domain: this.api.domain.value, // New value domain field
      };

      // console.log(this.api, 'apiiii');

      let url = 'bets/market';

      if (this.isFancyBet) {
        url = this.activeFancy.is_indian_fancy ? 'bets/fancy' : 'bets/line';
        sendRequestData = {
          price: this.betForm.controls['price'].value,
          side: this.betForm.controls['isBack'].value,
          stake: this.betForm.controls['stake'].value,
          typeId: this.activeFancy.TypeID,
          matchId: this.activeFancy.MatchID,
          marketId: this.betForm.controls['marketId'].value,
          fancyId: this.activeFancy.ID,
          selectionId: this.activeFancy.ind_fancy_selection_id,
          fHeadName: this.activeFancy.HeadName,
          sessInpYes: this.activeFancy.SessInptYes,
          sessInpNo: this.activeFancy.SessInptNo,
          sportId: this.activeFancy.SprtId,
          pointDiff: this.activeFancy.pointDiff,
          deviceDesc: this.parser.getResult().os.name + ' | ' + this.parser.getResult().browser.name,
          sessSizeYes: this.activeFancy.YesValume,
          sessSizeNo: this.activeFancy.NoValume,
        };
      } else {
        sendRequestData = { ...sendRequestData, sportId: this.sportId };
      }

      // console.log(sendRequestData);

      // this.clearBet();
      clearInterval(this.countdownInterval);
      this.api.post(url, sendRequestData).subscribe({
        next: (rs: any) => {
          this.notificationMsg = rs.message;
          if (this.notificationMsg == 'Bet Placed') {
            this.notificationMsg = 'Bet Placed Successfully';
          }
          this.errorMsgStatus = rs.status;
          // this.betPlaced();
          console.log(rs);
          // if (rs.hasOwnProperty('status') && rs.status == true) {
          if (rs.hasOwnProperty('message') && rs.message != null) {
            this.betPlaced();
          }
          // }

          // else {
          //   if (rs.hasOwnProperty('message') && rs.message != null) {
          //     this.toasterService.error(rs.message);
          //   }
          // }
          this.getBets();
          this.getFancyLiability(this.activeFancy?.MatchID);

          setTimeout(() => {
            this.isLoading = false;
            this.clearBet();
            $('.desktop_betslip').css('display', 'none');
            // this.loaderService.toggle(false);
          }, 1000);
        },

        error: (err: any) => {
          this.clearBet();
          setTimeout(() => {
            this.isLoading = false;
            $('.desktop_betslip').css('display', 'none');
            // this.loaderService.toggle(false);
          }, 1000);
        },
      });
    } else {
      // @ts-ignore
      if (this.betForm.controls['stake'].status != 'VALID' && this.betForm.controls.stake.errors.min) {
        // @ts-ignore
        this.showValidation('stake value is greater than or equal to : ' + this.betForm.controls.stake.errors.min.min);
      }
      // @ts-ignore
      if (this.betForm.controls['stake'].status != 'VALID' && this.betForm.controls.stake.errors.max) {
        // @ts-ignore
        this.showValidation('stake value is less than or equal to : ' + this.betForm.controls.stake.errors.max.max);
      }
      // @ts-ignore
      if (this.betForm.controls['price'].status != 'VALID' && this.betForm.controls.price.errors.max.max) {
        // @ts-ignore
        this.showValidation('Odds value max length required : ' + this.betForm.controls.price.errors.max.max);
      }

      this.clearBet();
    }
  }

  stockValue(val: any) {
    val = Number(this.betForm.controls['stake'].value) + Number(val);
    this.betForm.controls['stake'].setValue(val);
    const stake = val;
    const odds = this.betForm.controls['price'].value;
    const profit = Math.round(odds * stake - stake);
    this.betForm.controls['profit'].setValue(profit);
    this.setTempBet();
  }

  clearBet() {
    this.betVal = [];
    this.betForm.controls['stake'].setValue(0);
    this.betStatus = false;
    this.tempBet = null;
    this.currentMarket = null;
    // new bootstrap.Tab('#profile-tab').show();
    $('#mobile_betslip').modal('hide');
    $('#accordion').css('display', 'none');
    $('#alertDrop').css('display', 'none');
    $('.desktop_betslip').css('display', 'none');
    // $('#mobile_betslip').css('display', 'none');
    this.submitted = false;
    // for clearing countdown interval
    clearInterval(this.countdownInterval);
  }

  calProfit() {
    const stake = this.betForm.controls['stake'].value;
    const odds = this.betForm.controls['price'].value;
    // const profit = Math.round((odds * stake) - stake);
    let profit;
    if (this.market_name == 'Fancy') {
      const volume = this.betForm.controls['volume'].value;
      // Session fancy
      if (this.activeFancy.is_indian_fancy) {
        if (this.betForm.controls['isBack'].value == 0) {
          profit = (volume * stake) / 100;
        } else if (this.betForm.controls['isBack'].value == 1) {
          profit = stake;
        }
      } else {
        // Line fancy
        profit = stake;
      }
    } else {
      profit = Math.round(odds * stake - stake);
    }
    this.betVal.profit = profit;
    this.betForm.controls['profit'].setValue(profit);
  }

  clearStake() {
    this.betForm.controls['stake'].setValue(0);
    this.betForm.controls['profit'].setValue(0);
  }

  increment(val: any = null) {
    let odds = this.betForm.controls['stake'].value;
    if (val || val == 0 || val == '00') {
      odds = '' + odds + val;
    } else {
      odds = Math.abs(Number(odds) + Number(1));
    }
    odds = Number(odds);
    this.betForm.controls['stake'].setValue(Number(odds.toFixed(2)));
    this.calProfit();
    this.setTempBet();
  }

  decrement(val: any = null) {
    let odds = this.betForm.controls['stake'].value;
    if (val) {
      odds = Math.floor(odds / 10);
    } else {
      odds = Number(odds) - Number(1);
    }
    this.betForm.controls['stake'].setValue(Number(odds.toFixed(2)));
    this.calProfit();
    this.setTempBet();
  }

  getProfitLoss(marketId: any, selectionId: any) {
    const bets = [...this.matchOddsBets, ...this.bookmaker, ...this.tied, ...this.toWinTheToss, ...this.bets, ...this.winnerBets].filter((el: any) => el.MarketId === marketId);

    if (this.tempBet && this.betForm.valid && !this.isFancyBet) {
      if (this.tempBet.MarketId === marketId) {
        this.tempBet.P_L = this.betForm.get('profit')?.value;
        this.tempBet.partnership = 100;
        const index = [...this.matchOddsBets, ...this.bookmaker, ...this.tied, ...this.toWinTheToss, ...this.bets, ...this.winnerBets].findIndex((el: any) => el.MstCode === 0);
        if (index > -1) {
          bets[index] = this.tempBet;
        } else {
          bets.push(this.tempBet);
        }
      }
    }

    let profitLoss = 0;
    bets.forEach((b: any) => {
      if (b.Stack == '') {
        b.Stack = 0;
      }
      if (b.P_L == '') {
        b.P_L = 0;
      }

      if (b.isBack.toString() === '0') {
        if (b.SelectionId.toString() === selectionId.toString()) {
          const pl = (parseFloat(b.P_L) * 100) / 100;
          profitLoss = profitLoss + pl;
        } else {
          const pl = (-parseFloat(b.Stack) * 100) / 100;
          profitLoss = profitLoss + pl;
        }
      } else {
        if (b.SelectionId.toString() === selectionId.toString()) {
          const pl = (-parseFloat(b.P_L) * 100) / 100;
          profitLoss = profitLoss + pl;
        } else {
          const pl = (parseFloat(b.Stack) * 100) / 100;
          profitLoss = profitLoss + pl;
        }
      }
    });

    return Number(profitLoss).toFixed(2);
  }

  setTempBet() {
    const { selectionId, stake, marketId } = this.betForm.value;
    this.tempBet = Object.assign(
      {
        id: 0,
        SelectionId: selectionId,
        Stack: stake,
        MarketId: marketId,
      },
      this.betForm.value
    );
  }

  // viewBook(runner:any, minValue = 5, needLiabilityOnly = false) {
  //   const r: any = [];
  //   const data: any = this.bets.filter((el:any) => el.SelectionId.toString() === runner.ind_fancy_selection_id.toString())
  //     .sort((a:any, b:any )=> (a.Odds > b.Odds) ? 1 : -1);
  //   const min = Math.min(...data.map((a:any) => a.Odds)) - minValue;
  //   const max = Math.max(...data.map((a:any) => a.Odds)) + minValue;
  //   for (let i = min < minValue ? 0 : min; i < max; i++) {
  //     r.push({
  //       odds: i,
  //       value: 0
  //     });
  //   }

  //   data.forEach((fancy :any) => {
  //     // const stake = fancy.Stack * fancy.partnership / 100;
  //     const stake = fancy.Stack * 100 / 100;
  //     // Yes
  //     if (fancy.isBack === 0) {
  //       r.forEach((rs:any) => {
  //         if (rs.odds >= fancy.Odds) {
  //           // tslint:disable-next-line:radix
  //           rs.value = rs.value + ((stake * fancy.volume) / 100);
  //         } else {
  //           // tslint:disable-next-line:radix
  //           rs.value = rs.value - stake;
  //         }
  //       });
  //     } else {
  //       r.forEach((rs:any) => {
  //         if (rs.odds < fancy.Odds) {
  //           // tslint:disable-next-line:radix
  //           rs.value = rs.value + stake;
  //         } else {
  //           // tslint:disable-next-line:radix
  //           rs.value = rs.value - ((stake * fancy.volume) / 100);
  //         }
  //       });

  //     }
  //   });

  //   if (needLiabilityOnly) {
  //     const liability = Math.min(...r.map((a:any) => a.value));
  //     return liability < 0 ? liability : 0;
  //   }
  //   this.books = r;
  //   $('#bookModel').addClass('show');
  //   $('#bookModel').css('display', 'block');
  //   $('#alertDrop').css('display', 'block');
  // }

  deactiveModel() {
    const bookModel = $('#bookModel');
    bookModel.removeClass('show');
    bookModel.css('display', 'none');

    $('#alertDrop').css('display', 'none');

    const matchedUnmatched = $('#Matched-Unmatched');
    matchedUnmatched.removeClass('show');
    matchedUnmatched.css('display', 'none');
  }

  showBetsModel() {
    const ids = $('#Matched-Unmatched');
    if (ids.hasClass('show')) {
      ids.removeClass('show');
      ids.css('display', 'none');
      $('#alertDrop').css('display', 'none');
    } else {
      ids.addClass('show');
      ids.css('display', 'block');
      $('#alertDrop').css('display', 'block');
    }
  }

  getStatus(market: any, runner: any, match?: any) {
    if (['CLOSED', 'CLOSE', 'SUSPENDED', 'SUSPEND', 'BALL RUNNING'].indexOf(market.status) > -1) {
      return market.status;
    } else if (runner.status !== 'ACTIVE' && this.getIsBookmaker(market.marketid)) {
      return runner.status == undefined ? 'SUSPENDED' : runner.status;
    }

    return false;
  }

  marketSuspended(market: any, runner: any, match?: any) {
    if (['CLOSED', 'CLOSE', 'SUSPENDED', 'SUSPEND'].indexOf(market.status) > -1) {
      return true;
    } else if (runner.status !== 'ACTIVE' && this.getIsBookmaker(market.marketid)) {
      return runner.status == undefined ? true : false;
    }

    return runner?.back0?.price == 0 && runner?.lay0?.price == 0;
  }

  getIsBookmaker(id: any) {
    return !!id.includes('B');
  }

  getFancyStatus(fancy: any) {
    if (fancy.status == 'OPEN') {
      if (fancy.SessInptNo === 0 && fancy.SessInptYes === 0) {
        return 'SUSPENDED';
      }
    }
    return fancy.status;
  }

  showValidation(msg: any) {
    // this.toasterService.error(msg);
  }

  getBetCount(id: any) {
    return this.matchOddsBets.filter((el: any) => el.MarketId === id).length;
  }

  getLiveScore() {
    this.showTv = false;
    this.showScore = !this.showScore;
  }

  getLiveTv() {
    this.showTv = !this.showTv;
    this.showScore = false;
  }
  closeTv() {
    this.showTv = false;
  }

  trackByMarket(index: any, item: any) {
    return item.marketid;
  }

  inView(ele: any) {
    ele.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'start' });
  }
  ngOnInit(): void {
    // Bootstrap tooltip initialization
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }
  ngOnDestroy() {
    this.refreshData = false;
    this.socketService.manageRoom(this.socketArray, false);
    this.socketService.manageRoom(
      this.fancies.filter((el: any) => el.market_id).map((el: any) => el.market_id),
      false
    );

    clearInterval(this.countdownInterval);

    this.subs.unsubscribe();
    this.socketService.leaveRoom('FANCY' + this.matchId, '');
    this.socketService.leaveRoom('UPDATE_MARKETS' + this.matchId, '');
    this.socketService.leaveRoom('UPDATE_FANCY' + this.matchId, '');
    this.socketService.leaveRoom('MATCH_UPDATE_DATA:' + this.matchId, '');
    this.socketService.leaveRoom('MARKET_UPDATE_DATA:' + this.matchId, '');
    this.socketService.leaveRoom('BETS_UPDATE_DATA:' + this.userData.mstrid + '_' + this.matchId, '');
  }
}
