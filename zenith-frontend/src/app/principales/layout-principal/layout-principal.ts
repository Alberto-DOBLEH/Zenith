import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../../compartidos/sidebar/sidebar';
import { UiService } from '../../core/servicios/ui.service';

@Component({
  selector: 'app-layout-principal',
  imports: [RouterOutlet, Sidebar],
  templateUrl: './layout-principal.html',
  styleUrl: './layout-principal.css',
})
export class LayoutPrincipal {
  private readonly uiService = inject(UiService);

  readonly sidebarAbierta = this.uiService.sidebarAbierta;

  alternarSidebar() {
    this.uiService.sidebarAbierta.update((abierta) => !abierta);
  }
}
