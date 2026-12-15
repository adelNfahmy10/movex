import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { NgOptimizedImage, isPlatformBrowser } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Hero } from '../hero/hero';
import { AboutUs } from '../about-us/about-us';

/* ------------------------------------------------------------------
   3D "STAGE" CONFIG
   A dark stage floor, a soft spotlight beam, drifting dust and the
   MOVEX mark. One state per [data-scene] section; the camera dollies
   forward over the floor while you scroll.
------------------------------------------------------------------ */
interface Rig {
  cx: number;
  cy: number;
  cz: number; // camera
  tx: number;
  ty: number;
  tz: number; // look-at
  lx: number;
  ly: number;
  lz: number;
  lr: number;
  ls: number; // logo pose
  beam: number; // spotlight strength 0..1
}

const BG_COLOR = 0x120026;
const FLOOR_Y = -3.2;
const DUST_COUNT = 700;

const WORLD_STATES: Rig[] = [
  {
    cx: 0,
    cy: 0.8,
    cz: 16,
    tx: 0,
    ty: 0.3,
    tz: 0,
    lx: 5.2,
    ly: 0.4,
    lz: 0,
    lr: -0.3,
    ls: 1.1,
    beam: 1,
  }, // hero
  {
    cx: -2,
    cy: 1,
    cz: 13,
    tx: -4,
    ty: 0.5,
    tz: -2,
    lx: -5,
    ly: 0.6,
    lz: -2,
    lr: 1.2,
    ls: 0.7,
    beam: 0.8,
  }, // about
  {
    cx: 1,
    cy: 0.5,
    cz: 6,
    tx: 3,
    ty: 0.5,
    tz: -8,
    lx: 5,
    ly: 0.5,
    lz: -8,
    lr: 2.4,
    ls: 0.9,
    beam: 0.8,
  }, // services
  {
    cx: 0,
    cy: 1.5,
    cz: -2,
    tx: -3,
    ty: 0.3,
    tz: -14,
    lx: -6,
    ly: 0.4,
    lz: -14,
    lr: 3.6,
    ls: 0.9,
    beam: 0.7,
  }, // work
  {
    cx: 0,
    cy: 1,
    cz: -10,
    tx: 0,
    ty: 0.5,
    tz: -24,
    lx: 0,
    ly: 0.5,
    lz: -24,
    lr: 4.8,
    ls: 1.2,
    beam: 0.6,
  }, // vision
  {
    cx: 0,
    cy: 1.3,
    cz: -18,
    tx: 0,
    ty: 0.6,
    tz: -32,
    lx: 0,
    ly: 0.6,
    lz: -32,
    lr: 6.28,
    ls: 1.7,
    beam: 1,
  }, // contact
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ReactiveFormsModule, NgOptimizedImage, Hero, AboutUs],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements AfterViewInit, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly zone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  @ViewChild('pageRoot', { static: true }) pageRoot!: ElementRef<HTMLDivElement>;
  @ViewChild('worldHost', { static: true }) worldHost!: ElementRef<HTMLDivElement>;
  @ViewChild('eventsGallery', { static: true }) eventsGallery!: ElementRef<HTMLDivElement>;

  // ==================================================
  // CONTENT  (from the MOVEX company profile)
  // ==================================================

  currentYear = new Date().getFullYear();

  contact = {
    email: 'movexproductions@gmail.com',
    phone: '+201145278000',
    phoneLabel: '+20 11 45278000',
    whatsapp: '201145278000',
  };

  socials = [
    { name: 'Instagram', url: 'https://linktr.ee/movexproductions' },
    { name: 'Facebook', url: 'https://linktr.ee/movexproductions' },
    { name: 'TikTok', url: 'https://linktr.ee/movexproductions' },
    { name: 'WhatsApp', url: 'https://wa.me/201145278000' },
  ];

  eventTypes = [
    'Graduation ceremonies',
    'Conferences',
    'Corporate gatherings',
    'Product launches',
    'Brand activations',
    'Team building',
    'Employee engagement',
    'Company events',
    'Annual meetings',
  ];

  marqueeItems = this.eventTypes;

  services = [
    {
      title: 'Planning & Management',
      description: 'From the first spark of an idea to a detailed, time-boxed plan.',
      points: ['End-to-end event planning', 'Budget management', 'Venue selection & negotiation'],
      image: {
        src: 'images/planning.jpg',
        w: 1600,
        h: 1067,
        alt: 'Team planning an event around a table',
      },
    },
    {
      title: 'Coordination & Execution',
      description: 'Everything on the ground runs to the minute.',
      points: ['Stage, décor, lighting & sound', 'Guest management', 'On-site supervision'],
      image: {
        src: 'images/venue-entrance.jpg',
        w: 1600,
        h: 1065,
        alt: 'Decorated venue entrance with red carpet',
      },
    },
    {
      title: 'Vendors Management',
      description: 'One trusted supply chain, one point of contact.',
      points: [
        'Sound, lighting, catering & media',
        'Banners, roll-ups & invitations',
        'Quality & delivery control',
      ],
      image: {
        src: 'images/led-stage.jpg',
        w: 1600,
        h: 1067,
        alt: 'Theatre with a large LED stage screen',
      },
    },
    {
      title: 'Corporate Events Portfolio',
      description: 'Corporate formats that create real impact.',
      points: [
        'Conferences & annual meetings',
        'Launches & brand activations',
        'Team building & gatherings',
      ],
      image: {
        src: 'images/confetti-stage.jpg',
        w: 1600,
        h: 1068,
        alt: 'Confetti over a crowd in front of LED walls',
      },
    },
  ];

  shots = [
    {
      src: 'images/red-carpet.jpg',
      w: 1600,
      h: 1067,
      title: 'Open-air graduation',
      category: 'GRADUATION',
      alt: 'Red carpet leading to an open-air graduation stage',
    },
    {
      src: 'images/congrats.jpg',
      w: 849,
      h: 1273,
      title: 'Congratulations stage',
      category: 'GRADUATION',
      alt: 'Graduate speaking at a podium in front of an LED screen',
    },
    {
      src: 'images/caps-toss.jpg',
      w: 1600,
      h: 1068,
      title: 'The cap toss',
      category: 'GRADUATION',
      alt: 'Graduates throwing their caps in a theatre',
    },
    {
      src: 'images/confetti-stage.jpg',
      w: 1600,
      h: 1068,
      title: 'Confetti finale',
      category: 'STAGE & PRODUCTION',
      alt: 'Confetti over a crowd in front of LED walls',
    },
    {
      src: 'images/grad-letters.jpg',
      w: 1600,
      h: 1065,
      title: 'GRAD marquee letters',
      category: 'STAGE & PRODUCTION',
      alt: 'Illuminated GRAD letters on a red-curtain stage',
    },
    {
      src: 'images/pyro.jpg',
      w: 1600,
      h: 1067,
      title: 'Pyro & fire effects',
      category: 'STAGE & PRODUCTION',
      alt: 'Stage fire effects at a night ceremony',
    },
    {
      src: 'images/led-stage.jpg',
      w: 1600,
      h: 1067,
      title: 'LED stage design',
      category: 'STAGE & PRODUCTION',
      alt: 'Theatre with a large MOVEX LED stage screen',
    },
    {
      src: 'images/venue-entrance.jpg',
      w: 1600,
      h: 1065,
      title: 'Venue entrance',
      category: 'DESIGN & SETUP',
      alt: 'Decorated venue entrance with red carpet and banners',
    },
  ];

  vision = {
    title: 'To be the region’s most trusted name in event production.',
    description:
      'We aim to be the leading strategic partner for corporate events, delivering innovative and impactful experiences that strengthen brand identity and leave a lasting impression, where every detail is intentional and every moment lands.',
  };

  mission = {
    title: 'To turn ideas into living experiences.',
    description:
      'Through creativity, precision and relentless execution, we design and deliver high-quality events built on a deep understanding of our clients’ needs, using the latest technologies and trends to make every event modern, engaging and impactful.',
  };

  facts = [
    { value: '2018', label: 'Founded in Egypt' },
    { value: '9', label: 'Event formats' },
    { value: '1', label: 'Team, concept to show day' },
  ];

  principles = [
    {
      title: 'Driven by creativity',
      description: 'Concepts and design that turn an idea into an experience people remember.',
    },
    {
      title: 'Powered by strategy',
      description: 'Clear objectives, detailed timelines and managed budgets from day one.',
    },
    {
      title: 'Executed with precision',
      description: 'Trusted vendors, on-site supervision and quality control down to the minute.',
    },
  ];

  // ==================================================
  // FORM
  // ==================================================

  contactForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s()-]{8,20}$/)]],
    email: ['', [Validators.email]],
    type: [''],
    date: [''],
    message: [''],
  });

  submitting = false;
  sent = false;

  isInvalid(controlName: string): boolean {
    const control = this.contactForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submitContact(): void {
    if (!this.isBrowser) return;

    if (this.contactForm.invalid || this.submitting) {
      this.contactForm.markAllAsTouched();
      const form = this.pageRoot.nativeElement.querySelector('.contact-form');
      if (form && !this.reducedMotion) {
        gsap.fromTo(
          form,
          { x: -5 },
          { x: 5, duration: 0.08, repeat: 5, yoyo: true, clearProps: 'x' },
        );
      }
      return;
    }

    this.submitting = true;
    const v = this.contactForm.getRawValue();

    const message = [
      'Hello MOVEX!',
      '',
      `Name: ${v.name}`,
      `Phone: ${v.phone}`,
      `Email: ${v.email || 'Not specified'}`,
      `Event type: ${v.type || 'Not specified'}`,
      `Date: ${v.date || 'Not specified'}`,
      '',
      `Details: ${v.message || 'No additional details'}`,
    ].join('\n');

    window.open(
      `https://wa.me/${this.contact.whatsapp}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );

    this.submitting = false;
    this.sent = true;
    this.contactForm.reset({ type: '' });
    this.cdr.markForCheck();
  }

  // ==================================================
  // MENU / NAVIGATION
  // ==================================================

  menuOpen = false;
  private lenis?: Lenis;

  toggleMenu(): void {
    if (!this.isBrowser) return;
    this.setMenu(!this.menuOpen);

    if (this.menuOpen && !this.reducedMotion) {
      gsap.fromTo(
        this.pageRoot.nativeElement.querySelectorAll('.mobile-menu-inner > *'),
        { y: 35, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out' },
      );
    }
  }

  private setMenu(open: boolean): void {
    this.menuOpen = open;
    if (open) {
      this.lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else {
      this.lenis?.start();
      document.documentElement.style.overflow = '';
    }
    this.cdr.markForCheck();
  }

  navigateTo(event: Event, target: string): void {
    event.preventDefault();
    if (!this.isBrowser) return;

    if (this.menuOpen) this.setMenu(false);

    const element = this.pageRoot.nativeElement.querySelector<HTMLElement>(`#${target}`);
    if (!element) return;

    if (this.lenis) {
      this.lenis.scrollTo(element, { offset: 0, duration: 1.6 });
    } else {
      element.scrollIntoView({ behavior: this.reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  private get reducedMotion(): boolean {
    return !this.isBrowser || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // ==================================================
  // MAGNETIC INTERACTION
  // ==================================================

  magnetMove(event: PointerEvent): void {
    if (!this.isBrowser || this.reducedMotion || window.matchMedia('(pointer: coarse)').matches)
      return;
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: (event.clientX - r.left - r.width / 2) * 0.18,
      y: (event.clientY - r.top - r.height / 2) * 0.18,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  magnetReset(event: PointerEvent): void {
    if (!this.isBrowser) return;
    const el = event.currentTarget as HTMLElement | null;
    if (el)
      gsap.to(el, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
  }

  // ==================================================
  // CUSTOM CURSOR  (pure DOM, no change detection needed)
  // ==================================================

  private cursorRoot?: HTMLElement;
  private moveDot?: { x: (v: number) => void; y: (v: number) => void };
  private moveRing?: { x: (v: number) => void; y: (v: number) => void };

  private readonly onPointerMove = (e: PointerEvent): void => {
    this.cursorRoot?.classList.add('cursor-visible');
    this.moveDot?.x(e.clientX);
    this.moveDot?.y(e.clientY);
    this.moveRing?.x(e.clientX);
    this.moveRing?.y(e.clientY);
  };

  private readonly onPointerOver = (e: PointerEvent): void => {
    const hot = (e.target as HTMLElement | null)?.closest(
      'a, button, input, textarea, select, .work-card, .service-item',
    );
    this.cursorRoot?.classList.toggle('cursor-hot', !!hot);
  };

  private readonly onPointerLeave = (): void => this.cursorRoot?.classList.remove('cursor-visible');

  private initCursor(): void {
    if (this.reducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

    const root = this.pageRoot.nativeElement;
    this.cursorRoot = root.querySelector<HTMLElement>('.custom-cursor') ?? undefined;
    const dot = root.querySelector<HTMLElement>('.cursor-dot');
    const ring = root.querySelector<HTMLElement>('.cursor-ring');
    if (!this.cursorRoot || !dot || !ring) return;

    this.moveDot = {
      x: gsap.quickTo(dot, 'x', { duration: 0.1 }),
      y: gsap.quickTo(dot, 'y', { duration: 0.1 }),
    };
    this.moveRing = {
      x: gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3' }),
      y: gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3' }),
    };

    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', this.onPointerLeave);
    document.addEventListener('pointerover', this.onPointerOver);
  }

  // ==================================================
  // LENIS
  // ==================================================

  private removeLenisTicker?: () => void;

  private initSmoothScroll(): void {
    if (this.reducedMotion || this.lenis) return;

    this.lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    this.lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number): void => this.lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    this.removeLenisTicker = () => gsap.ticker.remove(tick);
  }

  // ==================================================
  // PAGE ANIMATIONS
  // ==================================================

  private gsapContext?: gsap.Context;

  /** Wraps every word in a masked span, keeping <br> and styled child spans (outline / accent) intact. */
  private splitWords(el: HTMLElement): void {
    const walk = (node: Node): void => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          (child.textContent ?? '').split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
            } else {
              const outer = document.createElement('span');
              const inner = document.createElement('span');
              outer.className = 'w';
              inner.textContent = part;
              outer.appendChild(inner);
              frag.appendChild(outer);
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
  }

  private initAnimations(): void {
    if (this.reducedMotion) return;
    const root = this.pageRoot.nativeElement;

    this.gsapContext = gsap.context(() => {
      // ---- hero intro
      const heroTitle = root.querySelector<HTMLElement>('.hero-section h1');
      if (heroTitle) this.splitWords(heroTitle);

      gsap
        .timeline({ defaults: { ease: 'power4.out' }, delay: 0.05 })
        .from('.hero-top', { opacity: 0, duration: 1 })
        .from('.hero-section .label', { y: 16, opacity: 0, duration: 0.8 }, '-=0.6')
        .from(
          '.hero-section h1 .w > span',
          { yPercent: 115, duration: 1.3, stagger: 0.09 },
          '-=0.5',
        )
        .from('.hero-section .lockup', { y: 24, opacity: 0, duration: 0.9 }, '-=0.8')
        .from('.hero-bottom > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, '-=0.7')
        .from('.hero-foot > *', { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.6');

      // ---- section headings: masked word reveal
      gsap.utils.toArray<HTMLElement>('[data-split]').forEach((heading) => {
        this.splitWords(heading);
        gsap.from(heading.querySelectorAll('.w > span'), {
          yPercent: 115,
          duration: 1,
          stagger: 0.04,
          ease: 'power4.out',
          scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-in]').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });

      // ---- showreel: frame opens to full-bleed while the photo settles
      gsap.fromTo(
        '.reel-media',
        { clipPath: 'inset(14% 9% 14% 9% round 22px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          scrollTrigger: { trigger: '.reel', start: 'top 88%', end: 'top 12%', scrub: true },
        },
      );
      gsap.fromTo(
        '.reel-media img',
        { scale: 1.3 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );

      // ---- principles & services rows
      gsap.from('.principle-list li', {
        y: 30,
        opacity: 0,
        stagger: 0.14,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.principle-list', start: 'top 85%', once: true },
      });
      gsap.from('.service-item', {
        y: 36,
        opacity: 0,
        stagger: 0.1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.services-list', start: 'top 82%', once: true },
      });

      this.initEventsGallery();
    }, root);
  }

  /** Hover a service row → a photo follows the cursor (desktop only). */
  private initServicePreview(): void {
    if (this.reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches)
      return;

    const root = this.pageRoot.nativeElement;
    const preview = root.querySelector<HTMLElement>('.service-preview');
    const images = Array.from(root.querySelectorAll<HTMLElement>('.service-preview img'));
    const rows = Array.from(root.querySelectorAll<HTMLElement>('.service-item'));
    if (!preview || !images.length) return;

    gsap.set(preview, { xPercent: -50, yPercent: -50 });
    const moveX = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
    const moveY = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });

    rows.forEach((row, i) => {
      row.addEventListener('mouseenter', () => {
        images.forEach((img, k) => img.classList.toggle('active', k === i));
        preview.classList.add('show');
      });
      row.addEventListener('mousemove', (e) => {
        moveX(e.clientX + 40);
        moveY(e.clientY);
      });
      row.addEventListener('mouseleave', () => preview.classList.remove('show'));
    });
  }

  /** Pinned horizontal gallery (desktop). On small screens the CSS gives a native swipe row instead. */
  private initEventsGallery(): void {
    const root = this.pageRoot.nativeElement;
    const gallery = this.eventsGallery.nativeElement;
    const section = root.querySelector<HTMLElement>('.work-section');
    const bar = root.querySelector<HTMLElement>('.gallery-progress span');
    const counter = root.querySelector<HTMLElement>('.work-count b');
    const total = this.shots.length;

    if (!section || window.innerWidth <= 850) return;

    // how far the track must travel so its last card clears the viewport edge
    const distance = (): number =>
      Math.max(0, gallery.offsetLeft + gallery.scrollWidth - window.innerWidth);

    gsap.to(gallery, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (bar) bar.style.transform = `scaleX(${self.progress})`;
          if (counter)
            counter.textContent = String(
              Math.min(total, Math.floor(self.progress * total) + 1),
            ).padStart(2, '0');
        },
      },
    });
  }

  // ==================================================
  // PRELOADER
  // Plain rAF counter (no fonts / GSAP dependency) + hard failsafes,
  // so the page can never stay locked behind the loader.
  // ==================================================

  private preloaderDone = false;
  private preloaderFailsafe?: ReturnType<typeof setTimeout>;

  private initPreloader(): void {
    const pre = this.pageRoot.nativeElement.querySelector<HTMLElement>('.preloader');
    if (!pre) {
      this.initPage();
      return;
    }

    const bar = pre.querySelector<HTMLElement>('.preloader-progress span');
    const label = pre.querySelector<HTMLElement>('.preloader-pct');
    const inner = pre.querySelector<HTMLElement>('.preloader-inner');

    const finish = (): void => {
      if (this.preloaderDone) return;
      this.preloaderDone = true;
      clearTimeout(this.preloaderFailsafe);
      pre.style.display = 'none';
      document.documentElement.style.overflow = '';
      this.initPage();
    };

    // failsafe #1: whatever happens, the loader is gone after 5s
    this.preloaderFailsafe = setTimeout(finish, 5000);

    if (this.reducedMotion) {
      finish();
      return;
    }

    document.documentElement.style.overflow = 'hidden';

    const DURATION = 1500;
    const start = performance.now();

    const step = (now: number): void => {
      if (this.destroyed || this.preloaderDone) return;

      const t = Math.min(1, (now - start) / DURATION);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const percent = Math.round(eased * 100);

      if (bar) bar.style.width = `${percent}%`;
      if (label) label.textContent = `${percent}%`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        this.closePreloader(pre, inner, finish);
      }
    };

    requestAnimationFrame(step);
  }

  private closePreloader(pre: HTMLElement, inner: HTMLElement | null, done: () => void): void {
    try {
      gsap
        .timeline({ onComplete: done })
        .to(inner, { opacity: 0, y: -20, duration: 0.45 })
        .to(pre, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '>-0.1');
    } catch {
      done();
    }
  }

  // ==================================================
  // PAGE INITIALIZATION
  // ==================================================

  private pageInitialized = false;
  private destroyed = false;
  private headerTrigger?: ScrollTrigger;

  private initPage(): void {
    if (!this.isBrowser || this.pageInitialized || this.destroyed) return;
    this.pageInitialized = true;

    gsap.registerPlugin(ScrollTrigger);

    const safe = (name: string, fn: () => void): void => {
      try {
        fn();
      } catch (error) {
        console.warn(`MOVEX: ${name} failed`, error);
      }
    };

    this.zone.runOutsideAngular(() => {
      safe('smooth scroll', () => this.initSmoothScroll());
      safe('cursor', () => this.initCursor());
      safe('animations', () => this.initAnimations());
      safe('service preview', () => this.initServicePreview());
      safe('3D world', () => this.initWorld());

      safe('header', () => {
        const header = this.pageRoot.nativeElement.querySelector<HTMLElement>('.site-header');
        this.headerTrigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => header?.classList.toggle('is-scrolled', self.scroll() > 40),
        });
      });

      requestAnimationFrame(() => !this.destroyed && ScrollTrigger.refresh());
      setTimeout(() => !this.destroyed && ScrollTrigger.refresh(), 600);
    });
  }

  // ==================================================
  // THREE.JS WORLD
  // Calm by design: matte materials, no bloom, deep brand purples.
  // ==================================================

  private worldCleanup?: () => void;

  private initWorld(): void {
    const host = this.worldHost.nativeElement;
    if (!host || this.worldCleanup || this.destroyed) return;

    try {
      const still = this.reducedMotion;
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(BG_COLOR);
      scene.fog = new THREE.FogExp2(BG_COLOR, 0.034);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new RoomEnvironment();
      const envTarget = pmrem.fromScene(envScene, 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.3;
      envScene.dispose();

      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 220);

      scene.add(new THREE.HemisphereLight(0xd9c8f0, 0x120026, 0.55));
      const spot = new THREE.SpotLight(0xf3e8ff, 150, 40, 0.42, 0.9, 1.4);
      scene.add(spot, spot.target);

      // ---- stage floor: fine perspective grid that fades into the dark
      const grid = new THREE.GridHelper(240, 120, 0x7b5fb0, 0x4a2a7a);
      const gridMat = grid.material as THREE.LineBasicMaterial;
      gridMat.transparent = true;
      gridMat.opacity = 0.3;
      gridMat.depthWrite = false;
      grid.position.set(0, FLOOR_Y, -60);
      scene.add(grid);

      // ---- drifting dust in the light
      let seed = 7;
      const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const dustPos = new Float32Array(DUST_COUNT * 3);
      for (let i = 0; i < DUST_COUNT; i++) {
        dustPos[i * 3] = (rnd() - 0.5) * 50;
        dustPos[i * 3 + 1] = FLOOR_Y + rnd() * 13;
        dustPos[i * 3 + 2] = 22 - rnd() * 90;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0xcdb2ee,
        size: 0.07,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const dust = new THREE.Points(dustGeo, dustMat);
      scene.add(dust);

      // ---- soft spotlight beam (very low alpha on purpose: no glare)
      const beamGeo = new THREE.ConeGeometry(3.4, 12, 48, 1, true);
      const beamMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(0xcdb2ee) }, uOpacity: { value: 0.09 } },
        vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){ float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float along = pow(vUv.y, 1.3); gl_FragColor = vec4(uColor, edge * along * uOpacity); }`,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      scene.add(beam);

      // ---- pool of light on the floor
      const poolGeo = new THREE.CircleGeometry(5.5, 64);
      const poolMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color(0xa88bd8) }, uOpacity: { value: 0.16 } },
        vertexShader:
          'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(uColor, smoothstep(1.0, 0.0, d) * uOpacity); }',
      });
      const pool = new THREE.Mesh(poolGeo, poolMat);
      pool.rotation.x = -Math.PI / 2;
      scene.add(pool);

      // ---- extruded MOVEX mark
      const P = (pts: number[][]): THREE.Vector2[] =>
        pts.map(([x, y]) => new THREE.Vector2((x - 194) * 0.018, -(y - 82) * 0.018));
      const shape = new THREE.Shape(
        P([
          [0, 45],
          [97, 0],
          [194, 45],
          [291, 0],
          [388, 45],
          [388, 165],
          [291, 120],
          [194, 165],
          [97, 120],
          [0, 165],
        ]),
      );
      shape.holes.push(
        new THREE.Path(
          P([
            [16, 55],
            [82, 24],
            [82, 110],
            [16, 140],
          ]),
        ),
      );
      shape.holes.push(
        new THREE.Path(
          P([
            [210, 55],
            [275, 24],
            [275, 110],
            [210, 140],
          ]),
        ),
      );
      const logoGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 1.3,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.07,
        bevelSegments: 4,
      });
      logoGeo.translate(0, 0, -0.65);
      const logoMat = new THREE.MeshStandardMaterial({
        color: 0xd7c4ee,
        metalness: 0.25,
        roughness: 0.45,
      });
      const logo = new THREE.Mesh(logoGeo, logoMat);
      scene.add(logo);

      // ---- runtime
      const rig: Rig = { ...WORLD_STATES[0] };
      const state = { intro: still ? 1 : 0 };
      let px = 0,
        py = 0,
        sx = 0,
        sy = 0;

      const draw = (t: number): void => {
        sx += (px - sx) * 0.05;
        sy += (py - sy) * 0.05;

        camera.position.set(rig.cx + sx * 0.9, rig.cy + sy * 0.5, rig.cz);
        camera.lookAt(rig.tx, rig.ty, rig.tz);

        const bob = Math.sin(t * 0.0011) * 0.12;
        const ls = Math.max(0.001, rig.ls * state.intro);
        logo.position.set(rig.lx, rig.ly + bob, rig.lz);
        logo.rotation.set(0, rig.lr + Math.sin(t * 0.0005) * 0.12 + sx * 0.2, 0);
        logo.scale.setScalar(ls);

        spot.position.set(rig.lx, rig.ly + 11, rig.lz + 3);
        spot.target.position.set(rig.lx, rig.ly, rig.lz);
        spot.intensity = 150 * rig.beam * state.intro;

        beam.position.set(rig.lx, rig.ly + 6, rig.lz);
        beam.scale.set(ls, 1, ls);
        beamMat.uniforms['uOpacity'].value = 0.09 * rig.beam * state.intro;

        pool.position.set(rig.lx, FLOOR_Y + 0.02, rig.lz);
        pool.scale.setScalar(ls);
        poolMat.uniforms['uOpacity'].value = 0.16 * rig.beam * state.intro;

        dust.position.y = Math.sin(t * 0.0003) * 0.35;
        dust.rotation.y = t * 0.00001;
        dustMat.opacity = 0.45 * state.intro;
        gridMat.opacity = 0.3 * state.intro;

        renderer.render(scene, camera);
      };

      const resize = (): void => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.fov = width / height < 1 ? 58 : 36;
        camera.updateProjectionMatrix();
        if (still) draw(0);
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      const onMove = (e: PointerEvent): void => {
        px = (e.clientX / window.innerWidth) * 2 - 1;
        py = -((e.clientY / window.innerHeight) * 2 - 1);
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      let raf = 0;
      const triggers: ScrollTrigger[] = [];

      if (!still) {
        this.pageRoot.nativeElement
          .querySelectorAll<HTMLElement>('[data-scene]')
          .forEach((section, i) => {
            if (i === 0 || !WORLD_STATES[i]) return;
            const tween = gsap.fromTo(
              rig,
              { ...WORLD_STATES[i - 1] },
              {
                ...WORLD_STATES[i],
                ease: 'none',
                immediateRender: false,
                scrollTrigger: { trigger: section, start: 'top 95%', end: 'top 10%', scrub: 1.4 },
              },
            );
            if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
          });

        gsap.to(state, { intro: 1, duration: 2.8, ease: 'power3.out', delay: 0.3 });

        const loop = (t: number): void => {
          raf = requestAnimationFrame(loop);
          if (!document.hidden) draw(t);
        };
        raf = requestAnimationFrame(loop);
      }

      this.worldCleanup = (): void => {
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        window.removeEventListener('pointermove', onMove);
        triggers.forEach((t) => t.kill());
        gsap.killTweensOf([state, rig]);
        grid.geometry.dispose();
        gridMat.dispose();
        dustGeo.dispose();
        dustMat.dispose();
        beamGeo.dispose();
        beamMat.dispose();
        poolGeo.dispose();
        poolMat.dispose();
        logoGeo.dispose();
        logoMat.dispose();
        envTarget.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    } catch (error) {
      console.warn('MOVEX 3D world could not be initialized:', error);
      this.worldCleanup?.();
      this.worldCleanup = undefined;
    }
  }

  // ==================================================
  // LIFECYCLE
  // ==================================================

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.zone.runOutsideAngular(() => this.initPreloader());
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (!this.isBrowser) return;

    clearTimeout(this.preloaderFailsafe);
    this.removeLenisTicker?.();
    this.lenis?.destroy();
    this.lenis = undefined;

    window.removeEventListener('pointermove', this.onPointerMove);
    document.documentElement.removeEventListener('pointerleave', this.onPointerLeave);
    document.removeEventListener('pointerover', this.onPointerOver);

    this.headerTrigger?.kill();
    this.gsapContext?.revert();
    this.worldCleanup?.();
    this.worldCleanup = undefined;

    document.documentElement.style.overflow = '';
  }
}
