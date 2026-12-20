import { Injectable, signal } from "@angular/core";
export interface User {
  username: string;
  role: string;
}
interface Session extends User {
  csrf: string;
}
@Injectable({ providedIn: "root" })
export class Api {
  user = signal<Session | null>(null);
  busy = signal(false);
  message = signal("");
  private count = 0;
  async request<T>(path: string, data?: unknown, method = "POST"): Promise<T> {
    const res = await fetch("/api/v1/" + path, {
      method: data === undefined ? "GET" : method,
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": this.user()?.csrf || "",
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (res.status === 401) this.user.set(null);
    if (!res.ok) throw new Error(json.error);
    return json;
  }
  async run(work: () => Promise<void>, success = "", quiet = false) {
    this.count++;
    this.busy.set(true);
    this.message.set("");
    try {
      await work();
      if (success) this.message.set(success);
    } catch (e) {
      if (!quiet)
        this.message.set(
          e instanceof Error ? e.message : "Revisa la conexión.",
        );
    } finally {
      this.busy.set(--this.count > 0);
    }
  }
}
