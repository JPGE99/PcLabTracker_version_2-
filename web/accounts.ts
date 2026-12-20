import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Api, User } from "./api";

interface Account extends User {
  id: number;
  active: boolean;
}

@Component({
  selector: "plt-accounts",
  imports: [FormsModule],
  styleUrl: "./accounts.css",
  template: `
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
        <button [disabled]="api.busy()">Crear cuenta</button>
      </form>
      <div class="lists">
        @for (group of groups(); track group.title) {
          <section class="panel" [attr.aria-label]="group.title">
            <h2>
              {{ group.title }}
              <span class="count">{{ group.users.length }}</span>
            </h2>
            <ul>
              @for (u of group.users; track u.id) {
                <li>
                  <div class="identity">
                    <strong>{{ u.username }}</strong>
                    @if (u.role !== "solicitante") {
                      <span class="tag">{{
                        u.role === "admin" ? "Administrador" : "Técnico"
                      }}</span>
                    }
                    @if (!u.active) {
                      <span class="tag muted">De baja</span>
                    }
                  </div>
                  @if (u.username === api.user()?.username) {
                    <span class="self">Tu cuenta</span>
                  } @else {
                    <button
                      type="button"
                      class="secondary"
                      [class.danger]="u.active"
                      [attr.aria-label]="
                        (u.active ? 'Dar de baja a ' : 'Reactivar a ') +
                        u.username
                      "
                      [disabled]="api.busy()"
                      (click)="selected.set(u); confirm.showModal()"
                    >
                      {{ u.active ? "Dar de baja" : "Reactivar" }}
                    </button>
                  }
                </li>
              } @empty {
                @if (!api.busy()) {
                  <li>Sin cuentas en esta lista.</li>
                }
              }
            </ul>
          </section>
        }
      </div>
    </div>
    <dialog
      #confirm
      aria-labelledby="question"
      aria-describedby="impact"
      (close)="selected.set(null)"
    >
      <h2 id="question">
        ¿{{ selected()?.active ? "Dar de baja" : "Reactivar" }} a
        {{ selected()?.username }}?
      </h2>
      <p id="impact">
        @if (selected()?.active) {
          Se cerrarán sus sesiones y perderá el acceso. Se conservará su
          historial.
          @if (selected()?.role === "solicitante") {
            Los préstamos seguirán activos. Las solicitudes abiertas bloquearán
            el equipo hasta que las canceles o reactives la cuenta.
          }
        } @else {
          Podrá volver a iniciar sesión con su contraseña y conservará su
          perfil.
        }
      </p>
      <div class="row">
        <button
          type="button"
          class="secondary"
          autofocus
          (click)="confirm.close()"
        >
          Cancelar
        </button>
        <button
          type="button"
          [class.confirm-off]="selected()?.active"
          (click)="changeStatus(confirm)"
        >
          {{ selected()?.active ? "Confirmar baja" : "Confirmar reactivación" }}
        </button>
      </div>
    </dialog>
  `,
})
export class Accounts {
  api = inject(Api);
  username = "";
  password = "";
  role = "solicitante";
  selected = signal<Account | null>(null);
  private users = signal<Account[]>([]);
  groups = computed(() => [
    {
      title: "Personal",
      users: this.users().filter((u) => u.role !== "solicitante"),
    },
    {
      title: "Solicitantes",
      users: this.users().filter((u) => u.role === "solicitante"),
    },
  ]);
  constructor() {
    this.api.run(() => this.refresh());
  }
  private async refresh() {
    this.users.set(await this.api.request<Account[]>("users"));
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
      this.username = "";
      this.role = "solicitante";
      await this.refresh();
    }, "Cuenta creada.");
  }
  changeStatus(dialog: HTMLDialogElement) {
    const user = this.selected();
    if (!user || this.api.busy()) return;
    dialog.close();
    const action = user.active ? "deactivate" : "reactivate";
    this.api.run(
      async () => {
        await this.api.request("users/" + user.id + "/" + action, {});
        await this.refresh();
      },
      user.active ? "Cuenta dada de baja." : "Cuenta reactivada.",
    );
  }
}
