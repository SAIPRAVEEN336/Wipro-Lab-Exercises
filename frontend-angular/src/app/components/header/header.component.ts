import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class HeaderComponent {
  protected readonly title = signal('Student Management System');
  protected readonly subtitle = signal('Angular + TypeScript + Spring Boot + MySQL');
}
