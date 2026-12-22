import { Routes } from '@angular/router';
import { Landpage } from './components/landpage/landpage';
import { ContactUs } from './components/contact-us/contact-us';
import { ServicePortfolio } from './components/service-portfolio/service-portfolio';

export const routes: Routes = [
  { path: '', component: Landpage, title: 'MOVEX' },
  { path: 'contact-us', component: ContactUs, title: 'MOVEX | Contact Us' },
  { path: 'services', component: ServicePortfolio, title: 'MOVEX | Services' },
  { path: '**', component: Landpage, title: 'MOVEX' },
];
