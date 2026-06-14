import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FooterComponent],
  template: `
  <div class="footer-container">
    <div class="image-placeholder">
      <img url="" alt="<img>">
    </div>
    <div class="team-div">
      <p>©GIN, 2026</p>
    </div>
    <div class="dev-container">
      <p class="developeri">Developeri:</p>
      <div class="devs">
        <div class="names">
          <p class="devname">Aleksa Milivojevic</p>
          <p class="devname">Nikola Borisov</p>
          <p class="devname">Iva Milosavljevic</p>
        </div>
        <div class="contact">
          <p class="devcontact">kontakt: aleksa.milivojevic@elfak.rs</p>
          <p class="devcontact">kontakt: nikola.borisov@elfak.rs</p>
          <p class="devcontact">kontakt: iva.milosavljevic@elfak.rs</p>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .footer-container {
      display: flex;
      flex-direction: row;
      justify-content: center;
      background-color: whitesmoke;
    }

    .team-div {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 5px;
      margin-right: 50px;
      margin-left: 50px;
    }

    .image-placeholder {
      display: flex;
      flex-direction: column;
      margin-right: 200px;
      background-color: grey;
      min-width: 20%;
      min-height: 100%;
      justify-content: center;
    }

    .dev-container {
      margin-left: 200px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .devs {
      display: flex;
      flex-direction: row;
      margin-bottom: 10px;
    }

    .devname, .devcontact {
      margin: 1px;
    }

    .developeri {
      margin: 0;
      margin-top:20px;
      margin-bottom: 10px;
    }
    
    .names {
      margin: 0;
      margin-right: 15px;
    }

    img {
      height: 40%;
      width: 40%;
      align-self: center;
      text-align: center;
    }
  `]
})
export class FooterComponent {

}
