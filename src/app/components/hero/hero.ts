import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

interface GalleryImage {
  id: number;
  file: string;
  title: string;
  location: string;
  note: string;
  tall?: boolean;
  thumb: string;
  full: string;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  lat: number;
  lon: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  moved: number;
  touch: boolean;
  captured: boolean;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private readonly zone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('stage') stageRef!: ElementRef<HTMLElement>;
  @ViewChild('world') worldRef!: ElementRef<HTMLElement>;
  @ViewChild('headline') headlineRef!: ElementRef<HTMLElement>;
  @ViewChild('cursor') cursorRef!: ElementRef<HTMLElement>;
  @ViewChild('introVideo') videoRef?: ElementRef<HTMLVideoElement>;

  private readonly CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

  readonly introVideoUrl =
    'assets/hero-image/hf_20260922_195107_ed3f055a-3a13-4a71-b743-e10310454246.mp4';

  readonly avatarUrl = 'assets/logos/Logo-0٥.png';

  readonly headlineWords = ['MOVEX'];

  readonly images: any[] = [
    {
      id: 1,
      file: 'assets/hero-image/3D Khaled Fathi (1)(1)(1).jpg.jpeg',
      title: 'Before the Dust Settled',
      location: 'South Africa · Limpopo Province',
      note: 'Wildlife photography is rarely about pressing the shutter. Most of the work happens earlier — waiting, staying still, and accepting that nature decides if the frame exists. This encounter lasted less than a minute.',
    },
    {
      id: 2,
      file: 'assets/hero-image/3D Khaled Fathi (10)-1.jpg.jpeg',
      title: 'The Long Walk Home',
      location: 'Kenya · Maasai Mara',
      note: 'A matriarch leading her herd across open grass at the end of the day. I stayed low and let them close the distance on their own terms.',
    },
    {
      id: 3,
      file: 'assets/hero-image/3D Khaled Fathi (13).jpg.jpeg',
      title: 'Something Understood',
      location: 'Botswana · Okavango Delta',
      note: 'He held the look for about four seconds. Long enough to be certain neither of us intended to move first.',
    },
    {
      id: 4,
      file: 'assets/hero-image/3D Khaled Fathi (17).JPG.jpeg',
      title: 'Nine Hours of Nothing',
      location: 'Finland · Lapland',
      note: 'A full day in a hide for a single turn of the head. That ratio is normal and I have stopped resenting it.',
    },
    {
      id: 5,
      file: 'assets/hero-image/3D Khaled Fathi (2246)(1).jpg.jpeg',
      title: 'Borrowed Trust',
      location: 'Scotland · Cairngorms',
      note: 'She had learned the shape of a person and decided it was uninteresting. That indifference is the rarest thing in this work.',
    },
    {
      id: 6,
      file: 'assets/hero-image/3D Khaled Fathi (24)(2).jpg.jpeg',
      title: 'Small Weather',
      location: 'Costa Rica · Osa Peninsula',
      note: 'Rain had just stopped. Everything on that branch was the size of a thumbnail and lit like a stage.',
    },
    {
      id: 7,
      file: 'assets/hero-image/3D Khaled Fathi (3356).JPG.jpeg',
      title: 'Against the Weather',
      location: 'Alaska · Chilkat Valley',
      note: 'Shot at a thousandth of a second into a rising storm. The light lasted eleven minutes.',
    },
    {
      id: 8,
      file: 'assets/hero-image/3D Khaled Fathi (36) (1).jpg.jpeg',
      title: 'The Pale Edge',
      location: 'India · Bandhavgarh',
      note: 'Almost entirely hidden. I only found the frame because the foliage stopped moving in the wrong place.',
    },
    {
      id: 9,
      file: 'assets/hero-image/3D Khaled Fathi (4) (1)(1).jpg.jpeg',
      title: 'Perfect Arithmetic',
      location: 'Indonesia · Raja Ampat',
      note: 'Coiled with a precision that looks designed. Nothing about it is — it is just the cheapest way to hold heat.',
    },
    {
      id: 10,
      file: 'assets/hero-image/3D Khaled Fathi (5057).JPG.jpeg',
      title: 'Shallow Water',
      location: 'French Polynesia · Fakarava',
      note: 'Three metres down on a single breath. It passed close enough that I stopped composing and simply held the camera still.',
    },
    {
      id: 11,
      file: 'assets/hero-image/3D Khaled Fathi (5230).JPG.jpeg',
      title: 'Two of Nine',
      location: 'India · Ranthambore',
      note: 'Siblings resting out the afternoon heat. The second one never opened its eyes.',
    },
    {
      id: 12,
      file: 'assets/hero-image/3D Khaled Fathi (5235).JPG.jpeg',
      title: 'Low Ground',
      location: 'Nepal · Chitwan',
      note: 'Flat on the ground at her eye level, which is the only honest angle for an animal that hunts from there.',
    },
    {
      id: 13,
      file: 'assets/hero-image/3D Khaled Fathi (5256).JPG.jpeg',
      title: 'Everything at Once',
      location: 'Iceland · Southern Coast',
      note: 'Free horses on a black beach at dusk. I panned and accepted whatever the frame gave back.',
    },
    {
      id: 14,
      file: 'assets/hero-image/3D Khaled Fathi (688).JPG.jpeg',
      title: 'White on White',
      location: 'Canada · Ellesmere Island',
      note: 'Snow removes every reference for exposure. The only reliable meter left is the eyes.',
    },
    {
      id: 15,
      file: 'assets/hero-image/3D Khaled Fathi (690)(1)(1).jpg.jpeg',
      title: 'Census',
      location: 'Namibia · Etosha',
      note: 'Two of roughly sixteen thousand left. The number is the reason the frame exists.',
    },
    {
      id: 16,
      file: 'assets/hero-image/WhatsApp Image 2026-12-15 at 12.21.41 AM.jpeg',
      title: 'The Whole Field',
      location: 'France · Provence',
      note: 'Four millimetres of animal. At this magnification a breath of wind is an earthquake.',
    },
    {
      id: 17,
      file: 'assets/hero-image/WhatsApp Image 2026-12-15 at 12.21.42 AM (1).jpeg',
      title: 'First Season',
      location: 'Germany · Bavarian Forest',
      note: 'Days old and already still enough to disappear. Stillness is the first thing anything here learns.',
    },
    {
      id: 18,
      file: 'assets/hero-image/WhatsApp Image 2026-12-15 at 12.21.42 AM.jpeg',
      title: 'Listening Posture',
      location: 'Tanzania · Serengeti',
      note: 'Ears forward, weight on the back legs. She heard something I never did.',
    },
    {
      id: 19,
      file: 'assets/hero-image/WhatsApp Image 2026-12-15 at 12.21.43 AM (1).jpeg',
      title: 'A Line of Red',
      location: 'Spain · Fuente de Piedra',
      note: 'Underexposed by two stops until only the shape survived.',
    },
    {
      id: 20,
      file: 'assets/hero-image/WhatsApp Image 2026-12-15 at 12.21.43 AM.jpeg',
      title: 'Left Behind',
      location: 'Studio · Reykjavík',
      note: 'Found beneath a roost at first light. The only frame in this archive an animal agreed to in advance.',
      tall: true,
    },
    {
      id: 21,
      file: 'assets/hero-image/WhatsApp Image 2026-12-15 at 12.21.44 AM.jpeg',
      title: 'The Other Side',
      location: 'Uganda · Kibale Forest',
      note: 'Taken by a colleague between two long waits. Proof, mostly, that someone is holding the camera.',
    },
  ];

