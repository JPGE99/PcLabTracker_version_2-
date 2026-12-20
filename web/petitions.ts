import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Api } from "./api";
interface RequestRow {
  id: number;
  expected: string;
  created: string;
  status: string;
  reason: string;
  type: string;
  brand: string;
  model: string;
  location: string;
  username?: string;
  code?: string;
}
@Component({
  selector: "plt-petitions",
  imports: [FormsModule],
  template: ` <div class="between">
      <h1>Solicitudes</h1>
      <button class="secondary" (click)="refresh()">Actualizar</button>
    </div>
    <div class="grid">
      @for (r of rows(); track r.id) {
        <article class="panel">
          <div class="between">
            <small>SOLICITUD #{{ r.id }}</small
            ><span class="tag">{{ r.status }}</span>
          </div>
          <h2>{{ r.code }} {{ r.brand }} {{ r.model }}</h2>
          <p>{{ r.type }} · {{ r.location }}</p>
          <p>{{ r.username }} {{ r.reason }}</p>
          <p>
            Creada {{ r.created.slice(0, 10) }}<br />Devolución solicitada
            {{ r.expected }}
          </p>
          @if (admin && r.status === "pendiente") {
            <button (click)="act(r, 'approve')">Aprobar</button>
            <button class="secondary" (click)="act(r, 'reject')">
              Rechazar
            </button>
          }
          @if (r.status === "pendiente" || (admin && r.status === "aprobada")) {
            <button class="secondary" (click)="act(r, 'cancel')">
              Cancelar solicitud
            </button>
          }
          @if (admin && r.status === "aprobada") {
            <form ngNativeValidate (ngSubmit)="act(r, 'deliver')">
              <label
                >Días desde hoy<input
                  type="number"
                  min="1"
                  max="7"
                  required
                  name="days"
                  [(ngModel)]="days[r.id]" /></label
              ><button>Registrar entrega</button>
            </form>
          }
        </article>
      } @empty {
        <p>Sin solicitudes registradas.</p>
      }
    </div>`,
})
export class Petitions {
  api = inject(Api);
  admin = this.api.user()?.role === "admin";
  rows = signal<RequestRow[]>([]);
  days: Record<number, number> = {};
  constructor() {
    this.refresh();
  }
  refresh() {
    this.api.run(async () => this.rows.set(await this.api.request("requests")));
  }
  act(r: RequestRow, action: string) {
    this.api.run(async () => {
      await this.api.request(
        "requests/" + r.id + "/" + action,
        action === "deliver" ? { days: this.days[r.id] } : {},
      );
      this.refresh();
    }, "Solicitud actualizada.");
  }
}
