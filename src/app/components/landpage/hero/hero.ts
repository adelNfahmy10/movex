import { DOCUMENT, isPlatformBrowser } from '@angular/common';

import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';

import { TranslatePipe } from '@ngx-translate/core';

import type * as ThreeTypes from 'three';
import { RouterLink } from '@angular/router';

type ThreeRuntime = typeof import('three');

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements AfterViewInit, OnDestroy {
  @ViewChild('sceneHost', { static: true })
  private sceneHost!: ElementRef<HTMLDivElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly document = inject(DOCUMENT);

  private readonly zone = inject(NgZone);

  private three?: ThreeRuntime;
  private renderer?: ThreeTypes.WebGLRenderer;
  private scene?: ThreeTypes.Scene;
  private camera?: ThreeTypes.PerspectiveCamera;

  private sculpture?: ThreeTypes.Group;
  private particles?: ThreeTypes.Points;
  private animationFrame: number | null = null;
  private resizeObserver?: ResizeObserver;
  private scrollTrigger?: { kill: () => void };
  private gsapContext?: { revert: () => void };

  private pointerX = 0;
  private pointerY = 0;
  private reducedMotion = false;
  private destroyed = false;

  private updateSculptureDirection(): void {
    if (!this.sculpture) return;

    const isRTL = this.document.documentElement.dir === 'rtl';

    this.sculpture.position.x = isRTL ? -1.65 : 1.65;
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    if (!isPlatformBrowser(this.platformId)) return;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.zone.runOutsideAngular(() => {
      void this.initialize();
    });

    this.observeDirectionChanges();
  }

  private async initialize(): Promise<void> {
    try {
      const [THREE, gsapModule] = await Promise.all([import('three'), import('gsap')]);

      if (this.destroyed) return;

      this.three = THREE;

      await this.initializeScene(THREE);
      await this.initializeAnimations(gsapModule.gsap);
    } catch (error) {
      console.warn('MOVEX Hero initialization failed:', error);
    }
  }

  private async initializeScene(THREE: ThreeRuntime): Promise<void> {
    const host = this.sceneHost.nativeElement;

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);

    this.camera.position.set(0, 0, 9);

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.setSize(width, height);
    this.renderer.setClearColor(0x000000, 0);

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    host.appendChild(this.renderer.domElement);

    this.createSculpture(THREE);
    this.createParticles(THREE);
    this.createLighting(THREE);

    this.resizeObserver = new ResizeObserver(() => {
      this.resizeScene();
    });

    this.resizeObserver.observe(host);

    this.animate();
  }

  private createSculpture(THREE: ThreeRuntime): void {
    if (!this.scene) return;

    this.sculpture = new THREE.Group();

    const coreGeometry = new THREE.TorusKnotGeometry(1.05, 0.28, 180, 24, 2, 5);

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x390067,
      metalness: 0.68,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.16,
      emissive: 0x240046,
      emissiveIntensity: 0.35,
    });

    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    this.sculpture.add(core);

    const ringConfigs = [
      {
        radius: 1.85,
        tube: 0.012,
        color: 0xffd728,
        rotation: [0.8, 0.3, 0.2] as const,
      },
      {
        radius: 2.15,
        tube: 0.008,
        color: 0xeacffc,
        rotation: [1.4, 0.7, 0.9] as const,
      },
      {
        radius: 2.45,
        tube: 0.006,
        color: 0x7a36a8,
        rotation: [0.3, 1.2, 0.5] as const,
      },
    ];

    ringConfigs.forEach((config) => {
      const geometry = new THREE.TorusGeometry(config.radius, config.tube, 12, 180);

      const material = new THREE.MeshBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: config.color === 0xffd728 ? 0.95 : 0.5,
      });

      const ring: any = new THREE.Mesh(geometry, material);

      ring.rotation.set(...config.rotation);
      this.sculpture?.add(ring);
    });

    const innerGeometry = new THREE.IcosahedronGeometry(0.48, 2);

    const innerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffd728,
      metalness: 0.72,
      roughness: 0.2,
      emissive: 0xffb700,
      emissiveIntensity: 0.12,
    });

    const innerCore = new THREE.Mesh(innerGeometry, innerMaterial);

    this.sculpture.add(innerCore);

    this.sculpture.position.set(1.65, -0.05, 0);
    this.updateSculptureDirection();
    this.sculpture.scale.setScalar(0.92);

    this.scene.add(this.sculpture);
  }
  private directionObserver?: MutationObserver;
  private observeDirectionChanges(): void {
    this.directionObserver = new MutationObserver(() => {
      this.updateSculptureDirection();
    });

    this.directionObserver.observe(this.document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
    });
  }

  private createParticles(THREE: ThreeRuntime): void {
    if (!this.scene) return;

    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const purple = new THREE.Color(0x7b36a8);
    const yellow = new THREE.Color(0xffd728);
    const lavender = new THREE.Color(0xeacffc);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      positions[i3] = (Math.random() - 0.5) * 15;
      positions[i3 + 1] = (Math.random() - 0.5) * 9;
      positions[i3 + 2] = (Math.random() - 0.5) * 8;

      const color = [purple, yellow, lavender][Math.floor(Math.random() * 3)];

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.025,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geometry, material);

    this.scene.add(this.particles);
  }

  private createLighting(THREE: ThreeRuntime): void {
    if (!this.scene) return;

    const ambient = new THREE.AmbientLight(0xffffff, 1.15);

    const purpleLight = new THREE.PointLight(0x8d32d3, 24, 12);

    purpleLight.position.set(2.5, 1.5, 3);

    const yellowLight = new THREE.PointLight(0xffd728, 9, 8);

    yellowLight.position.set(-2, -1.5, 2);

    this.scene.add(ambient, purpleLight, yellowLight);
  }

  private animate(): void {
    if (!this.isBrowser || !this.renderer || !this.scene || !this.camera) {
      return;
    }

    let elapsed = 0;

    const render = () => {
      if (this.destroyed || !this.renderer || !this.scene || !this.camera) {
        return;
      }

      if (!this.reducedMotion) {
        elapsed += 0.008;

        if (this.sculpture) {
          this.sculpture.rotation.y += 0.0025;
          this.sculpture.rotation.x += 0.001;

          this.sculpture.rotation.y +=
            (this.pointerX * 0.16 - this.sculpture.rotation.y * 0.025) * 0.012;

          this.sculpture.rotation.x +=
            (-this.pointerY * 0.12 - this.sculpture.rotation.x * 0.025) * 0.012;

          this.sculpture.position.y = Math.sin(elapsed) * 0.08;
        }

        if (this.particles) {
          this.particles.rotation.y = elapsed * 0.025;
          this.particles.rotation.x = Math.sin(elapsed * 0.3) * 0.025;
        }
      }

      this.renderer.render(this.scene, this.camera);

      if (!this.destroyed) {
        this.animationFrame = window.requestAnimationFrame(render);
      }
    };

    render();
  }

  private async initializeAnimations(gsap: typeof import('gsap').gsap): Promise<void> {
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');

    if (this.destroyed) return;

    gsap.registerPlugin(ScrollTrigger);

    const root = this.sceneHost.nativeElement.closest('.hero');

    if (!root) return;

    const context = gsap.context(() => {
      if (!this.reducedMotion) {
        gsap.from(
          '.hero-kicker, .hero-title-line, .hero-description, .hero-actions, .hero-bottom',
          {
            y: 45,
            opacity: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: 'power4.out',
            delay: 0.15,
          },
        );

        gsap.from('.hero-art', {
          opacity: 0,
          scale: 0.82,
          rotate: -12,
          duration: 1.6,
          ease: 'power3.out',
          delay: 0.2,
        });

        const trigger = ScrollTrigger.create({
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;

            gsap.set('.hero-copy', {
              y: progress * -100,
              opacity: 1 - progress * 0.85,
            });

            gsap.set('.hero-art', {
              y: progress * 130,
              scale: 1 - progress * 0.12,
              opacity: 1 - progress * 0.55,
            });

            gsap.set('.hero-background-word', {
              x: progress * -130,
              opacity: 0.12 - progress * 0.07,
            });
          },
        });

        this.scrollTrigger = trigger;
      }
    }, root);

    this.gsapContext = context;
  }

  onPointerMove(event: PointerEvent): void {
    if (this.reducedMotion) return;

    const bounds = this.sceneHost.nativeElement.getBoundingClientRect();

    this.pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;

    this.pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  }

  onPointerLeave(): void {
    this.pointerX = 0;
    this.pointerY = 0;
  }

  private resizeScene(): void {
    if (!this.renderer || !this.camera) return;

    const host = this.sceneHost.nativeElement;

    const width = host.clientWidth;
    const height = host.clientHeight;

    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  }

  ngOnDestroy(): void {
    this.destroyed = true;

    // Cancel animation frame safely
    if (this.isBrowser && this.animationFrame !== null) {
      window.cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    // Disconnect observers
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    // Cleanup GSAP
    this.scrollTrigger?.kill();
    this.scrollTrigger = undefined;

    this.gsapContext?.revert();
    this.gsapContext = undefined;

    this.directionObserver?.disconnect();
    this.directionObserver = undefined;

    // Dispose Three.js resources
    if (this.scene) {
      this.scene.traverse((object) => {
        const mesh = object as ThreeTypes.Mesh;

        if (mesh.geometry) {
          mesh.geometry.dispose();
        }

        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((material) => material.dispose());
        } else {
          mesh.material?.dispose();
        }
      });

      this.scene.clear();
    }

    // Dispose renderer
    if (this.renderer) {
      this.renderer.setAnimationLoop(null);
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }

    this.sculpture = undefined;
    this.particles = undefined;
    this.scene = undefined;
    this.camera = undefined;
    this.renderer = undefined;
    this.three = undefined;
  }
}
