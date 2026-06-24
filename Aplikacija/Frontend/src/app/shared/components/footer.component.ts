import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
  <div class="footer-container">
    <div class="logo-area">
      <img src="https://res.cloudinary.com/dduuftifj/image/upload/v1782207608/logo_dm7s3q.png" alt="Logo" class="logo-img">
    </div>
    <div class="team-div">
      <p class="team-year">© GIN, 2026</p>
    </div>
    <div class="dev-container">
      <p class="developeri">{{ 'devs' | translate }}</p>
      <div class="devs">
        <div class="names">
          <p class="devname">Aleksa Milivojević</p>
          <p class="devname">Nikola Borisov</p>
          <p class="devname">Iva Milosavljević</p>
        </div>
        <div class="contact">
          <p class="devcontact">{{ "contact" | translate }} aleksa.milivojevic&#64;elfak.rs</p>
          <p class="devcontact">{{ "contact" | translate }} nikolaborisov&#64;elfak.rs</p>
          <p class="devcontact">{{ "contact" | translate }} iva.milosavljevic&#64;elfak.rs</p>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .footer-container {
      display: flex;
      flex-direction: row;
      justify-content: space-around;
      align-items: center;
      background: rgba(10, 10, 10, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.8);
      padding: 1.5rem 3rem;
      width: 100%;
      box-sizing: border-box;
      font-family: 'Garamond', Times, serif;
      z-index: 10;
      flex-wrap: wrap;
      gap: 2rem;
    }

    .logo-area {
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 16px;
      transition: all 0.3s ease;
      margin-left: auto;
    }

    .logo-area:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .logo-img {
      height: 100px;
      width: auto;
      filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.2)) brightness(1.1);
    }

    .team-div {
      display: flex;
      flex-direction: column;
      justify-content: center;
      margin-left: auto;;
    }

    .team-year {
      font-size: 1.3rem;
      font-weight: 600;
      color: #ffffff;
      margin: 0;
      letter-spacing: 1px;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
    }

    .dev-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      font-size: 0.95rem;
      margin-left: auto;
    }

    .developeri {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: #ffffff;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .devs {
      display: flex;
      flex-direction: row;
      gap: 1.5rem;
    }

    .names, .contact {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .devname {
      margin: 0;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.9);
    }

    .devcontact {
      margin: 0;
      color: rgba(255, 255, 255, 0.6);
      transition: color 0.2s ease;
    }

    .devcontact:hover {
      color: #ffffff;
    }

    @media (max-width: 768px) {
      .footer-container {
        flex-direction: column;
        text-align: center;
        padding: 2rem 1rem;
      }
      .devs {
        flex-direction: column;
        gap: 0.8rem;
      }
      .logo-area {
        margin-right: 0;
      }
    }
  `]
})
export class FooterComponent {

}
