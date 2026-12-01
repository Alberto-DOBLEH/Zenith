import { Injectable, signal } from '@angular/core';

const CLAVE_COLAPSADA = 'zenith_sidebar_colapsada';

@Injectable({ providedIn: 'root' })
export class UiService {
    readonly sidebarAbierta = signal(false);

    readonly sidebarColapsada = signal(
        typeof localStorage !== 'undefined' && localStorage.getItem(CLAVE_COLAPSADA) === '1'
    );

    alternarSidebarColapsada() {
        this.sidebarColapsada.update((colapsada) => {
            const nueva = !colapsada;
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(CLAVE_COLAPSADA, nueva ? '1' : '0');
            }
            return nueva;
        });
    }
}
