import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/servicios/auth.service';
import { esModoDemo } from '../../core/demo/demo-data';
import { UiService } from '../../core/servicios/ui.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  private readonly uiService = inject(UiService);
  private readonly authService = inject(AuthService);

  readonly abierta = this.uiService.sidebarAbierta;
  readonly colapsada = this.uiService.sidebarColapsada;
  readonly modoDemo = esModoDemo();

  cerrar() {
    this.uiService.sidebarAbierta.set(false);
  }

  alternarColapsada() {
    this.uiService.alternarSidebarColapsada();
  }

  fotoPerfil(): string {
    const usuario = this.authService.usuario();
    if (usuario?.foto_perfil) return usuario.foto_perfil;
    if (usuario?.avatar) return `/assets/avatares/av-${usuario.avatar}.png`;
    return 'zenith_icon_app.png';
  }

  nombreUsuario(): string {
    const usuario = this.authService.usuario();
    if (!usuario) return 'Mi perfil';
    return `${usuario.nombre} ${usuario.primer_apellido}`.trim();
  }

  correoUsuario(): string {
    return this.authService.usuario()?.correo ?? '';
  }

  salir() {
    this.authService.cerrarSesion();
  }
}
