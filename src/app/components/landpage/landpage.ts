import { Component } from '@angular/core';
import { Hero } from './hero/hero';
import { AboutUs } from './about-us/about-us';
import { Services } from './services/services';
import { OurWork } from './our-work/our-work';
import { Faqs } from './faqs/faqs';
import { Navbar } from '../navbar/navbar';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-landpage',
  imports: [Hero, AboutUs, Services, OurWork, Faqs, Navbar, Footer],
  templateUrl: './landpage.html',
  styleUrl: './landpage.scss',
})
export class Landpage {}
