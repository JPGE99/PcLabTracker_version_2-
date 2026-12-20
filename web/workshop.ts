import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Api } from "./api";
interface Incident {
  id: number;
  equipment: string;
  code: string;
  model: string;
  description: string;
  started: string;
  closed: string | null;
  result: string | null;
  work: { at: string; note: string }[];
}
@Component({
  selector: "plt-workshop",
  imports: [FormsModule],
  template: ` <div class="between">
      <h1>Taller</h1>
      <button class="secondary" (click)="refresh()">Actualizar</button>
    </div>
    <p>Registra incidencias desde Gestionar estado en Inventario.</p>
    <div class="grid">
      @for (i of rows(); track i.id) {
        <article class="panel">
          <small>INCIDENCIA #{{ i.id }}</small>
          <h2>{{ i.code }} · {{ i.model }}</h2>
          <p>{{ i.started.slice(0, 10) }} · {{ i.description }}</p>
          @for (w of i.work; track $index) {
            <p>{{ w.at.slice(0, 10) }} · {{ w.note }}</p>
          }
          @if (i.closed) {
            <p>Cierre {{ i.closed.slice(0, 10) }} · {{ i.result }}</p>
          } @else if (api.user()?.role === "tecnico") {
            <form ngNativeValidate (ngSubmit)="record(i)">
              <label
                >Intervención o resultado<input
                  required
                  name="note"
                  maxlength="500"
                  [(ngModel)]="notes[i.id]"
              /></label>
              <label
                >Seguimiento<select
                  required
                  name="action"
                  [(ngModel)]="actions[i.id]"
                >
                  <option value="work">Continuar en taller</option>
                  <option value="resolve">Resuelto y disponible</option>
                </select></label
              >
              <button>Registrar trabajo</button>
            </form>
          }
        </article>
      } @empty {
        <p>Sin incidencias registradas.</p>
      }
    </div>`,
})
export class Workshop {
  api = inject(Api);
  rows = signal<Incident[]>([]);
  actions: Record<number, string> = {};
  notes: Record<number, string> = {};
  constructor() {
    this.refresh();
  }
  refresh() {
    this.api.run(async () =>
      this.rows.set(await this.api.request("maintenance")),
    );
  }
  record(i: Incident) {
    this.api.run(async () => {
      await this.api.request(
        "equipment/" + i.equipment + "/" + this.actions[i.id],
        { note: this.notes[i.id] },
      );
      delete this.notes[i.id];
      delete this.actions[i.id];
      this.refresh();
    }, "Trabajo registrado.");
  }
}