  private points: SpherePoint[] = [];

  cardWidth = 140;
  radius = 300;
  perspective = 1150;

  cardOpacity: number[] = [];
  cardShade: number[] = [];

  spin = 0;
  tilt = -4;
  dragX = 0;
  dragY = 0;
  velX = 0;
  velY = 0;
  camZ = 0;

  private readonly pitch = 32;
  private readonly DEG = 180 / Math.PI;
  private readonly GA = Math.PI * (3 - Math.sqrt(5));

  private dragging = false;
  private drag: DragState | null = null;
  private focused = -1;

  menuOpen = false;
  gridView = false;
  deep = false;
  revealed = false;

  selectedImage: GalleryImage | null = null;

  introVisible = true;
  introClosing = false;
  introGone = false;
  videoError = false;

  splashVisible = true;
  splashClosing = false;
  loadingProgress = 0;

  private rafId: number | null = null;
  private cardElements: HTMLElement[] = [];
  private timers: ReturnType<typeof setTimeout>[] = [];
  private animationStarted = false;
  private destroyed = false;
  private pointerFine = false;

  private resizeObserver?: ResizeObserver;

  private cleanup: Array<() => void> = [];

  constructor() {
    // afterNextRender does not run during SSR. DOM-dependent work starts only
    // after Angular has rendered the view in the browser.
    afterNextRender(() => {
      if (!this.isBrowser || this.destroyed) return;

      this.zone.runOutsideAngular(() => {
        this.generateSphere();
        this.cacheCardElements();
        this.layout();

        this.setupListeners();
        this.setupResizeObserver();
        this.startAnimation();
        void this.preloadImages();
      });
    });
  }

