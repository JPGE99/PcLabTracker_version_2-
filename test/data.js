export const detail = {
  type: "Portátil",
  brand: "Marca",
  model: "Modelo",
  serial: "privada",
  location: "Aula 1",
};
export const add = async (a, code = "PC-01") =>
  (await a("equipment", { ...detail, code }, 201)).id;
export const ask = async (s, equipment) =>
  (
    await s(
      "requests",
      { equipment, reason: "Práctica", expected: (await s("equipment")).today },
      201,
    )
  ).id;
export async function reserve(a, s, equipment) {
  const id = await ask(s, equipment);
  await a("requests/" + id + "/approve", {});
  return id;
}
export const lend = async (a, s, equipment, days = 7) =>
  (
    await a(
      "requests/" + (await reserve(a, s, equipment)) + "/deliver",
      { days },
      201,
    )
  ).id;
