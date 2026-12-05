// Firmas de Bold (sin BD ni red). Los valores esperados están calculados a mano con la fórmula
// de la documentación, para fijar el orden de la concatenación y la codificación.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { firmaIntegridad, firmaWebhookValida } from "../src/bold";

const ENTORNO = { ...process.env };

beforeEach(() => {
  process.env.BOLD_LLAVE_IDENTIDAD = "identidad";
  process.env.BOLD_LLAVE_SECRETA = "kgfq2nN0o52XqnuXZWIN2F";
  delete process.env.BOLD_ENTORNO;
});

afterEach(() => {
  process.env = { ...ENTORNO };
});

describe("hash de integridad", () => {
  it("es SHA-256 hex de {Identificador}{Monto}{Divisa}{LlaveSecreta}", () => {
    expect(firmaIntegridad("inv0334", 39400)).toBe(
      "620a64c6eab8858d0f96d4f818a1d77be5e9b9eb9dc681f527de1af54fc1b739",
    );
  });
});

describe("firma del webhook", () => {
  const cuerpo = '{"id":"x"}';
  // HMAC-SHA256 hex de base64(cuerpo) con la clave "clave".
  const conClave = "94c8e87efcf0b2e8427d55c2b1ae324d72279684f3ea0025023883de508e5811";

  it("acepta la HMAC del cuerpo en base64 con la llave secreta", () => {
    process.env.BOLD_LLAVE_SECRETA = "clave";
    expect(firmaWebhookValida(cuerpo, conClave)).toBe(true);
    expect(firmaWebhookValida(cuerpo, conClave.toUpperCase())).toBe(true);
  });

  it("rechaza otra firma, otro cuerpo o ninguna firma", () => {
    process.env.BOLD_LLAVE_SECRETA = "clave";
    expect(firmaWebhookValida(cuerpo, conClave.replace(/^9/, "8"))).toBe(false);
    expect(firmaWebhookValida('{"id":"y"}', conClave)).toBe(false);
    expect(firmaWebhookValida(cuerpo, null)).toBe(false);
    expect(firmaWebhookValida(cuerpo, "abc")).toBe(false);
  });

  it("usa la clave vacía solo con BOLD_ENTORNO=pruebas", () => {
    const sinClave = "ead9f9ed3a7426951742ccdac6560c2c2f6bbd092171d2f70fe5a704ad8d37a5";
    process.env.BOLD_LLAVE_SECRETA = "clave";
    process.env.BOLD_ENTORNO = "pruebas";
    expect(firmaWebhookValida(cuerpo, sinClave)).toBe(true);
    expect(firmaWebhookValida(cuerpo, conClave)).toBe(false);
    // Sin la variable (o con otro valor) se exige la llave secreta.
    delete process.env.BOLD_ENTORNO;
    expect(firmaWebhookValida(cuerpo, sinClave)).toBe(false);
    expect(firmaWebhookValida(cuerpo, conClave)).toBe(true);
  });
});
