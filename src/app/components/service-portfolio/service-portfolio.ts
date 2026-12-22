import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

import * as THREE from 'three';
import { Navbar } from '../navbar/navbar';
import { RouterLink } from '@angular/router';

interface Service {
  key: string;
  icon: string;
  title: string;
  lead: string;
  note: string;
  items: string[];
}

const s = (
  key: string,
  icon: string,
  title: string,
  lead: string,
  note: string,
  items: string,
): Service => ({
  key,
  icon,
  title,
  lead,
  note,
  items: items.split('|'),
});

const SERVICES: Service[] = [
  s(
    'A',
    'fa-cubes',
    'Stage & Set Design',
    'The physical stage your audience sees first, built around your content, your brand and your venue.',
    'Designed in 2D and 3D, fabricated to measure and installed by our own crew.',
    'Custom stage design|Main stage structures & platforms|Backdrops & branded stage setups|Podiums & lecterns|Stage furniture & seating|Exhibition stands & booths|Entrance arches & welcome areas|Themed setups & décor structures',
  ),

  s(
    'B',
    'fa-volume-high',
    'Sound Systems & Audio Solutions',
    'Audio engineered for speech, music and live performance.',
    'Clear, even coverage for every seat, operated by experienced audio engineers.',
    'Professional PA sound systems|Line array speakers & subwoofers|Digital mixing consoles|Wireless & wired microphones|Headsets & lapel microphones|Stage monitors & audio processors|DJ systems & live performance audio|Audio recording & distribution|Conference interpretation audio',
  ),

  s(
    'C',
    'fa-lightbulb',
    'Lighting Systems',
    'Light that makes the stage readable on camera and memorable in the room.',
    'Programmed and operated live so every moment of the show looks intentional.',
    'Professional stage lighting|Moving heads: beam, spot & wash|LED PAR lights|Profile & follow spotlights|Architectural & ambient lighting|Decorative & mood lighting|Intelligent lighting control|Truss-mounted lighting structures|Special effects lighting',
  ),

  s(
    'D',
    'fa-display',
    'LED Screens & Visual Display',
    'Screens, projection and playback to carry your content at any scale.',
    'Pixel pitch, screen size and processing are specified per venue and viewing distance.',
    'Indoor & outdoor LED screens|Pixel pitch & resolution options|Main stage LED walls|LED screen backdrops|LED floors & creative installs|LED columns & display structures|Video walls & LCD displays|Projection systems & projectors|Confidence monitors|Processors, switchers & playback',
  ),

  s(
    'E',
    'fa-diagram-project',
    'Trussing & Rigging',
    'The structural backbone that holds lighting, screens and sound safely in place.',
    'Every structure is planned around the venue’s load limits and approved rigging points.',
    'Aluminum truss systems|Ground support structures|Overhead rigging solutions|Lighting & LED support structures|Stage roof systems|Safe installation & dismantling',
  ),

  s(
    'F',
    'fa-video',
    'Event Technical Production',
    'The people and systems that turn equipment into a show that runs on time.',
    'A production manager leads one integrated technical team for your event.',
    'Technical production management|Audio-visual integration|Live streaming & hybrid events|Multi-camera production & recording|Live switching & presentation management|Video mapping & projection mapping|Technical rehearsals & show calling|On-site operators & technicians',
  ),

  s(
    'G',
    'fa-print',
    'Branding & Printing',
    'Your brand carried consistently from the street entrance to the stage.',
    'Artwork is adapted from your brand files and proofed before print.',
    'Stage branding & backdrops|Roll-ups & banners|Directional signage & wayfinding|Event & sponsor branding|Printed panels & custom structures|Registration & exhibition branding',
  ),

  s(
    'H',
    'fa-couch',
    'Furniture & Event Setup',
    'Everything guests sit at, lean on and walk through, set up to plan.',
    'Layouts are drawn to the venue plan for capacity, sightlines and guest flow.',
    'Conference tables & chairs|VIP lounge furniture|Reception & registration setups|Exhibition furniture|Lounge & decorative seating|Red carpets, barriers & crowd control',
  ),
];

