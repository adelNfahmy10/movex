import { Routes } from '@angular/router';
import { Landpage } from './components/landpage/landpage';
import { ContactUs } from './components/contact-us/contact-us';

export const routes: Routes = [
  { path: '', component: Landpage, title: 'MOVEX' },
  { path: 'contact-us', component: ContactUs, title: 'MOVEX | Contact Us' },
  { path: '**', component: Landpage, title: 'MOVEX' },
];
