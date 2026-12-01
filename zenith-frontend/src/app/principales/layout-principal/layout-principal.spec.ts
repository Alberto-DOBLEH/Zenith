import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { LayoutPrincipal } from './layout-principal';

describe('LayoutPrincipal', () => {
  let component: LayoutPrincipal;
  let fixture: ComponentFixture<LayoutPrincipal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayoutPrincipal],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LayoutPrincipal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('abre y cierra el menú móvil', () => {
    expect(component.sidebarAbierta()).toBe(false);
    component.alternarSidebar();
    expect(component.sidebarAbierta()).toBe(true);
    component.alternarSidebar();
    expect(component.sidebarAbierta()).toBe(false);
  });
});
