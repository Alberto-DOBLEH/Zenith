import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from './auth.service';
import { TOKEN_DEMO, esModoDemo } from '../demo/demo-data';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => localStorage.clear());

  it('inicia una sesión de demostración sin backend', () => {
    const auth = TestBed.inject(AuthService);

    auth.iniciarDemo();

    expect(auth.token()).toBe(TOKEN_DEMO);
    expect(auth.estaAutenticado).toBe(true);
    expect(auth.usuario()?.correo).toBe('demo@zenith.app');
    expect(esModoDemo()).toBe(true);
  });
});
