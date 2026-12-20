export class Problem extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function requireThat(
  ok,
  status = 400,
  message = "Revisa los datos ingresados.",
) {
  if (!ok) throw new Problem(status, message);
}

export function body(req, ...fields) {
  const b = req.body;
  requireThat(
    b &&
      typeof b === "object" &&
      !Array.isArray(b) &&
      Object.keys(b).every((k) => fields.includes(k)) &&
      fields.every((k) => Object.hasOwn(b, k)),
  );
  return b;
}
export function string(v, max = 100) {
  requireThat(
    typeof v === "string" &&
      v.trim() &&
      v.length <= max &&
      !/[\x00-\x1f]/.test(v),
  );
  return v.trim();
}
export const roles =
  (...allowed) =>
  (req, res, next) => {
    requireThat(allowed.includes(req.user.role), 403, "Acceso restringido.");
    next();
  };
export const admin = roles("admin");
export const staff = roles("admin", "tecnico");
export const circulation = roles("admin", "solicitante");
export function found(row) {
  requireThat(row, 404, "Registro no encontrado.");
  return row;
}
export const validState = (ok) =>
  requireThat(ok, 409, "La operación ya no es posible. Actualiza los datos.");
