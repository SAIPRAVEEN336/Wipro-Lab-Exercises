import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class FooterComponent {
  protected readonly year = signal(new Date().getFullYear());
}