/* =========================================================
   THREE.JS BACKGROUND
========================================================= */

function createCubes(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

  camera.position.set(20, 20, 20);
  camera.lookAt(0, 0, 0);

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(2, 5, 1);

  const ambient = new THREE.AmbientLight(0x7a3cc0, 1.2);

  scene.add(sun, ambient);

  const side = 18;

  const geometry = new THREE.BoxGeometry(1, 1, 1);

  const material = new THREE.MeshLambertMaterial({
    color: 0x390067,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, side * side);

  scene.add(mesh);

  const dummy = new THREE.Object3D();

  const render = (progress: number) => {
    for (let i = 0; i < side * side; i++) {
      const x = (i % side) - side / 2;
      const z = Math.floor(i / side) - side / 2;

      dummy.position.set(x * 1.6, Math.sin((x + z) * 0.6 + progress * 25) * 0.6, z * 1.6);

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const resize = () => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    renderer.setSize(width, height, false);

    const half = 10;
    const ratio = width / Math.max(height, 1);

    camera.left = -half * ratio;
    camera.right = half * ratio;
    camera.top = half;
    camera.bottom = -half;

    camera.updateProjectionMatrix();
  };

  const destroy = () => {
    geometry.dispose();
    material.dispose();
    mesh.dispose();
    renderer.dispose();
  };

  return {
    render,
    resize,
    destroy,
  };
}

/* =========================================================
   COMPONENT
========================================================= */

@Component({
  selector: 'app-service-portfolio',
  imports: [RouterLink],
  templateUrl: './service-portfolio.html',
  styleUrl: './service-portfolio.scss',
})
export class ServicePortfolio implements AfterViewInit {
  readonly services = SERVICES;

  readonly active = signal(0);

  private readonly host = inject(ElementRef<HTMLElement>).nativeElement;

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('bg');

  private readonly platformId = inject(PLATFORM_ID);

  private readonly zone = inject(NgZone);

  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

    this.zone.runOutsideAngular(() => {
      const canvas = this.canvas().nativeElement;

      const cubes = createCubes(canvas);

      const select = gsap.utils.selector(this.host);

      let progress = 0;
      let destroyed = false;

      const onResize = () => {
        if (destroyed) return;

        cubes.resize();
        cubes.render(progress);
      };

      onResize();

      window.addEventListener('resize', onResize);

      const media = gsap.matchMedia(this.host);

      /* ==========================================
         MOTION ANIMATIONS
      ========================================== */

      media.add('(prefers-reduced-motion: no-preference)', () => {
        /* BACKGROUND SCROLL */

        ScrollTrigger.create({
          trigger: this.host,
          start: 'top top',
          end: 'bottom bottom',

          onUpdate: (self) => {
            progress = self.progress;
            cubes.render(progress);
          },
        });

        /* HERO */

        const hero = select('.hero')[0] as HTMLElement | undefined;

        if (hero) {
          const heroElements = hero.querySelectorAll(
            '.eyebrow, h1, .hero-description, .hero-action, .hero-bottom-label',
          );

          gsap.fromTo(
            heroElements,
            {
              y: 24,
            },
            {
              y: 0,
              duration: 0.8,
              stagger: 0.12,
              ease: 'power3.out',
              clearProps: 'transform',
            },
          );
        }

        /* SERVICES INTRO */

        const intro = select('.services-intro')[0] as HTMLElement | undefined;

        if (intro) {
          gsap.fromTo(
            intro.querySelectorAll('.section-kicker, h2, p'),
            {
              y: 25,
            },
            {
              y: 0,
              duration: 0.7,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform',

              scrollTrigger: {
                trigger: intro,
                start: 'top 75%',
                once: true,
              },
            },
          );
        }

        /* SERVICE CONTENT */

        const stages = select('.stage') as HTMLElement[];

        stages.forEach((stage) => {
          const items = stage.querySelectorAll('.item');

          gsap.fromTo(
            items,
            {
              x: -18,
            },
            {
              x: 0,
              stagger: 0.045,
              duration: 0.5,
              ease: 'power2.out',
              clearProps: 'transform',

              scrollTrigger: {
                trigger: stage,
                start: 'top 65%',
                once: true,
              },
            },
          );

          const info = stage.querySelector('.service-info');

          if (info) {
            gsap.fromTo(
              info,
              {
                y: 25,
              },
              {
                y: 0,
                duration: 0.7,
                ease: 'power3.out',
                clearProps: 'transform',

                scrollTrigger: {
                  trigger: stage,
                  start: 'top 72%',
                  once: true,
                },
              },
            );
          }

          const details = stage.querySelector('.service-details');

          if (details) {
            gsap.fromTo(
              details,
              {
                y: 30,
              },
              {
                y: 0,
                duration: 0.75,
                delay: 0.08,
                ease: 'power3.out',
                clearProps: 'transform',

                scrollTrigger: {
                  trigger: stage,
                  start: 'top 70%',
                  once: true,
                },
              },
            );
          }
        });

        /* ==========================================
             CONNECTED SERVICE HANDOFF
          ========================================== */

        const handoffs = select('.handoff') as HTMLElement[];

        handoffs.forEach((handoff) => {
          const svg = handoff.querySelector('svg');

          const line = svg?.querySelector<SVGPathElement>('.line');

          const arrow = svg?.querySelector<SVGPathElement>('.arrow');

          if (!svg || !line || !arrow) {
            return;
          }

          const length = line.getTotalLength();

          gsap.set(line, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });

          gsap.set(arrow, {
            opacity: 0,
          });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: handoff,
              start: 'top 85%',
              end: 'bottom 35%',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          });

          timeline
            .to(
              line,
              {
                strokeDashoffset: 0,
                ease: 'none',
              },
              0,
            )
            .to(
              arrow,
              {
                opacity: 1,
                ease: 'none',
              },
              0.05,
            )
            .to(
              arrow,
              {
                motionPath: {
                  path: line,
                  align: line,
                  alignOrigin: [0.5, 0.5],
                  autoRotate: true,
                },
                ease: 'none',
              },
              0,
            );
        });

        /* CONTACT */

        const contact = select('.contact')[0] as HTMLElement | undefined;

        if (contact) {
          gsap.fromTo(
            contact.querySelectorAll('.contact-topline, .contact-content, .contact-footer'),
            {
              y: 25,
            },
            {
              y: 0,
              stagger: 0.12,
              duration: 0.7,
              ease: 'power3.out',
              clearProps: 'transform',

              scrollTrigger: {
                trigger: contact,
                start: 'top 75%',
                once: true,
              },
            },
          );
        }
      });

      /* ==========================================
         ACTIVE SERVICE
      ========================================== */

      const stages = select('.stage') as HTMLElement[];

      stages.forEach((stage, index) => {
        ScrollTrigger.create({
          trigger: stage,
          start: 'top center',
          end: 'bottom center',

          onToggle: (self) => {
            if (!self.isActive) {
              return;
            }

            this.zone.run(() => {
              this.active.set(index);
            });
          },
        });
      });

      /* ==========================================
         FONT REFRESH
      ========================================== */

      if ('fonts' in document && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!destroyed) {
            ScrollTrigger.refresh();
          }
        });
      } else {
        ScrollTrigger.refresh();
      }

      /* ==========================================
         CLEANUP
      ========================================== */

      this.destroyRef.onDestroy(() => {
        destroyed = true;

        window.removeEventListener('resize', onResize);

        media.revert();

        ScrollTrigger.getAll()
          .filter((trigger) => {
            const element = trigger.trigger;

            return element instanceof Element && this.host.contains(element);
          })
          .forEach((trigger) => trigger.kill());

        cubes.destroy();
      });
    });
  }

  go(id: string): void {
    const target = this.host.querySelector(`#${CSS.escape(id)}`);

    target?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }
}
