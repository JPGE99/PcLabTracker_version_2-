import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Api } from "./api";
interface Loan {
  id: number;
  request: number;
  delivered: string;
  deadline: string;
  due: string;
  extra: number;
  returned: string | null;
  overdue: number;
  type: string;
  brand: string;
  model: string;
  code?: string;
  username?: string;
  condition?: string;
}
@Component({
  selector: "plt-checkout",
  imports: [FormsModule],
  template: ` <div class="between">
      <h1>Préstamos</h1>
      <button class="secondary" (click)="refresh()">Actualizar</button>
    </div>
    <div class="grid">
      @for (l of rows(); track l.id) {
        <article class="panel">
          <div class="between">
            <small>FOLIO #{{ l.id }}</small
            ><span class="tag" [class.muted]="l.overdue">{{
              l.returned ? "Devuelto" : l.overdue ? "Vencido" : "Activo"
            }}</span>
          </div>
          <h2>{{ l.code }} {{ l.brand }} {{ l.model }}</h2>
          <p>{{ l.username }} · Solicitud #{{ l.request }}</p>
          <p>
            Entrega {{ l.delivered.slice(0, 10) }}<br />Límite {{ l.due }}
            @if (l.extra) {
              (+{{ l.extra }} días)
            }
          </p>
          @if (l.returned) {
            <p>Recibido {{ l.returned.slice(0, 10) }} {{ l.condition }}</p>
          }
          @if (admin && !l.returned) {
            @if (!l.extra) {
              <form ngNativeValidate (ngSubmit)="extend(l.id)">
                <label
                  >Días adicionales<input
                    name="days"
                    type="number"
                    min="1"
                    max="7"
                    required
                    [(ngModel)]="days[l.id]" /></label
                ><button class="secondary">Ampliar</button>
              </form>
            }
            <form ngNativeValidate (ngSubmit)="receive(l.id)">
              <label
                >Condición física<input
                  required
                  name="condition"
                  maxlength="500"
                  [(ngModel)]="condition[l.id]"
              /></label>
              <label
                >Destino<select
                  required
                  name="damaged"
                  [(ngModel)]="destination[l.id]"
                >
                  <option value="available">Disponible</option>
                  <option value="service">Mantenimiento por daño</option>
                </select></label
              >
              <button>Registrar devolución</button>
            </form>
          }
        </article>
      } @empty {
        <p>Sin préstamos registrados.</p>
      }
    </div>`,
})
export class Checkout {
  api = inject(Api);
  admin = this.api.user()?.role === "admin";
  rows = signal<Loan[]>([]);
  days: Record<number, number> = {};
  condition: Record<number, string> = {};
  destination: Record<number, string> = {};
  receive(id: number) {
    this.api.run(async () => {
      await this.api.request("loans/" + id + "/return", {
        condition: this.condition[id],
        damaged: this.destination[id] === "service",
      });
      this.refresh();
    }, "Devolución registrada.");
  }
  constructor() {
    this.refresh();
  }
  refresh() {
    this.api.run(async () => this.rows.set(await this.api.request("loans")));
  }
  extend(id: number) {
    this.api.run(async () => {
      await this.api.request("loans/" + id + "/extend", {
        days: this.days[id],
      });
      this.refresh();
    }, "Plazo ampliado.");
  }
}
