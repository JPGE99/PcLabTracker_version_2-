import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Api } from "./api";
interface Report {
  from: string;
  to: string;
  counts: Record<string, number>;
  overdue: number;
  active: {
    id: number;
    code: string;
    username: string;
    due: string;
    overdue: number;
  }[];
  events: {
    id: number;
    at: string;
    action: string;
    note: string | null;
    ref: number | null;
    code: string;
    username: string;
  }[];
}
@Component({
  selector: "plt-reports",
  imports: [FormsModule],
  template: `
    <h1>Reportes</h1>
    @if (data(); as d) {
      <h2>Inventario por estado físico</h2>
      <div class="filters">
        @for (s of states; track s) {
          <div class="panel">
            <strong>{{ d.counts[s] }}</strong> · {{ s }}
          </div>
        }
      </div>
      <p>Los disponibles incluyen equipos con solicitud o reserva.</p>
      <section class="panel">
        <h2>
          {{ d.active.length }}
          {{
            d.active.length === 1 ? "préstamo activo" : "préstamos activos"
          }}
          · {{ d.overdue }} {{ d.overdue === 1 ? "vencido" : "vencidos" }}
        </h2>
        @for (l of d.active; track l.id) {
          <p>
            Folio #{{ l.id }} · {{ l.code }} · {{ l.username }} · {{ l.due }}
            @if (l.overdue) {
              <strong>Vencido</strong>
            }
          </p>
        }
      </section>
      <form class="filters" ngNativeValidate (ngSubmit)="load()">
        <label
          >Desde<input type="date" required name="from" [(ngModel)]="from"
        /></label>
        <label
          >Hasta<input type="date" required name="to" [(ngModel)]="to" /></label
        ><button>Consultar historial</button>
      </form>
      <section class="panel">
        <h2>Movimientos · {{ d.from }} al {{ d.to }}</h2>
        @for (e of d.events; track e.id) {
          <p>
            <strong
              >{{ e.action }}
              @if (e.ref) {
                #{{ e.ref }}
              }
            </strong>
            · {{ e.code }} · {{ e.username }} ·
            {{ e.at.slice(0, 19).replace("T", " ") }} {{ e.note }}
          </p>
        } @empty {
          <p>Sin movimientos en el periodo.</p>
        }
      </section>
    }
  `,
})
export class Reports {
  api = inject(Api);
  data = signal<Report | null>(null);
  states = ["disponible", "prestado", "mantenimiento", "baja"];
  from = "";
  to = "";
  constructor() {
    this.load();
  }
  load() {
    this.api.run(async () => {
      const d = await this.api.request<Report>(
        "reports" +
          (this.from
            ? "?" + new URLSearchParams({ from: this.from, to: this.to })
            : ""),
      );
      this.from = d.from;
      this.to = d.to;
      this.data.set(d);
    });
  }
}
