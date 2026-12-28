import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/* hace aparecer a los hijos con un desvanecido escalonado cuando la sección entra en pantalla ✿ */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private io?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const host = this.el.nativeElement;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
      const r = host.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9) return; // ya se ve al cargar: no lo escondemos
      host.classList.add('reveal-wait');
      this.io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        host.classList.replace('reveal-wait', 'reveal-in');
        this.io?.disconnect();
      }, { threshold: 0.15 });
      this.io.observe(host);
    });
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }
}
