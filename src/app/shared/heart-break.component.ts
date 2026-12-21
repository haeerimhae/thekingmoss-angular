import { Component } from '@angular/core';

/* el corazón se parte en dos, cae y se desvanece (╥﹏╥) */
@Component({
  selector: 'app-heart-break',
  standalone: true,
  template: `
    <svg class="half half--l" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="heart" /></svg>
    <svg class="half half--r" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="heart" /></svg>
  `,
  styles: [`
    :host { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; z-index: 2; }
    .half { grid-area: 1 / 1; width: 22px; height: 22px; fill: var(--trap); overflow: visible; }
    .half--l { clip-path: polygon(0 0, 50% 0, 43% 30%, 55% 44%, 44% 60%, 53% 74%, 50% 100%, 0 100%); animation: fall-l .95s cubic-bezier(.45, 0, .7, .2) forwards; }
    .half--r { clip-path: polygon(50% 0, 100% 0, 100% 100%, 50% 100%, 53% 74%, 44% 60%, 55% 44%, 43% 30%); animation: fall-r .95s cubic-bezier(.45, 0, .7, .2) forwards; }
    @keyframes fall-l {
      0% { transform: none; opacity: 1; }
      25% { transform: translateX(-3px) rotate(-14deg); opacity: 1; }
      100% { transform: translate(-12px, 38px) rotate(-48deg); opacity: 0; }
    }
    @keyframes fall-r {
      0% { transform: none; opacity: 1; }
      25% { transform: translateX(3px) rotate(14deg); opacity: 1; }
      100% { transform: translate(12px, 42px) rotate(52deg); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) { :host { display: none; } }
  `],
})
export class HeartBreakComponent {
  protected readonly heart = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
}
