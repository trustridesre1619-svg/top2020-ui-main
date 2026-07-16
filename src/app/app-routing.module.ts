import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './_helpers/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login-m', pathMatch: 'full' },
  {
    path: 'login-m',
    loadComponent: () => import('./login-main/login-main.component').then(m => m.LoginMainComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.component').then(m => m.HomeComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'in-play',
    loadComponent: () => import('./in-play/in-play.component').then(m => m.InPlayComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'profit-loss',
    loadComponent: () => import('./profit-loss/profit-loss.component').then(m => m.ProfitLossComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'event/:event_id/:market_id/:sport_id',
    loadComponent: () => import('./event/event.component').then(m => m.EventComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'change-password',
    loadComponent: () => import('./change-password/change-password.component').then(m => m.ChangePasswordComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'account-statement',
    loadComponent: () => import('./account-statement/account-statement.component').then(m => m.AccountStatementComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'ledger',
    loadComponent: () => import('./account-statement/account-statement.component').then(m => m.AccountStatementComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'ledger/:matchid',
    loadComponent: () => import('./ledger-match/ledger-match.component').then(m => m.LedgerByMatchComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'bet-history',
    loadComponent: () => import('./bat-history/bat-history.component').then(m => m.BatHistoryComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'stake-value',
    loadComponent: () => import('./button-value/button-value.component').then(m => m.ButtonValueComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'profit-loss',
    loadComponent: () => import('./profit-loss/profit-loss.component').then(m => m.ProfitLossComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'deposit',
    loadComponent: () => import('./deposit/deposit.component').then(m => m.DepositComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'withdraw',
    loadComponent: () => import('./withdraw/withdraw.component').then(m => m.WithdrawComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'wallet-home',
    loadComponent: () => import('./wallet-home/wallet-home.component').then(m => m.WalletHomeComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'request',
    loadComponent: () => import('./request/request.component').then(m => m.RequestComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'banks',
    loadComponent: () => import('./bank-details/bank-details.component').then(m => m.BankDetailsComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'poker',
    loadComponent: () => import('./poker/poker.component').then(m => m.PokerComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'poker/detail/:id',
    loadComponent: () => import('./poker/detail/detail.component').then(m => m.DetailComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'pokerUrl',
    loadComponent: () => import('./poker-url/poker-url.component').then(m => m.PokerUrlComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'gamesPoker',
    loadComponent: () => import('./games-poker/games-poker.component').then(m => m.GamesPokerComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'kingCasino',
    loadComponent: () => import('./king-casino/king-casino.component').then(m => m.KingCasinoComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'gamesCasino',
    loadComponent: () => import('./games-casino/games-casino.component').then(m => m.GamesCasinoComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'dreamCasino',
    loadComponent: () => import('./dream-casino/dream-casino.component').then(m => m.DreamCasinoComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'dreamCasino/game/:game_code',
    loadComponent: () => import('./dream-casino/detail/detail.component').then(m => m.DetailComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'gamehubCasino',
    loadComponent: () => import('./gamehub-casino/gamehub-casino.component').then(m => m.GamehubCasinoComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'gamehubCasino/game/:gameId',
    loadComponent: () => import('./gamehub-casino/detail/detail.component').then(m => m.DetailComponent),
    canActivate: [AuthGuard],
  },

  {
    path: 'password-history',
    loadComponent: () => import('./password-history/password-history.component').then(m => m.PasswordHistoryComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'login-history',
    loadComponent: () => import('./login-history/login-history.component').then(m => m.LoginHistoryComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'rules',
    loadComponent: () => import('./rules/rules.component').then(m => m.RulesComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'userhome',
    loadComponent: () => import('./userhome/userhome.component').then(m => m.UserhomeComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'setting',
    loadComponent: () => import('./setting/setting.component').then(m => m.SettingComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'results',
    loadComponent: () => import('./results/results.component').then(m => m.ResultsComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'tournament',
    loadComponent: () => import('./tournament/tournament.component').then(m => m.TournamentComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'gamesList',
    loadComponent: () => import('./games-list/games-list.component').then(m => m.GamesListComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'logs',
    loadComponent: () => import('./logs/logs.component').then(m => m.LogsComponent),
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'top' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
