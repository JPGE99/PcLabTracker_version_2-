import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Api } from "./api";
interface Item {
  id: string;
  code?: string;
  serial?: string;
  type: string;
  brand: string;
  model: string;
  location: string;
  state: string;
  available: number;
  updated?: string;
  occupation?: string;
}
interface Results {
  items: Item[];
  total: number;
  estimate: string | null;
  available: number;
  today: string;
  last: string;
}
const empty = () => ({
  code: "",
  type: "",
  brand: "",
  model: "",
  serial: "",
  location: "",
});
@Component({
  selector: "plt-catalog",
  imports: [FormsModule],
  template: `
    <div class="between">
      <h1>Inventario</h1>
      @if (admin) {
        <button (click)="edit()">Registrar equipo</button>
      }
    </div>
    @if (editing()) {
      <form class="panel filters" ngNativeValidate (ngSubmit)="save()">
        @for (field of fields; track field.key) {
          <label
            >{{ field.label
            }}<input
              [name]="field.key"
              required
              [maxlength]="field.key === 'code' ? 40 : 100"
              [disabled]="!!id && field.key === 'code'"
              [(ngModel)]="draft[field.key]"
          /></label>
        }
        <button>Guardar</button
        ><button type="button" class="secondary" (click)="editing.set(false)">
          Cancelar
        </button>
      </form>
    }
    <form class="panel filters" (ngSubmit)="load(1)">
      @if (staff) {
        <label
          >Inventario<input name="code" [(ngModel)]="filters.code"
        /></label>
      }
      <label>Tipo<input name="type" [(ngModel)]="filters.type" /></label>
      <label
        >Ubicación<input name="location" [(ngModel)]="filters.location"
      /></label>
      <label
        >Disponibilidad<select name="available" [(ngModel)]="filters.available">
          <option value="">Todas</option>
          <option value="1">Solicitable</option>
          <option value="0">No solicitable</option>
        </select></label
      >
      <button>Filtrar</button>
    </form>
    @if (result(); as data) {
      <div class="between">
        <p aria-live="polite">
          {{ data.total }} {{ data.total === 1 ? "equipo" : "equipos" }} ·
          Página {{ page }}
        </p>
        <div class="row">
          @if (page > 1) {
            <button class="secondary" (click)="load(page - 1)">Anterior</button>
          }
          @if (page * 24 < data.total) {
            <button class="secondary" (click)="load(page + 1)">
              Siguiente
            </button>
          }
        </div>
      </div>
      @if (!staff && !data.available) {
        <p class="panel">
          {{
            data.estimate
              ? "Próxima devolución estimada en estos resultados (sin garantía) · " +
                data.estimate
              : "Sin estimación de devolución para estos filtros."
          }}
        </p>
      }
      <div class="grid">
        @for (item of data.items; track item.id) {
          <article class="panel">
            <div class="between">
              <small>{{ item.type }}</small
              ><span class="tag" [class.muted]="!item.available">{{
                item.occupation || item.state
              }}</span>
            </div>
            <h2>{{ item.brand }} {{ item.model }}</h2>
            <p>{{ item.location }}</p>
            @if (staff) {
              <p>
                {{ item.code }} · Serie {{ item.serial }}<br />Actualizado
                {{ item.updated?.slice(0, 16)?.replace("T", " ") }}
              </p>
            }
            @if (admin) {
              <button class="secondary" (click)="edit(item)">Editar</button>
            }
            @if (!staff && item.available) {
              <form ngNativeValidate (ngSubmit)="submit(item.id)">
                <label
                  >Motivo académico<input
                    required
                    maxlength="500"
                    name="reason"
                    [(ngModel)]="reason[item.id]"
                /></label>
                <label
                  >Devolución prevista<input
                    required
                    type="date"
                    [min]="data.today"
                    [max]="data.last"
                    name="expected"
                    [(ngModel)]="expected[item.id]"
                /></label>
                <button [disabled]="api.busy()">Solicitar</button>
              </form>
            }
            @if (
              staff && item.state !== "prestado" && (admin || item.available)
            ) {
              <details>
                <summary>Gestionar estado</summary>
                <form ngNativeValidate (ngSubmit)="update(item.id)">
                  @if (item.occupation) {
                    <p>Esta acción cancela la solicitud abierta.</p>
                  }
                  <label
                    >Acción<select
                      required
                      name="action"
                      [(ngModel)]="actions[item.id]"
                    >
                      @if (item.state === "disponible") {
                        <option value="service">Enviar a mantenimiento</option>
                      }
                      @if (admin && item.state !== "baja") {
                        <option value="retire">Dar de baja</option>
                      }
                      @if (admin && item.state === "baja") {
                        <option value="activate">Reactivar</option>
                      }
                    </select></label
                  >
                  <label
                    >Descripción o motivo<input
                      required
                      maxlength="500"
                      name="note"
                      [(ngModel)]="notes[item.id]"
                  /></label>
                  <button>Confirmar cambio</button>
                </form>
              </details>
            }
          </article>
        } @empty {
          <p>Sin equipos para estos filtros.</p>
        }
      </div>
    }
  `,
})
export class Catalog {
  api = inject(Api);
  admin = this.api.user()?.role === "admin";
  staff = this.api.user()?.role !== "solicitante";
  fields = Object.entries({
    code: "Identificador",
    type: "Tipo",
    brand: "Marca",
    model: "Modelo",
    serial: "Serie",
    location: "Ubicación",
  }).map(([key, label]) => ({
    key: key as keyof ReturnType<typeof empty>,
    label,
  }));
  result = signal<Results | null>(null);
  editing = signal(false);
  id = "";
  draft = empty();
  page = 1;
  filters = { type: "", location: "", available: "", code: "" };
  reason: Record<string, string> = {};
  expected: Record<string, string> = {};
  submit(equipment: string) {
    this.api.run(async () => {
      await this.api.request("requests", {
        equipment,
        reason: this.reason[equipment],
        expected: this.expected[equipment],
      });
      delete this.reason[equipment];
      delete this.expected[equipment];
      this.load();
    }, "Solicitud enviada. Consulta su estado en Solicitudes.");
  }
  actions: Record<string, string> = {};
  notes: Record<string, string> = {};
  update(id: string) {
    this.api.run(async () => {
      await this.api.request("equipment/" + id + "/" + this.actions[id], {
        note: this.notes[id],
      });
      delete this.actions[id];
      delete this.notes[id];
      this.load();
    }, "Estado actualizado.");
  }
  constructor() {
    this.load(1);
  }
  private sequence = 0;
  load(page = this.page) {
    const query = new URLSearchParams({ page: String(page) });
    for (const [k, v] of Object.entries(this.filters))
      if (v.trim()) query.set(k, v.trim());
    const current = ++this.sequence;
    this.api.run(async () => {
      const data = await this.api.request<Results>("equipment?" + query);
      if (current === this.sequence) {
        this.page = page;
        this.result.set(data);
      }
    });
  }
  edit(item?: Item) {
    this.draft = empty();
    if (item)
      for (const { key } of this.fields) this.draft[key] = item[key] || "";
    this.id = item?.id || "";
    this.editing.set(true);
    window.scrollTo(0, 0);
  }
  save() {
    this.api.run(async () => {
      const { code, ...detail } = this.draft;
      if (this.id)
        await this.api.request("equipment/" + this.id, detail, "PUT");
      else await this.api.request("equipment", this.draft);
      this.editing.set(false);
      this.load(1);
    }, "Equipo guardado.");
  }
}