  private notifyView(): void {
    if (!this.isBrowser || this.destroyed) return;

    this.zone.run(() => this.cdr.markForCheck());
  }

  private cacheCardElements(): void {
    if (!this.isBrowser || !this.stageRef?.nativeElement) return;

    this.cardElements = Array.from(
      this.stageRef.nativeElement.querySelectorAll<HTMLElement>('.sphere-card'),
    );
  }

  // --------------------------------------------------
  // SPHERE GENERATION
  // --------------------------------------------------

  private generateSphere(): void {
    const total = this.images.length;

    this.points = this.images.map((item, i) => {
      const y = 1 - (i / (total - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * this.GA;

      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;

      return {
        x,
        y,
        z,
        lat: Math.asin(y) * this.DEG,
        lon: Math.atan2(x, z) * this.DEG,
      };
    });

    this.cardOpacity = total ? new Array(total).fill(1) : [];
    this.cardShade = total ? new Array(total).fill(0) : [];
  }

  private layout(): void {
    if (!this.isBrowser || !this.stageRef?.nativeElement) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    const bp = w <= 380 ? 0 : w <= 640 ? 1 : 2;

    const minR = [108, 120, 155][bp];
    const heightFactor = [0.38, 0.42, 0.46][bp];
    const widthFactor = [0.48, 0.52, 0.58][bp];

    this.radius = Math.max(minR, Math.min(480, h * heightFactor, w * widthFactor));

    const widthFactorCard = [0.44, 0.46, 0.47][bp];

    this.cardWidth = Math.round(Math.max(72, this.radius * widthFactorCard));

    this.perspective = w <= 380 ? 620 : w <= 640 ? 760 : w <= 900 ? 920 : 1150;

    this.stageRef.nativeElement.style.perspective = `${this.perspective}px`;
  }

  sphereTransform(index: number): string {
    const p = this.points[index];

    if (!p) return '';

    return `
      translate3d(
        ${p.x * this.radius}px,
        ${-p.y * this.radius}px,
        ${p.z * this.radius}px
      )
      rotateY(${p.lon}deg)
      rotateX(${p.lat}deg)
    `;
  }

  cardHeight(item: GalleryImage): number {
    return item.tall ? this.cardWidth * 1.25 : this.cardWidth / 1.5;
  }

  // --------------------------------------------------
  // 3D ANIMATION ENGINE
  // --------------------------------------------------

  private startAnimation(): void {
    if (!this.isBrowser || this.destroyed || this.animationStarted) return;

    this.animationStarted = true;

    const loop = () => {
      if (this.destroyed) return;

      this.frame();

      this.rafId = window.requestAnimationFrame(loop);
    };

    this.rafId = window.requestAnimationFrame(loop);
  }

  private frame(): void {
    if (!this.dragging && !this.selectedImage) {
      this.dragX += this.velX;
      this.dragY += this.velY;

      this.velX *= 0.94;
      this.velY *= 0.94;

      if (Math.abs(this.velX) < 0.002) this.velX = 0;
      if (Math.abs(this.velY) < 0.002) this.velY = 0;
    }

    this.dragY = this.clamp(this.dragY, -this.pitch - this.tilt, this.pitch - this.tilt);

    const scrollProgress = this.getScrollProgress();

    const targetZ = scrollProgress * Math.min(64, this.radius * 0.12);

    this.camZ += (targetZ - this.camZ) * 0.075;

    const sx = this.tilt + this.dragY;
    const sy = this.spin + this.dragX;

    const world = this.worldRef.nativeElement;

    world.style.transform = `translateZ(${this.camZ}px) rotateY(${sy}deg) rotateX(${sx}deg)`;

    const headline = this.headlineRef.nativeElement;

    headline.style.transform = `rotateX(${-sx}deg) rotateY(${-sy}deg) translateZ(${this.radius * 0.62}px)`;

    headline.style.opacity = String(Math.max(0, 1 - scrollProgress * 0.55));

    this.updateLighting(sx, sy, scrollProgress);

    const nextDeep = scrollProgress > 0.5;

    if (nextDeep !== this.deep) {
      this.deep = nextDeep;

      this.notifyView();
    }
  }

  private updateLighting(sx: number, sy: number, progress: number): void {
    const a = sx / this.DEG;
    const b = sy / this.DEG;

    const ca = Math.cos(a);
    const sa = Math.sin(a);

    const cb = Math.cos(b);
    const sb = Math.sin(b);

    const near = this.perspective * 0.66;
    const isOpen = !!this.selectedImage;

    for (let i = 0; i < this.images.length; i++) {
      const p = this.points[i];

      const y = -p.y;
      const z1 = y * sa + p.z * ca;
      const zf = -p.x * sb + z1 * cb;

      const base = 0.14 + 0.86 * Math.pow((zf + 1) / 2, 0.85);

      const shade = 1 - Math.min(1, progress * 1.6);

      let dim = shade * (1 - base);

      const absZ = zf * this.radius + this.camZ;

      let fade = 1;

      if (absZ > near) {
        fade = Math.max(0, 1 - (absZ - near) / 190);
      }

      if (isOpen) {
        dim = Math.min(1, dim + 0.78);

        if (this.images[i].id === this.selectedImage?.id) {
          fade = 0;
        }
      }

      const opacity = Math.round(fade * 1000) / 1000;
      const shadeValue = Math.round(dim * 1000) / 1000;

      this.cardOpacity[i] = opacity;
      this.cardShade[i] = shadeValue;

      // Animate the cards directly instead of triggering Angular change
      // detection on every animation frame.
      const card = this.cardElements[i];
      if (card) {
        card.style.opacity = String(opacity);
        card.style.setProperty('--d', String(shadeValue));
      }
    }
  }

  private getScrollProgress(): number {
    if (!this.isBrowser) return 0;

    const max = window.innerHeight * 0.16;

    return max > 0 ? this.clamp(window.scrollY / max, 0, 1) : 0;
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }

  // --------------------------------------------------
  // POINTER / DRAG
  // --------------------------------------------------

  onPointerDown(event: PointerEvent): void {
    if (this.selectedImage || this.menuOpen || this.gridView) return;

    const card = (event.target as HTMLElement).closest('.sphere-card');

    this.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      moved: 0,
      touch: event.pointerType === 'touch',
      captured: false,
    };

    this.velX = 0;
    this.velY = 0;

    if (!this.drag.touch) {
      this.stageRef.nativeElement.setPointerCapture(event.pointerId);
      this.drag.captured = true;
      this.dragging = true;
    }
  }

  onPointerMove(event: PointerEvent): void {
    if (this.drag?.pointerId !== event.pointerId) return;

    const d = this.drag;

    const dx = event.clientX - d.lastX;
    const dy = event.clientY - d.lastY;

    d.lastX = event.clientX;
    d.lastY = event.clientY;

    const tx = event.clientX - d.startX;
    const ty = event.clientY - d.startY;

    d.moved = Math.max(d.moved, Math.hypot(tx, ty));

    if (d.touch && !d.captured) {
      if (d.moved < 10) return;

      if (Math.abs(ty) > Math.abs(tx) * 1.15) {
        this.drag = null;
        this.dragging = false;
        return;
      }

      try {
        this.stageRef.nativeElement.setPointerCapture(event.pointerId);
      } catch {}

      d.captured = true;
      this.dragging = true;
    }

    if (!d.captured) return;

    this.dragX += dx * 0.13;
    this.dragY -= dy * 0.13;

    this.velX = dx * 0.13 * 0.6 + this.velX * 0.4;
    this.velY = -dy * 0.13 * 0.6 + this.velY * 0.4;
  }

  onPointerUp(event: PointerEvent): void {
    if (this.drag?.pointerId !== event.pointerId) return;

    const d = this.drag;

    this.drag = null;
    this.dragging = false;

    if (d.captured) {
      try {
        this.stageRef.nativeElement.releasePointerCapture(event.pointerId);
      } catch {}
    }

    if (event.type === 'pointerup' && d.moved <= (d.touch ? 14 : 6)) {
      // Pointer capture retargets pointerup to the stage. elementFromPoint()
      // finds the actual card underneath the pointer instead.
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      const target =
        hit instanceof HTMLElement ? hit.closest<HTMLButtonElement>('.sphere-card') : null;

      if (target) {
        const index = this.cardElements.indexOf(target);

        if (index >= 0) {
          this.openImage(this.images[index], target);
        }
      }
    }
  }

  // --------------------------------------------------
  // LIGHTBOX
  // --------------------------------------------------

  onCardKeydown(item: GalleryImage, event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    this.openImage(item, event);
  }

  openImage(item: GalleryImage, sourceOrEvent: Event | HTMLElement): void {
    if (!this.isBrowser || this.destroyed || this.selectedImage) return;
    if (this.drag && this.drag.moved > 6) return;

    let source: HTMLElement | null = null;

    if (typeof Event !== 'undefined' && sourceOrEvent instanceof Event) {
      source = sourceOrEvent.currentTarget as HTMLElement | null;
    } else {
      source = sourceOrEvent as HTMLElement;
    }

    if (!(source instanceof HTMLElement) || !source.isConnected) {
      return;
    }

    this.focused = item.id;
    this.selectedImage = item;

    this.notifyView();

    window.requestAnimationFrame(() => {
      const plate = document.querySelector('.lightbox-plate') as HTMLElement | null;

      if (!plate || !source.isConnected) return;

      const start = source.getBoundingClientRect();
      const end = plate.getBoundingClientRect();

      const dx = start.left + start.width / 2 - (end.left + end.width / 2);

      const dy = start.top + start.height / 2 - (end.top + end.height / 2);

      const scale = Math.max(0.04, start.width / end.width);

      plate.style.transition = 'none';
      plate.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
      plate.style.opacity = '0';

      void plate.offsetWidth;

      plate.style.transition = '';
      plate.style.transform = '';
      plate.style.opacity = '';
    });

    document.body.style.overflow = 'hidden';
  }

  closeImage(): void {
    if (!this.isBrowser || !this.selectedImage) return;

    this.selectedImage = null;
    this.focused = -1;

    this.notifyView();

    this.addTimer(() => {
      if (!this.selectedImage) {
        document.body.style.overflow = '';
      }
    }, 650);
  }

  // --------------------------------------------------
  // GRID / MENU
  // --------------------------------------------------

  toggleGrid(): void {
    this.gridView = !this.gridView;

    if (this.gridView) {
      this.menuOpen = false;
    }

    this.notifyView();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;

    this.notifyView();
  }

  navigateMenu(target: string, event: Event): void {
    event.preventDefault();

    this.menuOpen = false;

    if (target === 'archive') {
      this.gridView = true;
    }

    this.notifyView();
  }

  goHome(event: Event): void {
    if (!this.isBrowser) return;
    event.preventDefault();

    this.gridView = false;
    this.menuOpen = false;

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });

