import { planet, type PlanetState } from "../../primitives/Planet/Planet.ts";
import { rocketSvg } from "../../primitives/Rocket/Rocket.ts";
import "./Route.css";

export type Stop = { number: number; title: string; state: PlanetState };

/** Маршрут пошти. Дотик по доступній планеті спершу веде туди ракету, а тоді повідомляє `onArrive`. */
export function route(stops: Stop[], onArrive?: (number: number) => void): HTMLElement {
  const root = document.createElement("nav");
  root.className = "route";
  root.setAttribute("aria-label", "Маршрут космічної пошти");
  root.innerHTML = `
    <svg class="route-path" aria-hidden="true"><polyline/></svg>
    <ol>${stops.map((stop) => {
      const inner = planet(stop.number, stop.title, stop.state);
      // Запланована планета — не посилання й не отримує фокусу.
      return `<li>${stop.state === "planned" ? `<div class="route-stop">${inner}</div>` : `<a class="route-stop" href="#planet-${stop.number}" data-number="${stop.number}">${inner}</a>`}</li>`;
    }).join("")}</ol>
    <span class="route-rocket">${rocketSvg()}</span>
    <p class="route-status" role="status"></p>`;
  const items = [...root.querySelectorAll("li")];
  const rocket = root.querySelector<HTMLElement>(".route-rocket")!;
  const status = root.querySelector(".route-status")!;
  // Ракета стартує окремо від планет, тож перший політ видно навіть із єдиною відкритою планетою.
  let at: number | "start" = "start";
  let flying = false;

  const globe = (index: number) => items[index]!.querySelector<SVGElement>(".planet svg")!;
  /** Центр планети відносно маршруту. */
  function center(index: number): [number, number] {
    const box = globe(index).getBoundingClientRect();
    const own = root.getBoundingClientRect();
    return [box.left - own.left + box.width / 2, box.top - own.top + box.height / 2];
  }

  function point(where: number | "start"): [number, number] {
    if (where === "start") return [root.getBoundingClientRect().width - 40, 28];
    const [x, y] = center(where);
    return [x + globe(where).getBoundingClientRect().width / 2, y];
  }

  function place() {
    if (!root.isConnected) return;
    root.querySelector("polyline")!.setAttribute("points", stops.map((_, i) => center(i).join(",")).join(" "));
    const [x, y] = point(at);
    rocket.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(24deg)`;
  }

  function arrive(number: number) {
    flying = false;
    status.textContent = "";
    onArrive?.(number);
    // Історія може лишити маршрут на сторінці: ракета знову чекає на старті.
    if (!root.isConnected) return;
    rocket.style.transition = "none";
    at = "start";
    place();
    void rocket.offsetWidth;
    rocket.style.transition = "";
  }

  root.querySelectorAll<HTMLAnchorElement>("a.route-stop").forEach((link) => link.addEventListener("click", (event) => {
    event.preventDefault();
    if (flying) return;
    const number = Number(link.dataset.number);
    flying = true;
    at = stops.findIndex((stop) => stop.number === number);
    status.textContent = `Летимо на планету ${number}!`;
    place();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) arrive(number);
    else setTimeout(() => arrive(number), 900);
  }));
  new ResizeObserver(place).observe(root);
  return root;
}
