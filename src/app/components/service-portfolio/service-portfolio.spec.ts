import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicePortfolio } from './service-portfolio';

describe('ServicePortfolio', () => {
  let component: ServicePortfolio;
  let fixture: ComponentFixture<ServicePortfolio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServicePortfolio]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServicePortfolio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
