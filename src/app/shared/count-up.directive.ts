import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/* el número cuenta desde 0 cuando aparece en pantalla (ﾉ◕ヮ◕)ﾉ */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective {
  readonly appCountUp = input.required<number>();
  readonly countDuration = input(1800);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly format = new Intl.NumberFormat('es-PE');
  private frame = 0;
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      const target = this.appCountUp();
      node.textContent = this.format.format(target);

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce || !('IntersectionObserver' in window)) return;

      node.textContent = this.format.format(0);
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.observer?.disconnect();
            this.run(node, target);
          }
        },
        { threshold: 0.4 },
      );
      this.observer.observe(node);
    });

    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.frame);
      this.observer?.disconnect();
    });
  }

  private run(node: HTMLElement, target: number): void {
    const start = performance.now();
    const duration = this.countDuration();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = this.format.format(Math.round(target * eased));
      if (t < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
}
