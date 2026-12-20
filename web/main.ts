import { Accounts } from "./accounts";
import { Catalog } from "./catalog";
import { Petitions } from "./petitions";
import { Checkout } from "./checkout";
import { Workshop } from "./workshop";
import { Reports } from "./reports";
import { Component, signal, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { bootstrapApplication } from "@angular/platform-browser";
import { Api } from "./api";

@Component({
  selector: "plt-root",
  imports: [
    Accounts,
    Reports,
    Workshop,
    Checkout,
    Petitions,
    Catalog,
    FormsModule,
  ],
  template: `
    <header>
      <div class="brand">
        <span class="mark" aria-hidden="true">▣</span> PcLabTracker
      </div>
      @if (api.user(); as me) {
        <nav>
          <button
            [attr.aria-current]="page() === 'Inventario' ? 'page' : null"
            (click)="go('Inventario')"
          >
            Inventario
          </button>
          @if (me.role !== "tecnico") {
            <button
              [attr.aria-current]="page() === 'Solicitudes' ? 'page' : null"
              (click)="go('Solicitudes')"
            >
              Solicitudes
            </button>
          }
          @if (me.role !== "tecnico") {
            <button
              [attr.aria-current]="page() === 'Préstamos' ? 'page' : null"
              (click)="go('Préstamos')"
            >
              Préstamos
            </button>
          }
          @if (me.role !== "solicitante") {
            <button
              [attr.aria-current]="page() === 'Taller' ? 'page' : null"
              (click)="go('Taller')"
            >
              Taller
            </button>
          }
          @if (me.role === "admin") {
            <button
              [attr.aria-current]="page() === 'Reportes' ? 'page' : null"
              (click)="go('Reportes')"
            >
              Reportes
            </button>
          }
          @if (me.role === "admin") {
            <button
              [attr.aria-current]="page() === 'Cuentas' ? 'page' : null"
              (click)="go('Cuentas')"
            >
              Cuentas
            </button>
          }
        </nav>
        <div class="row">
          <span>{{ me.username }} · {{ me.role }}</span
          ><button class="ghost" (click)="logout()">Salir</button>
        </div>
      }
    </header>
    <div class="notice" aria-live="polite">
      @if (api.busy()) {
        Procesando…
      } @else {
        {{ api.message() }}
      }
    </div>
    @if (api.user(); as me) {
      <main>
        @if (page() === "Reportes") {
          <plt-reports />
        }
        @if (page() === "Taller") {
          <plt-workshop />
        }
        @if (page() === "Préstamos") {
          <plt-checkout />
        }
        @if (page() === "Solicitudes") {
          <plt-petitions />
        }
        @if (page() === "Inventario") {
          <plt-catalog />
        }

        @if (page() === "Cuentas" && me.role === "admin") {
          <plt-accounts />
        }
      </main>
    } @else {
      <main class="welcome">
        <section>
          <small>LABORATORIO DE CÓMPUTO</small>
          <h1>Equipos y<br />préstamos</h1>
          <p>
            Consulta la disponibilidad y da seguimiento a los movimientos del
            laboratorio.
          </p>
        </section>
        <form class="panel" ngNativeValidate (ngSubmit)="login()">
          <h2>Iniciar sesión</h2>
          <label
            >Usuario<input
              name="username"
              required
              autocomplete="username"
              [(ngModel)]="username"
          /></label>
          <label
            >Contraseña<input
              type="password"
              name="password"
              required
              autocomplete="current-password"
              [(ngModel)]="password"
          /></label>
          <button [disabled]="api.busy()">Entrar</button>
        </form>
      </main>
    }
  `,
})
class App {
  api = inject(Api);
  page = signal("");
  username = "";
  password = "";
  constructor() {
    this.api.run(
      async () => {
        this.api.user.set(await this.api.request("session"));
        this.go("Inventario");
      },
      "",
      true,
    );
  }
  go(p: string) {
    this.page.set(p);
    this.password = "";
    this.username = "";
    this.api.message.set("");
  }
  login() {
    this.api.run(async () => {
      const credentials = { username: this.username, password: this.password };
      this.password = "";
      this.api.user.set(await this.api.request("login", credentials));
      this.go("Inventario");
    });
  }
  logout() {
    this.api.run(async () => {
      await this.api.request("logout", {});
      this.api.user.set(null);
      this.page.set("");
      this.password = "";
      this.username = "";
    });
  }
}
bootstrapApplication(App);
