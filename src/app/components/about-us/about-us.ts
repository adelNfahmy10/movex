import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';

import type * as ThreeTypes from 'three';

type ThreeRuntime = typeof import('three');
type GLTFLoaderClass = typeof import('three/addons/loaders/GLTFLoader.js').GLTFLoader;
type MeshSurfaceSamplerClass =
  typeof import('three/addons/math/MeshSurfaceSampler.js').MeshSurfaceSampler;

type DotPart = 0 | 1 | 2 | 3;

interface DotSample {
  position: ThreeTypes.Vector3;
  normal: ThreeTypes.Vector3;
  part: DotPart;
  shade?: [number, number];
}

@Component({
  selector: 'app-about-us',
  standalone: true,
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs implements AfterViewInit, OnDestroy {
  @ViewChild('pageRoot', { static: true })
  pageRoot!: ElementRef<HTMLElement>;

  @ViewChild('stage', { static: true })
  stage!: ElementRef<HTMLDivElement>;

  private readonly zone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);

  readonly ringDots = Array.from({ length: 96 }, (_, i) => {
    const angle = (i / 96) * Math.PI * 2 - Math.PI / 2;

    return {
      x: (92 * Math.cos(angle)).toFixed(2),
      y: (92 * Math.sin(angle)).toFixed(2),
    };
  });

  progress = 0;
  counter = '000';
  phase: 'loading' | 'ready' | 'error' = 'loading';

  private THREE!: ThreeRuntime;
  private GLTFLoader!: GLTFLoaderClass;
  private MeshSurfaceSampler!: MeshSurfaceSamplerClass;

  private readonly modelUrl =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261115_071021_742152ba-5554-4270-9dc5-286bcff36a1a.glb';

  private renderer?: ThreeTypes.WebGLRenderer;
  private scene?: ThreeTypes.Scene;
  private camera?: ThreeTypes.PerspectiveCamera;

  private bustGeometry?: ThreeTypes.BufferGeometry;
  private bustMaterial?: ThreeTypes.ShaderMaterial;

  // Actual particle model bounds
  private bustCenter?: ThreeTypes.Vector3;
  private bustRadius = 0;

  private lightGeometry?: ThreeTypes.BufferGeometry;
  private lightMaterial?: ThreeTypes.ShaderMaterial;
  private lightSprite?: ThreeTypes.Points;

  private dustGeometry?: ThreeTypes.BufferGeometry;
  private dustMaterial?: ThreeTypes.ShaderMaterial;

  private animationFrame = 0;
  private lastFrame = 0;
  private startTime = 0;
  private elapsed = 0;

  private destroyed = false;
  private reducedMotion = false;
  private initialized = false;

  private pointerActive = false;
  private pointerX = 0;
  private pointerY = 0;
  private lastPointerTime = 0;

  private readonly head = new (class {
    x = 0;
    y = 0;
  })();

  private readonly targetHead = new (class {
    x = 0;
    y = 0;
  })();

  private light!: ThreeTypes.Vector3;
  private targetLight!: ThreeTypes.Vector3;

  private lightOn = 0;
  private dustOn = 0;

  private glintMin = -1;
  private glintMax = 1;

  private resizeObserver?: ResizeObserver;

  private updatePointer(event: PointerEvent): void {
    const rect = this.stage.nativeElement.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    this.pointerActive = true;
    this.lastPointerTime = performance.now();

    this.pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerY = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    this.updatePointer(event);
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.updatePointer(event);
  };

  private readonly onPointerLeave = (): void => {
    this.pointerActive = false;
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      cancelAnimationFrame(this.animationFrame);
    } else if (this.initialized && !this.destroyed) {
      this.lastFrame = performance.now();
      this.animate();
    }
  };

  private readonly resize = (): void => {
    if (!this.renderer || !this.camera || !this.stage) return;

    const width = Math.max(1, this.stage.nativeElement.clientWidth);
    const height = Math.max(1, this.stage.nativeElement.clientHeight);

    const aspect = width / height;

    const camera = this.camera;

    camera.aspect = aspect;

    const center = this.bustCenter ?? new this.THREE.Vector3(0, -0.15, 0);

    const tanVertical = Math.tan(this.THREE.MathUtils.degToRad(camera.fov * 0.5));

    const tanHorizontal = tanVertical * aspect;

    let distance: number;

    if (this.bustRadius > 0) {
      // Fit the complete particle model inside the camera frustum.
      const halfFovVertical = Math.atan(tanVertical);
      const halfFovHorizontal = Math.atan(tanHorizontal);

      const limitingHalfFov = Math.min(halfFovVertical, halfFovHorizontal);

      // Extra space prevents clipping during particle movement.
      const safetyMargin = 1.2;

      distance = (this.bustRadius / Math.sin(limitingHalfFov)) * safetyMargin;
    } else {
      // Initial camera position before the model finishes loading.
      distance = Math.max(2.35 / tanVertical, 1.7 / (tanVertical * aspect));
    }

    camera.position.set(center.x, center.y, center.z + distance);

    camera.lookAt(center);

    camera.near = Math.max(0.01, distance - this.bustRadius * 2);
    camera.far = Math.max(100, distance + this.bustRadius * 3);

    camera.updateProjectionMatrix();

    this.renderer.setSize(width, height, false);

    const dpr = this.renderer.getPixelRatio();

    const worldPerPixel = (2 * distance * tanVertical) / height;

    if (this.bustMaterial) {
      this.bustMaterial.uniforms['uSize'].value = 26 * dpr;

      this.bustMaterial.uniforms['uRingRadius'].value = 92 * worldPerPixel;

      this.bustMaterial.uniforms['uRingCenter'].value.copy(center);
    }

    if (this.lightMaterial) {
      this.lightMaterial.uniforms['uSize'].value = 240 * dpr;
    }

    if (this.dustMaterial) {
      this.dustMaterial.uniforms['uSize'].value = 22 * dpr;
    }
  };

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      await this.zone.runOutsideAngular(async () => {
        const [threeModule, gltfModule, samplerModule] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/math/MeshSurfaceSampler.js'),
        ]);

        if (this.destroyed) return;

        this.THREE = threeModule;
        this.GLTFLoader = gltfModule.GLTFLoader;
        this.MeshSurfaceSampler = samplerModule.MeshSurfaceSampler;

        this.light = new this.THREE.Vector3(-1.4, 1.2, 1.6);
        this.targetLight = new this.THREE.Vector3(-1.4, 1.2, 1.6);

        this.createRenderer();

        this.resizeObserver = new ResizeObserver(this.resize);
        this.resizeObserver.observe(this.pageRoot.nativeElement);

        window.addEventListener('resize', this.resize, {
          passive: true,
        });

        window.addEventListener('pointermove', this.onPointerMove, {
          passive: true,
        });

        window.addEventListener('pointerdown', this.onPointerDown, {
          passive: true,
        });

        window.addEventListener('pointerleave', this.onPointerLeave);
        window.addEventListener('blur', this.onPointerLeave);

        document.addEventListener('visibilitychange', this.onVisibilityChange);

        this.createLightSprite();
        this.createDust();

        this.resize();

        await this.loadModel();
      });
    } catch (error) {
      console.error('Noa initialization failed:', error);
      this.showError();
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.initialized = false;

    // Browser-only cleanup
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (this.animationFrame) {
      window.cancelAnimationFrame(this.animationFrame);
      this.animationFrame = 0;
    }

    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerleave', this.onPointerLeave);
    window.removeEventListener('blur', this.onPointerLeave);

    document.removeEventListener('visibilitychange', this.onVisibilityChange);

    this.bustGeometry?.dispose();
    this.bustMaterial?.dispose();

    this.lightGeometry?.dispose();
    this.lightMaterial?.dispose();

    this.dustGeometry?.dispose();
    this.dustMaterial?.dispose();

    if (this.renderer) {
      this.renderer.renderLists.dispose();
      this.renderer.dispose();
      this.renderer.domElement.remove();
      this.renderer = undefined;
    }

    this.scene?.clear();

    this.scene = undefined;
    this.camera = undefined;
  }

  private createRenderer(): void {
    this.scene = new this.THREE.Scene();
    this.scene.background = new this.THREE.Color('#0f110d');

    this.camera = new this.THREE.PerspectiveCamera(30, 1, 0.1, 100);

    this.renderer = new this.THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.renderer.setClearColor('#0f110d', 1);
    this.renderer.outputColorSpace = this.THREE.SRGBColorSpace;

    this.stage.nativeElement.appendChild(this.renderer.domElement);
  }

  private async loadModel(): Promise<void> {
    try {
      const response = await fetch(this.modelUrl, {
        mode: 'cors',
      });

      if (!response.ok) {
        throw new Error(`GLB download failed: ${response.status}`);
      }

      const contentLength = Number(response.headers.get('content-length') || 0);

      if (!response.body) {
        throw new Error('Streaming response body is unavailable');
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;

      while (true) {
        const result = await reader.read();

        if (result.done) break;
        if (!result.value) continue;

        chunks.push(result.value);
        received += result.value.byteLength;

        const value =
          contentLength > 0 ? received / contentLength : Math.min(0.95, received / 1_500_000);

        this.setProgress(Math.min(0.95, value));

        if (this.destroyed) return;
      }

      const buffer = new Uint8Array(received);
      let offset = 0;

      for (const chunk of chunks) {
        buffer.set(chunk, offset);
        offset += chunk.byteLength;
      }

      const loader = new this.GLTFLoader();

      const gltf = await new Promise<{
        scene: ThreeTypes.Group;
      }>((resolve, reject) => {
        loader.parse(buffer.buffer, '', resolve, reject);
      });

      if (this.destroyed) return;

      const mesh = this.findFirstMesh(gltf.scene);

      if (!mesh) {
        throw new Error('The GLB does not contain a mesh');
      }

      const dots = this.buildDots(mesh);

      if (dots.length !== 66_000) {
        throw new Error(`Expected 66,000 dots, received ${dots.length}`);
      }

      this.createBust(dots);

      // this.setProgress(1);

      // if (!this.reducedMotion) {
      //   await this.delay(380);
      // }

      if (this.destroyed) return;

      this.startTime = performance.now();
      this.lastFrame = this.startTime;
      this.initialized = true;

      this.animate();
    } catch (error) {
      console.error('Noa GLB loading error:', error);
      this.showError();
    }
  }

  private findFirstMesh(root: ThreeTypes.Object3D): ThreeTypes.Mesh | null {
    let found: ThreeTypes.Mesh | null = null;

    root.traverse((object) => {
      const candidate = object as ThreeTypes.Mesh;

      if (!found && candidate.isMesh && candidate.geometry) {
        found = candidate;
      }
    });

    return found;
  }

  private buildDots(mesh: ThreeTypes.Mesh): DotSample[] {
    const geometry = mesh.geometry.clone();

    mesh.updateWorldMatrix(true, false);
    geometry.applyMatrix4(mesh.matrixWorld);

    if (!geometry.getAttribute('normal')) {
      geometry.computeVertexNormals();
    }

    const samplingMaterial = new this.THREE.MeshBasicMaterial();

    const samplingMesh = new this.THREE.Mesh(geometry, samplingMaterial);

    const sampler = new this.MeshSurfaceSampler(samplingMesh).build();

    const candidateCount = 330_000;
    const candidates: DotSample[] = [];

    const position = new this.THREE.Vector3();
    const normal = new this.THREE.Vector3();

    for (let i = 0; i < candidateCount; i++) {
      sampler.sample(position, normal);

      candidates.push({
        position: position.clone(),
        normal: normal.clone().normalize(),
        part: 0,
      });
    }

    geometry.dispose();
    samplingMaterial.dispose();

    const visor = this.buildVisor(candidates);

    const leafCandidates = candidates.filter((point) => {
      const { x, y, z } = point.position;

      return x > 0.13 && y > 0.6 && (x - 0.02) ** 2 + (z + 0.06) ** 2 > 0.035;
    });

    const maximumLeaves = Math.max(0, 66_000 - visor.length);

    const leafCount = Math.min(Math.floor(leafCandidates.length * 0.6), maximumLeaves);

    const leafDots = leafCandidates.slice(0, leafCount).map(
      (point): DotSample => ({
        position: point.position.clone(),
        normal: point.normal.clone(),
        part: 1,
      }),
    );

    const leafSet = new Set(leafCandidates);
    const bodyPool = candidates.filter((point) => !leafSet.has(point));

    const bodyCount = 66_000 - visor.length - leafDots.length;
    const bodyDots = this.voxelThin(bodyPool, bodyCount);

    const combined = [...bodyDots, ...leafDots, ...visor];

    if (combined.length !== 66_000) {
      throw new Error(`Point generation mismatch: ${combined.length}`);
    }

    this.calculateDepth(combined, candidates);
    this.setGlintBounds(combined);

    return combined;
  }

  private voxelThin(pool: DotSample[], needed: number): DotSample[] {
    const cellSize = 0.022;
    const cells = new Map<string, DotSample[]>();

    for (const point of pool) {
      const p = point.position;

      const key = [
        Math.floor(p.x / cellSize),
        Math.floor(p.y / cellSize),
        Math.floor(p.z / cellSize),
      ].join(',');

      let bucket = cells.get(key);

      if (!bucket) {
        bucket = [];
        cells.set(key, bucket);
      }

      bucket.push(point);
    }

    const buckets = Array.from(cells.values());

    let low = 1;
    let high = 1;

    while (buckets.reduce((sum, bucket) => sum + Math.min(bucket.length, high), 0) < needed * 1.8) {
      high *= 2;

      if (high > 330_000) break;
    }

    while (low < high) {
      const mid = Math.floor((low + high) / 2);

      const total = buckets.reduce((sum, bucket) => sum + Math.min(bucket.length, mid), 0);

      if (total >= needed * 1.8) {
        high = mid;
      } else {
        low = mid + 1;
      }
    }

    const cap = low;

    const selected = buckets.flatMap((bucket) => bucket.slice(0, cap));

    this.shuffle(selected);

    if (selected.length < needed) {
      throw new Error('Not enough points available after voxel thinning');
    }

    return selected.slice(0, needed).map((point) => ({
      position: point.position.clone(),
      normal: point.normal.clone(),
      part: 0,
    }));
  }

  private buildVisor(candidates: DotSample[]): DotSample[] {
    const W = 0.215;
    const clearance = 0.028;

    const heightMap = new Map<string, number>();

    for (const point of candidates) {
      const { x, y, z } = point.position;

      if (point.normal.z < 0.2 || x < -0.32 || x > 0.32 || y < 0.2 || y > 0.45) {
        continue;
      }

      const key = [Math.floor(x / 0.01), Math.floor(y / 0.01)].join(',');

      heightMap.set(key, Math.max(heightMap.get(key) ?? -Infinity, z));
    }

    const face = (x: number, y: number): number => {
      const cx = Math.floor(x / 0.01);
      const cy = Math.floor(y / 0.01);

      let z = -Infinity;

      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const value = heightMap.get(`${cx + dx},${cy + dy}`);

          if (value !== undefined) {
            z = Math.max(z, value);
          }
        }
      }

      return Number.isFinite(z) ? z : 0.2;
    };

    const top = (x: number): number => 0.378 - 0.022 * (x / W) ** 2;

    const bottom = (x: number): number =>
      0.282 + 0.032 * Math.exp(-((x / 0.034) ** 2)) + 0.026 * (x / W) ** 4;

    let front = -Infinity;

    for (let x = -0.06; x <= 0.0601; x += 0.01) {
      for (let y = 0.3; y <= 0.3601; y += 0.01) {
        front = Math.max(front, face(x, y));
      }
    }

    front += clearance;

    let wrap = Infinity;

    for (let x = -W; x <= W; x += 0.01) {
      if (Math.abs(x) < 0.05) continue;

      let need = -Infinity;

      for (let y = bottom(x); y <= top(x); y += 0.01) {
        need = Math.max(need, face(x, y));
      }

      wrap = Math.min(wrap, (front - need - 0.7 * clearance) / (x * x));
    }

    if (!Number.isFinite(wrap) || wrap <= 0) {
      wrap = 2.4;
    }

    const result: DotSample[] = [];

    const add = (x: number, y: number, part: 2 | 3, push = 0): void => {
      const xx = x + (Math.random() - 0.5) * 0.002;
      const yy = y + (Math.random() - 0.5) * 0.002;
      const z = front - wrap * xx * xx + push;

      result.push({
        position: new this.THREE.Vector3(xx, yy, z),
        normal: new this.THREE.Vector3(2 * wrap * xx, 0, 1).normalize(),
        part,
      });
    };

    // Top frame.
    for (let i = 0; i < 950; i++) {
      const x = (Math.random() * 2 - 1) * W;
      add(x, top(x) - Math.random() * 0.016, 2, 0.004);
    }

    // Lower frame.
    for (let i = 0; i < 380; i++) {
      const x = (Math.random() * 2 - 1) * W;
      add(x, bottom(x) + Math.random() * 0.003, 2, 0.002);
    }

    // Outer corners.
    for (const x of [-W, W]) {
      for (let i = 0; i < 70; i++) {
        const t = Math.random();

        add(x, this.THREE.MathUtils.lerp(bottom(x), top(x), t), 2, 0.003);
      }
    }

    // Lens dots.
    for (let i = 0; i < 1500; i++) {
      const x = (Math.random() * 2 - 1) * W;

      const y = this.THREE.MathUtils.lerp(bottom(x), top(x), Math.random());

      add(x, y, 3, 0.001);
    }

    // Side arms.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 70; i++) {
        const t = Math.random();
        const x = side * (W + t * 0.03);

        const y = top(side * W) - 0.008 - Math.random() * 0.004;

        const z = front - wrap * W * W - t * 0.15;

        result.push({
          position: new this.THREE.Vector3(x, y, z),
          normal: new this.THREE.Vector3(side * 0.2, 0, 1).normalize(),
          part: 2,
        });
      }
    }

    return result;
  }

  private calculateDepth(points: DotSample[], candidates: DotSample[]): void {
    const radius = 0.03;
    const cellSize = radius;

    const grid = new Map<string, DotSample[]>();

    for (const point of candidates.slice(0, Math.floor(candidates.length / 2))) {
      const p = point.position;

      const key = [
        Math.floor(p.x / cellSize),
        Math.floor(p.y / cellSize),
        Math.floor(p.z / cellSize),
      ].join(',');

      let bucket = grid.get(key);

      if (!bucket) {
        bucket = [];
        grid.set(key, bucket);
      }

      bucket.push(point);
    }

    const counts = new Float32Array(points.length);
    const ridges = new Float32Array(points.length);

    const offset = new this.THREE.Vector3();

    for (let i = 0; i < points.length; i++) {
      const dot = points[i];
      const p = dot.position;

      let count = 0;
      let projectionSum = 0;

      const cx = Math.floor(p.x / cellSize);
      const cy = Math.floor(p.y / cellSize);
      const cz = Math.floor(p.z / cellSize);

      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const key = `${cx + dx},${cy + dy},${cz + dz}`;

            for (const neighbour of grid.get(key) ?? []) {
              offset.copy(neighbour.position).sub(p);

              const distanceSq = offset.lengthSq();

              if (distanceSq <= radius * radius && distanceSq > 1e-10) {
                projectionSum += offset.dot(dot.normal);
                count++;
              }
            }
          }
        }
      }

      counts[i] = count;

      ridges[i] = count > 0 ? -(projectionSum / count) / radius : 0;
    }

    const sortedCounts = Array.from(counts).sort((a, b) => a - b);

    const median = sortedCounts[Math.floor(sortedCounts.length * 0.5)] || 1;

    const sortedRidges = Array.from(ridges)
      .map(Math.abs)
      .sort((a, b) => a - b);

    const percentile90 = sortedRidges[Math.floor(sortedRidges.length * 0.9)] || 1;

    points.forEach((point, i) => {
      const ridge = this.THREE.MathUtils.clamp(ridges[i] / percentile90, -1, 1);

      const thin = this.THREE.MathUtils.clamp(1 - counts[i] / (0.55 * median), 0, 1);

      point.shade = [ridge, thin];
    });
  }

  private setGlintBounds(points: DotSample[]): void {
    const extras = points.filter((point) => point.part !== 0);

    const worldX = extras.map((point) => point.position.x * 2.8);

    this.glintMin = Math.min(...worldX) - 0.15;
    this.glintMax = Math.max(...worldX) + 0.15;
  }

  private createBust(points: DotSample[]): void {
    const count = points.length;

    const positions = new Float32Array(count * 3);
    const normals = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const parts = new Float32Array(count);
    const shades = new Float32Array(count * 2);

    points.forEach((point, i) => {
      const p = point.position;
      const n = point.normal;

      positions.set([p.x * 2.8, p.y * 2.8 - 0.68, p.z * 2.8], i * 3);

      normals.set([n.x, n.y, n.z], i * 3);

      randoms[i] = Math.random();
      parts[i] = point.part;

      const shade = point.shade ?? [0, 0];

      shades.set(shade, i * 2);
    });

    const geometry = new this.THREE.BufferGeometry();

    geometry.setAttribute('position', new this.THREE.BufferAttribute(positions, 3));

    geometry.setAttribute('normal', new this.THREE.BufferAttribute(normals, 3));

    geometry.setAttribute('aRand', new this.THREE.BufferAttribute(randoms, 1));

    geometry.setAttribute('aPart', new this.THREE.BufferAttribute(parts, 1));

    geometry.setAttribute('aShade', new this.THREE.BufferAttribute(shades, 2));

    // Calculate the real bounds of all 66,000 particles.
    geometry.computeBoundingSphere();

    if (geometry.boundingSphere) {
      this.bustCenter = geometry.boundingSphere.center.clone();
      this.bustRadius = geometry.boundingSphere.radius;
    }

    const dpr = this.renderer?.getPixelRatio() ?? 1;

    this.bustMaterial = new this.THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: this.THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: 1 },
        uSize: { value: 26 * dpr },
        uGlint: { value: -9 },
        uShine: { value: 99 },
        uHead: { value: new this.THREE.Vector2() },
        uLight: { value: this.light.clone() },
        uRingCenter: {
          value: new this.THREE.Vector3(0, -0.15, 0),
        },
        uRingRadius: { value: 0.5 },
        uInk: { value: new this.THREE.Color('#c9d4b8') },
        uBlue: { value: new this.THREE.Color('#7fa8a3') },
        uCream: { value: new this.THREE.Color('#f0e5c8') },
      },
      vertexShader: this.bustVertexShader(),
      fragmentShader: this.bustFragmentShader(),
    });

    const pointsObject = new this.THREE.Points(geometry, this.bustMaterial);

    pointsObject.frustumCulled = false;
    this.scene?.add(pointsObject);
    // Recalculate camera framing after the actual model is available.
    this.resize();
  }

  private createLightSprite(): void {
    const geometry = new this.THREE.BufferGeometry();

    geometry.setAttribute('position', new this.THREE.Float32BufferAttribute([0, 0, 0], 3));

    const dpr = this.renderer?.getPixelRatio() ?? 1;

    this.lightMaterial = new this.THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: this.THREE.AdditiveBlending,
      uniforms: {
        uOn: { value: 0 },
        uSize: { value: 240 * dpr },
      },
      vertexShader: `
        uniform float uOn;
        uniform float uSize;

        varying float vOn;

        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);

          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uOn / max(1.0, -mv.z);

          vOn = uOn;
        }
      `,
      fragmentShader: `
        varying float vOn;

        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;

          float core = 1.0 - smoothstep(0.08, 0.14, r);
          float glow =
            exp(-4.0 * r) * 0.45 +
            exp(-12.0 * r) * 0.7;

          float alpha = max(core, glow) * vOn;

          gl_FragColor = vec4(
            vec3(1.0, 0.96, 0.82),
            alpha
          );
        }
      `,
    });

    this.lightGeometry = geometry;

    this.lightSprite = new this.THREE.Points(geometry, this.lightMaterial);

    this.lightSprite.frustumCulled = false;
    this.scene?.add(this.lightSprite);
  }

  private createDust(): void {
    const count = 900;

    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = -6 + Math.random() * 8;

      randoms[i] = Math.random();
    }

    const geometry = new this.THREE.BufferGeometry();

    geometry.setAttribute('position', new this.THREE.BufferAttribute(positions, 3));

    geometry.setAttribute('aRand', new this.THREE.BufferAttribute(randoms, 1));

    const dpr = this.renderer?.getPixelRatio() ?? 1;

    this.dustMaterial = new this.THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: this.THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOn: { value: 0 },
        uSize: { value: 22 * dpr },
        uInk: { value: new this.THREE.Color('#c9d4b8') },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uOn;
        uniform float uSize;

        attribute float aRand;

        varying float vAlpha;

        void main() {
          vec3 p = position;

          p.y = mod(
            p.y + 6.0 + uTime * (0.03 + aRand * 0.05),
            12.0
          ) - 6.0;

          p.x += sin(uTime * 0.2 + aRand * 40.0) * 0.15;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);

          gl_Position = projectionMatrix * mv;

          gl_PointSize =
            uSize * (0.5 + aRand) / max(1.0, -mv.z);

          vAlpha = (0.1 + aRand * 0.18) * uOn;
        }
      `,
      fragmentShader: `
        uniform vec3 uInk;

        varying float vAlpha;

        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          float alpha = exp(-16.0 * r * r) * vAlpha;

          gl_FragColor = vec4(uInk, alpha);
        }
      `,
    });

    this.dustGeometry = geometry;

    const dust = new this.THREE.Points(geometry, this.dustMaterial);

    dust.frustumCulled = false;
    this.scene?.add(dust);
  }

  private animate = (): void => {
    if (this.destroyed || !this.renderer || !this.scene || !this.camera || !this.bustMaterial) {
      return;
    }

    if (document.hidden) return;

    this.animationFrame = requestAnimationFrame(this.animate);

    const now = performance.now();

    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));

    this.lastFrame = now;

    this.elapsed = this.reducedMotion ? 0 : (now - this.startTime) / 1000;

    const assemble = 1;

    const uniforms = this.bustMaterial.uniforms;

    uniforms['uTime'].value = this.elapsed;
    uniforms['uAssemble'].value = assemble;

    if (this.reducedMotion) {
      this.targetLight.set(-1.4, 1.2, 1.6);
      this.light.copy(this.targetLight);

      this.head.x = 0;
      this.head.y = 0;

      this.lightOn = 1;
      this.dustOn = 1;

      uniforms['uShine'].value = 99;
      uniforms['uGlint'].value = -9;
    } else {
      this.updatePointerTarget();

      const lightEase = 1 - Math.exp(-dt * 5);
      const headEase = 1 - Math.exp(-dt * (this.pointerActive ? 3 : 1.5));

      this.light.lerp(this.targetLight, lightEase);

      this.head.x += (this.targetHead.x - this.head.x) * headEase;

      this.head.y += (this.targetHead.y - this.head.y) * headEase;

      this.lightOn += (Math.min(1, 1.6 * assemble) - this.lightOn) * (1 - Math.exp(-dt * 4));

      this.dustOn += (1 - this.dustOn) * (1 - Math.exp(-dt * 0.8));

      this.updateShine();
      this.updateGlint();
    }

    uniforms['uHead'].value.set(this.head.x, -this.head.y);

    uniforms['uLight'].value.copy(this.light);

    if (this.lightSprite && this.lightMaterial) {
      this.lightSprite.position.copy(this.light);
      this.lightMaterial.uniforms['uOn'].value = this.lightOn;
    }

    if (this.dustMaterial) {
      this.dustMaterial.uniforms['uTime'].value = this.elapsed;
      this.dustMaterial.uniforms['uOn'].value = this.dustOn;
    }

    if (assemble > 0.55 && this.phase !== 'ready') {
      this.zone.run(() => {
        this.phase = 'ready';
      });
    }

    this.renderer.render(this.scene, this.camera);
  };

  private updatePointerTarget(): void {
    const noPointer = !this.pointerActive || performance.now() - this.lastPointerTime > 1500;

    if (noPointer) {
      this.pointerActive = false;

      this.targetLight.set(
        1.9 * Math.sin(0.45 * this.elapsed),
        0.5 + 0.8 * Math.cos(0.33 * this.elapsed),
        2.6,
      );

      this.targetHead.x = 0.35 * Math.sin(0.45 * this.elapsed);
      this.targetHead.y = 0.12 * Math.cos(0.33 * this.elapsed);

      return;
    }

    const ndc = new this.THREE.Vector2(this.pointerX, this.pointerY);

    const raycaster = new this.THREE.Raycaster();

    raycaster.setFromCamera(ndc, this.camera!);

    const plane = new this.THREE.Plane(new this.THREE.Vector3(0, 0, 1), -2.6);

    const hit = new this.THREE.Vector3();

    const intersection = raycaster.ray.intersectPlane(plane, hit);

    if (intersection) {
      this.targetLight.copy(intersection);
    }

    this.targetHead.x = 0.5 * this.pointerX;
    this.targetHead.y = 0.18 * this.pointerY;
  }

  private updateShine(): void {
    if (!this.bustMaterial) return;

    if (this.elapsed >= 2.34 && this.elapsed <= 4.54) {
      const s = (this.elapsed - 2.34) / 2.2;

      this.bustMaterial.uniforms['uShine'].value = 2.8 - (1 - (1 - s) ** 2) * 7.4;
    } else {
      this.bustMaterial.uniforms['uShine'].value = 99;
    }
  }

  private updateGlint(): void {
    if (!this.bustMaterial || this.elapsed < 4.6) return;

    const cycle = 4.2;
    const since = this.elapsed - 4.6;
    const phase = since % cycle;

    if (phase <= 0.9) {
      this.bustMaterial.uniforms['uGlint'].value = this.THREE.MathUtils.lerp(
        this.glintMin,
        this.glintMax,
        phase / 0.9,
      );
    } else {
      this.bustMaterial.uniforms['uGlint'].value = -9;
    }
  }

  private bustVertexShader(): string {
    return `
      uniform float uTime;
      uniform float uAssemble;
      uniform float uSize;
      uniform float uGlint;
      uniform float uShine;

      uniform vec2 uHead;
      uniform vec3 uLight;
      uniform vec3 uRingCenter;
      uniform float uRingRadius;

      attribute float aRand;
      attribute float aPart;
      attribute vec2 aShade;

      varying float vBrightness;
      varying float vAlpha;
      varying float vShine;
      varying float vGlint;
      varying float vPart;

      mat3 rotX(float a) {
        float c = cos(a);
        float s = sin(a);

        return mat3(
          1., 0., 0.,
          0., c, s,
          0., -s, c
        );
      }

      mat3 rotY(float a) {
        float c = cos(a);
        float s = sin(a);

        return mat3(
          c, 0., -s,
          0., 1., 0.,
          s, 0., c
        );
      }

      void main() {
        vec3 home = position;
        vec3 n = normalize(normal);

        float head = smoothstep(-1.3, -0.6, home.y);

        mat3 rotation =
          rotY(uHead.x * (0.25 + 0.75 * head)) *
          rotX(uHead.y * head);

        vec3 pivot = vec3(0., -1., 0.);

        home = pivot + rotation * (home - pivot);
        n = normalize(rotation * n);

        home += n * sin(uTime * 1.4 + aRand * 60.) * 0.006;

        float r2 = fract(
          sin(aRand * 91.7) * 43758.5453
        );

        float t = clamp(
          (uAssemble - aRand * 0.45) / 0.55,
          0.,
          1.
        );

        float e = t < 0.5
          ? 4. * t * t * t
          : 1. - pow(-2. * t + 2., 3.) * 0.5;

        float angle = aRand * 6.28318530718;

        vec3 start =
          uRingCenter +
          vec3(cos(angle), sin(angle), 0.) *
          uRingRadius *
          (1. + (r2 - 0.5) * 0.06);

        vec3 arc = vec3(
          sin(aRand * 40. + uTime * 0.3),
          cos(aRand * 31.),
          0.9 + r2 * 1.4
        ) * sin(e * 3.14159265) * 0.45;

        vec3 p = mix(start, home, e) + arc;

        vec4 mv = modelViewMatrix * vec4(p, 1.);

        vec3 viewNormal = normalize(normalMatrix * n);

        vec3 toLight = uLight - p;

        float lit =
          max(dot(n, normalize(toLight)), 0.) /
          (1. + dot(toLight, toLight) * 0.32);

        float key = max(
          dot(n, normalize(vec3(-0.5, 0.6, 0.7))),
          0.
        );

        float facing = viewNormal.z;
        float rim = pow(1. - abs(facing), 3.);

        float b =
          0.3 +
          key * 0.22 +
          lit * 1.5 +
          rim * 0.14;

        b *= mix(
          0.55,
          1.,
          smoothstep(-0.3, 0.25, facing)
        );

        b *= aShade.x > 0.
          ? 1. + aShade.x * 0.7
          : 1. + aShade.x * 0.5;

        b += aShade.y * (0.26 + key * 0.3);

        if (aPart == 1.) b *= 0.9;

        if (aPart == 2. || aPart == 3.) {
          b *= 0.78;
        }

        if (aPart == 3.) b *= 0.7;

        b *= 0.7 + r2 * 0.5;

        float glint = (
          aPart > 0.5 && aPart < 3.5
        )
          ? 1. - smoothstep(
              0.,
              0.09,
              abs(position.x - uGlint / 2.8)
            )
          : 0.;

        b += glint * 1.2;

        float band = home.y - home.x * 0.5 - uShine;
        float shine = exp(-band * band * 4.);

        b += shine * 1.3;

        gl_Position = projectionMatrix * mv;

        gl_PointSize =
          uSize *
          (0.45 + r2 * r2 * 1.3) *
          (1. + shine * 0.6) /
          max(1., -mv.z);

        vBrightness = b;
        vAlpha = mix(0.75, 1., e);
        vShine = shine;
        vGlint = glint;
        vPart = aPart;
      }
    `;
  }

  private bustFragmentShader(): string {
    return `
      uniform vec3 uInk;
      uniform vec3 uBlue;
      uniform vec3 uCream;

      varying float vBrightness;
      varying float vAlpha;
      varying float vShine;
      varying float vGlint;
      varying float vPart;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float r = length(uv) * 2.;

        if (r > 0.5) discard;

        float alpha = exp(-16. * r * r) * vAlpha;

        vec3 ink = mix(
          uInk,
          uCream,
          vShine * 0.6
        );

        if (vPart == 3.) {
          ink = mix(ink, uBlue, 0.6);
        }

        ink = mix(ink, uBlue, vGlint * 0.7);

        gl_FragColor = vec4(
          ink * vBrightness,
          alpha
        );
      }
    `;
  }

  private setProgress(value: number): void {
    const next = this.THREE.MathUtils.clamp(value, 0, 1);

    this.zone.run(() => {
      this.progress = next;

      this.counter = String(Math.round(next * 100)).padStart(3, '0');
    });
  }

  private showError(): void {
    if (this.destroyed) return;

    this.zone.run(() => {
      this.phase = 'error';
      this.counter = 'Could not load';
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  private shuffle<T>(items: T[]): void {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [items[i], items[j]] = [items[j], items[i]];
    }
  }
}
