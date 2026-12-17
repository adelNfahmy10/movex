import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';

type ProjectCategory = 'All' | 'Graduation' | 'Corporate' | 'Brand Activation' | 'Special Events';

interface WorkProject {
  id: number;
  number: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  description: string;
  location: string;
  year: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  link: string;
}

@Component({
  selector: 'app-our-work',
  standalone: true,
  templateUrl: './our-work.html',
  styleUrl: './our-work.scss',
})
export class OurWork implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  readonly activeFilter = signal<ProjectCategory>('All');

  // PROJECTS ORDER
  // Corporate → Brand Activation → Special Events → Graduation
  readonly projects: WorkProject[] = [
    {
      id: 2,
      number: '01',
      title: 'Beyond The Conference',
      category: 'Corporate',
      description:
        'A professional gathering brought to life through thoughtful planning and production.',
      location: 'Cairo, Egypt',
      year: '2026',
      image:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=85',
      imageAlt: 'Corporate conference with attendees and stage',
      link: '#contact',
    },
    {
      id: 3,
      number: '02',
      title: 'The Brand Experience',
      category: 'Brand Activation',
      description: 'An immersive brand experience built to connect people with a story.',
      location: 'Giza, Egypt',
      year: '2025',
      image:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85',
      imageAlt: 'Audience experiencing a live branded event',
      link: '#contact',
    },
    {
      id: 4,
      number: '03',
      title: 'A Night To Remember',
      category: 'Special Events',
      description:
        'A carefully produced evening where atmosphere, entertainment, and details come together.',
      location: 'Cairo, Egypt',
      year: '2025',
      image:
        'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1400&q=85',
      imageAlt: 'Live concert stage illuminated with dramatic lights',
      link: '#contact',
    },
    {
      id: 1,
      number: '04',
      title: 'The Graduation Experience',
      category: 'Graduation',
      description:
        'A celebration designed to turn years of achievement into a moment worth remembering.',
      location: 'Cairo, Egypt',
      year: '2026',
      image:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=2000&q=85',
      imageAlt: 'Large live event with a spectacular stage and audience',
      featured: true,
      link: '#contact',
    },
    {
      id: 5,
      number: '05',
      title: 'The Next Chapter',
      category: 'Graduation',
      description:
        'A milestone celebration with a stage, production, and atmosphere made for the occasion.',
      location: 'Alexandria, Egypt',
      year: '2025',
      image:
        'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=85',
      imageAlt: 'Live event audience enjoying a performance',
      link: '#contact',
    },
  ];

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();

    if (filter === 'All') {
      return this.projects;
    }

    return this.projects.filter((project) => project.category === filter);
  });

  private gsapContext?: { revert: () => void };
  private refreshScrollTrigger?: () => void;
  private destroyed = false;

  setFilter(filter: ProjectCategory): void {
    this.activeFilter.set(filter);

    if (!isPlatformBrowser(this.platformId) || !this.refreshScrollTrigger) {
      return;
    }

    requestAnimationFrame(() => {
      if (!this.destroyed) {
        this.refreshScrollTrigger?.();
      }
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      void this.initializeAnimations();
    });
  }

  private async initializeAnimations(): Promise<void> {
    try {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (this.destroyed) return;

      gsap.registerPlugin(ScrollTrigger);

      const root = this.elementRef.nativeElement;

      const context = gsap.context(() => {
        // Header reveal
        gsap.from('.work-header-top > *, .work-heading > *', {
          y: 45,
          opacity: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.work-header',
            start: 'top 78%',
            once: true,
          },
        });

        // Filters reveal
        gsap.from('.work-filters', {
          y: 25,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.work-filters',
            start: 'top 88%',
            once: true,
          },
        });

        // Project reveal
        const projectCards = gsap.utils.toArray('.work-project', root) as HTMLElement[];

        projectCards.forEach((card, index) => {
          gsap.from(card, {
            y: 65,
            opacity: 0,
            duration: 1,
            delay: (index % 2) * 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              once: true,
            },
          });
        });

        // Image parallax
        const images = gsap.utils.toArray('.work-project-image img', root) as HTMLElement[];

        images.forEach((image) => {
          gsap.fromTo(
            image,
            { yPercent: -4, scale: 1.08 },
            {
              yPercent: 4,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: image.closest('.work-project'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            },
          );
        });

        // Bottom CTA
        gsap.from('.work-footer > *', {
          y: 35,
          opacity: 0,
          duration: 0.85,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.work-footer',
            start: 'top 85%',
            once: true,
          },
        });
      }, root);

      if (this.destroyed) {
        context.revert();
        return;
      }

      this.gsapContext = context;
      this.refreshScrollTrigger = () => ScrollTrigger.refresh();

      ScrollTrigger.refresh();
    } catch (error) {
      console.warn('Our Work animation initialization failed:', error);
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.gsapContext?.revert();
    this.gsapContext = undefined;
    this.refreshScrollTrigger = undefined;
  }
}
