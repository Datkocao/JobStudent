import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonBadge, IonFooter, IonIcon, IonToolbar } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { BadgeService } from '../../core/notifications/badge.service';
import { navItemsFor } from '../nav-items';

/** Thanh điều hướng dưới cùng, chỉ hiện trên màn hình nhỏ (màn hình rộng đã có sidebar). */
@Component({
  selector: 'app-footer',
  imports: [TranslatePipe, IonBadge, IonFooter, IonToolbar, IonIcon, RouterLink, RouterLinkActive],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class Footer {
  private readonly user = inject(AuthService).user;
  protected readonly badges = inject(BadgeService);
  protected readonly items = computed(() => navItemsFor(this.user()?.role));
}
