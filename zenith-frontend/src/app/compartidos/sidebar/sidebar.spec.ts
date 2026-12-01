import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Sidebar } from './sidebar';
import { AuthService } from '../../core/servicios/auth.service';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('colapsa y expande el sidebar', () => {
    const inicial = component.colapsada();
    component.alternarColapsada();
    expect(component.colapsada()).toBe(!inicial);
  });

  it('muestra el nombre del usuario en el pie', () => {
    const authService = TestBed.inject(AuthService);
    authService.usuario.set({
      id_usuario: 1,
      nombre: 'Alberto',
      primer_apellido: 'Doble',
      correo: 'alberto@zenith.test',
      telefono: '',
      username: 'alberto',
      estado: 'ACTIVO'
    });

    expect(component.nombreUsuario()).toBe('Alberto Doble');
    expect(component.correoUsuario()).toBe('alberto@zenith.test');
  });
});
