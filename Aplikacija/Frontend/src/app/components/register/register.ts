import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-register',
  imports: [],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  username = input.required<string>();
  email = input.required<string>();
  password1 = input.required<string>();
  password2 = input.required<string>();
}
