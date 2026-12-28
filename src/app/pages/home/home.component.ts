import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { whatsappUrl } from '../../core/whatsapp';
import { SERVICES, STATS } from '../../data/site.data';
import { NewsletterComponent } from '../../shared/newsletter.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { CountUpDirective } from '../../shared/count-up.directive';
import { MossStageComponent } from './moss-stage.component';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, NewsletterComponent, CountUpDirective, MossStageComponent, RevealDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly services = SERVICES;
  protected readonly stats = STATS;
  protected readonly whatsapp = whatsappUrl('¡Hola The King Moss! Quiero información sobre sus productos.');
  protected readonly whatsappBulk = whatsappUrl('¡Hola The King Moss! Quiero cotizar un pedido por volumen.');
}
