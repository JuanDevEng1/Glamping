/**
 * Spinner de partículas con three.js (WebGPU, con respaldo WebGL2) y TSL.
 * ---
 * Three.js TSL Port by Bandinopla -> https://x.com/Bandinopla
 * Based on the work of Paidax01 -> https://x.com/xin_pai88825/status/2039540901752774668
 * Inspired by Mike Bespalov -> https://x.com/bbssppllvv/status/2038718410318659763
 * ---
 * Adaptado a Lauburu: fondo transparente sobre crema, mezcla normal en lugar de
 * aditiva, curva base en `--niebla` y estela en `--verde` (tokens de globals.css).
 *
 * Este módulo es el único que importa three. Solo se carga con import() dinámico
 * desde components/Cargador.tsx, así three nunca entra en el bundle inicial.
 */

import { attribute, float, PI2, time, vec3, mix, select, hash, uniform } from "three/tsl";
import * as THREE from "three/webgpu";
import type { Node } from "three/webgpu";

type ConfigSpinner = {
  strokeWidth: number;
  particleCount: number;
  spiralR: number;
  spiralr: number;
  spirald: number;
  spiralScale: number;
  spiralBreath: number;
};

// Valores del original. particleCount se ajusta según el dispositivo en montarSpinner.
const CONFIG_BASE: ConfigSpinner = {
  strokeWidth: 0.3,
  particleCount: 100_000,
  spiralR: 0.7,
  spiralr: 0.1,
  spirald: 0.6,
  spiralScale: 0.2,
  spiralBreath: 0.15,
};

// Con mezcla normal la estela necesita más opacidad que con la aditiva del original,
// y la curva base menos, para que sea solo un rastro tenue.
const OPACIDAD_ESTELA = 3;
const OPACIDAD_BASE = 0.5;

/**
 * Hipotrocoide: devuelve la posición (z = 0) de un punto según su progreso (0 a 1)
 * a lo largo de la curva.
 */
function trazarCurva(progreso: Node<"float">, detalle: Node<"float">, config: ConfigSpinner) {
  const t = PI2.mul(progreso);

  const R = float(config.spiralR);
  const r = float(config.spiralr);
  const d = float(config.spirald).add(detalle.mul(0.25));

  const diferencia = R.sub(r);
  const razon = diferencia.div(r);

  const baseX = diferencia.mul(t.cos()).add(d.mul(t.mul(razon).cos()));
  const baseY = diferencia.mul(t.sin()).sub(d.mul(t.mul(razon).sin()));

  const escala = float(config.spiralScale).add(detalle.mul(config.spiralBreath));

  return vec3(baseX.mul(escala), baseY.mul(escala), 0);
}

class Spinner extends THREE.Points<THREE.BufferGeometry, THREE.PointsNodeMaterial> {
  constructor(config: ConfigSpinner, colorBase: THREE.Color, colorEstela: THREE.Color) {
    const material = new THREE.PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
    });
    super(new THREE.BufferGeometry(), material);

    const puntosPorParticula = config.strokeWidth;
    const totalPuntos = Math.floor(puntosPorParticula * config.particleCount);

    const indices = new Float32Array(totalPuntos);
    for (let i = 0; i < totalPuntos; i++) indices[i] = i;

    this.geometry.setAttribute("indexAttr", new THREE.BufferAttribute(indices, 1));
    this.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(totalPuntos * 3), 3));

    const indicePunto = attribute<"float">("indexAttr", "float");
    const indiceParticula = indicePunto.div(puntosPorParticula).floor();
    const progreso = indiceParticula.div(config.particleCount);

    const origen = trazarCurva(progreso, float(0.7).add(time.mul(3).sin().mul(0.02)), config);

    const progresoAnimado = time.div(4).mod(1);
    const largoEstela = float(0.3);
    const gradienteAnimacion = progreso.sub(progresoAnimado).add(1).mod(1);
    const enEstela = gradienteAnimacion.lessThanEqual(largoEstela);
    const gradiente = select(enEstela, gradienteAnimacion.add(0.1), float(config.strokeWidth * 0.7));

    const azar = hash(indiceParticula);
    const largo = float(config.strokeWidth)
      .mul(gradiente)
      .mul(indicePunto.mod(14).div(14))
      .mul(0.3);
    const angulo = PI2.mul(azar);

    material.positionNode = origen
      .add(vec3(angulo.cos(), angulo.sin(), 0).mul(largo))
      .mul(float(1).add(time.sin().mul(0.01)));
    material.colorNode = mix(uniform(colorBase), uniform(colorEstela), enEstela.toFloat());

    const opacidad = gradiente.add(0.2).mul(gradienteAnimacion.div(2));
    material.opacityNode = opacidad
      .mul(select(enEstela, float(OPACIDAD_ESTELA), float(OPACIDAD_BASE)))
      .min(1);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

function colorDeToken(nombre: string) {
  const valor = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
  return new THREE.Color(valor);
}

/**
 * Monta el spinner animado en el canvas dado. Devuelve la función que lo detiene y
 * libera la GPU. Lanza un error si el navegador no tiene WebGPU ni WebGL2.
 */
export async function montarSpinner(canvas: HTMLCanvasElement): Promise<() => void> {
  const equipoModesto =
    window.matchMedia("(max-width: 640px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;

  const renderer = new THREE.WebGPURenderer({ canvas, alpha: true, antialias: true });
  try {
    await renderer.init();
  } catch (error) {
    try {
      await renderer.dispose();
    } catch {
      // Keep the initialization error as the cause of the fallback.
    }
    throw error;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.setClearColor(0x000000, 0);

  // La curva mide unos ±0.45 unidades; el cuadro de ±0.5 la deja con un poco de aire.
  const camara = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
  camara.position.z = 1;

  const spinner = new Spinner(
    { ...CONFIG_BASE, particleCount: equipoModesto ? 30_000 : CONFIG_BASE.particleCount },
    colorDeToken("--niebla"),
    colorDeToken("--verde"),
  );
  const escena = new THREE.Scene();
  escena.add(spinner);

  renderer.setAnimationLoop(() => renderer.render(escena, camara));

  return () => {
    renderer.setAnimationLoop(null);
    spinner.dispose();
    renderer.dispose();
  };
}
