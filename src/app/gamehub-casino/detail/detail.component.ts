import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from 'src/app/_service/api.service';
import { FooterComponent } from 'src/app/footer/footer.component';
import { HeaderComponent } from 'src/app/header/header.component';
import { SafeUrlPipe } from 'src/app/safe-url.pipe';
import { SidebarComponent } from 'src/app/sidebar/sidebar.component';
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
  standalone: true,
  imports: [HeaderComponent, SidebarComponent, FooterComponent, RouterLink, CommonModule, SafeUrlPipe],
})
export class DetailComponent {
  url: any;
  parser: any;
  constructor(private api: ApiService, private activatedRoute: ActivatedRoute) {
    this.activatedRoute.params.subscribe({
      next: (params: any) => {
        this.api.post('gamehub/gameUrl', params).subscribe({
          next: (value: any) => {
            this.url = value.data;
          },
        });
      },
    });
  }
}
