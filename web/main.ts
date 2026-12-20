import { Catalog } from "./catalog";
import { Petitions } from "./petitions";
import { Checkout } from "./checkout";
import { Workshop } from "./workshop";
import { Reports } from "./reports";
import { Component, signal, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { bootstrapApplication } from "@angular/platform-browser";
import { Api, User } from "./api";

@Component({
  selector: "plt-root",
  imports: [Reports, Workshop, Checkout, Petitions, Catalog, FormsModule],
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

        @if (page() === "Cuentas") {
          <h1>Cuentas</h1>
          <div class="columns">
            <form ngNativeValidate (ngSubmit)="create()" class="panel">
              <h2>Registrar usuario</h2>
              <label
                >Usuario<input
                  name="name"
                  required
                  pattern="[a-zA-Z0-9._\\-]{3,48}"
                  [(ngModel)]="username"
                  autocomplete="off"
              /></label>
              <label
                >Contraseña inicial<input
                  name="password"
                  type="password"
                  autocomplete="new-password"
                  required
                  minlength="12"
                  [(ngModel)]="password"
              /></label>
              <label
                >Perfil<select name="role" [(ngModel)]="role">
                  <option value="solicitante">Solicitante</option>
                  <option value="tecnico">Técnico</option>
                  <option value="admin">Administrador</option>
                </select></label
              >
              <button>Crear cuenta</button>
            </form>
            <section class="panel">
              <h2>Personal y solicitantes</h2>
              @for (u of users(); track u.username) {
                <p class="between">
                  {{ u.username }} <span class="tag">{{ u.role }}</span>
                </p>
              }
            </section>
          </div>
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
  users = signal<User[]>([]);
  username = "";
  password = "";
  role = "solicitante";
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
    if (p === "Cuentas")
      this.api.run(async () => this.users.set(await this.api.request("users")));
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
      this.users.set([]);
      this.page.set("");
      this.password = "";
      this.username = "";
    });
  }
  create() {
    this.api.run(async () => {
      const input = {
        username: this.username,
        password: this.password,
        role: this.role,
      };
      this.password = "";
      await this.api.request("users", input);
      this.go("Cuentas");
    }, "Cuenta creada.");
  }
}
bootstrapApplication(App);
