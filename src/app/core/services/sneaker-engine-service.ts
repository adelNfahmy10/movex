import { Injectable, computed, signal } from '@angular/core';
import { SNEAKERS } from '../data/sneakers.data';
import { BagState, Sneaker } from '../models/sneaker.model';

@Injectable({ providedIn: 'root' })
export class SneakerEngineService {
  readonly sneakers = SNEAKERS;
  readonly index = signal(5);
  readonly current = computed(() => this.sneakers[this.index()]);
  readonly bag = signal<BagState>({ count: 0, subtotal: 132, freeShipping: false });
  readonly progress = computed(() => Math.min(100, (this.bag().subtotal / 150) * 100));

  select(index: number): Sneaker {
    const next = Math.max(0, Math.min(this.sneakers.length - 1, index));
    this.index.set(next);
    return this.current();
  }

  step(direction: number): Sneaker {
    return this.select(this.index() + Math.sign(direction));
  }

  addToBag(): BagState {
    const current = this.bag();
    const subtotal = Math.min(150, current.subtotal + 140);
    const next = { count: current.count + 1, subtotal, freeShipping: subtotal >= 150 };
    this.bag.set(next);
    return next;
  }
}