    this.notifyView();
  }

  // --------------------------------------------------
  // INTRO / SPLASH
  // --------------------------------------------------

  private async preloadImages(): Promise<void> {
    if (!this.isBrowser || this.destroyed) return;

    const total = this.images.length;
    let loaded = 0;

    const promises = this.images.map((item) => {
      return new Promise<void>((resolve) => {
        const img = new window.Image();

        img.onload = () => {
          loaded++;

          this.updateProgress(loaded / total);

          resolve();
        };

        img.onerror = () => {
          loaded++;

          this.updateProgress(loaded / total);

          resolve();
        };

        img.src = item.thumb;
      });
    });

    await Promise.all(promises);

    if (this.destroyed) return;

    this.updateProgress(1);

    this.addTimer(() => {
      this.endSplash();
    }, 2000);
  }

  private updateProgress(value: number): void {
    this.loadingProgress = value;
    this.notifyView();
  }

  private endSplash(): void {
    if (!this.splashVisible || this.destroyed) return;

    this.splashClosing = true;

    this.addTimer(() => {
      this.splashVisible = false;

      this.startFilm();

      this.notifyView();
    }, 1200);
  }

  private startFilm(): void {
    const video = this.videoRef?.nativeElement;

    if (!video) {
      this.addTimer(() => this.finishIntro(), 2000);
      return;
    }

    video.muted = true;
    video.playbackRate = 2;

    video.play().catch(() => {
      this.videoError = true;

      this.notifyView();

      this.addTimer(() => this.finishIntro(), 1800);
    });

    this.addTimer(() => {
      if (!this.destroyed && this.introVisible) {
        this.finishIntro();
      }
    }, 14000);
  }

  onVideoError(): void {
    this.videoError = true;

    this.notifyView();

    this.addTimer(() => this.finishIntro(), 1800);
  }

  finishIntro(): void {
    if (!this.introVisible || this.introClosing) return;

    this.introClosing = true;

    this.notifyView();

    this.addTimer(() => {
      this.introGone = true;
      this.revealed = true;

      const video = this.videoRef?.nativeElement;

      video?.pause();

      this.notifyView();
    }, 1150);

    this.addTimer(() => {
      this.introVisible = false;
      this.layout();

      this.notifyView();
    }, 1650);
  }

  // --------------------------------------------------
  // EVENTS
  // --------------------------------------------------

  private setupListeners(): void {
    if (!this.isBrowser) return;

    this.pointerFine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

    const onScroll = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      if (window.scrollY > max + 1 || window.scrollY > window.innerHeight * 0.16 + 1) {
        window.scrollTo(0, Math.min(max, window.innerHeight * 0.16));
      }
    };

    const onResize = () => this.layout();

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (this.selectedImage) {
          this.closeImage();
        } else if (this.menuOpen) {
          this.toggleMenu();
        } else if (this.gridView) {
          this.toggleGrid();
        }
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!this.pointerFine) return;

      const cursor = this.cursorRef?.nativeElement;
      if (!cursor) return;

      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;

      const target = event.target;
      const element = target instanceof HTMLElement ? target : null;

      cursor.classList.toggle('wide', !!element?.closest('button, a, figure'));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('pointermove', onPointerMove, {
      passive: true,
    });

    this.cleanup.push(
      () => window.removeEventListener('scroll', onScroll),
      () => window.removeEventListener('resize', onResize),
      () => window.removeEventListener('keydown', onKeydown),
      () => window.removeEventListener('pointermove', onPointerMove),
    );
  }

  private setupResizeObserver(): void {
    if (!this.isBrowser || typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      this.layout();
    });

    this.resizeObserver.observe(this.stageRef.nativeElement);
  }

  // --------------------------------------------------
  // UTILITIES
  // --------------------------------------------------

  private addTimer(callback: () => void, delay: number): void {
    const timer = setTimeout(() => {
      if (!this.destroyed) callback();
    }, delay);

    this.timers.push(timer);
  }

  ngOnDestroy(): void {
    this.destroyed = true;

    if (this.isBrowser && this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers = [];

    // These callbacks are registered only in the browser.
    this.cleanup.forEach((fn) => fn());
    this.cleanup = [];

    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    if (this.isBrowser) {
      document.body.style.overflow = '';
    }

    this.cardElements = [];
  }
}
