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
  let here = Math.max(0, stops.findIndex((stop) => stop.state === "open"));

  const globe = (index: number) => items[index]!.querySelector<SVGElement>(".planet svg")!;
  /** Центр планети відносно маршруту. */
  function center(index: number): [number, number] {
    const box = globe(index).getBoundingClientRect();
    const own = root.getBoundingClientRect();
    return [box.left - own.left + box.width / 2, box.top - own.top + box.height / 2];
  }

  function place() {
    if (!root.isConnected) return;
    root.querySelector("polyline")!.setAttribute("points", stops.map((_, i) => center(i).join(",")).join(" "));
    const [x, y] = center(here);
    rocket.style.transform = `translate(${x + globe(here).getBoundingClientRect().width / 2}px, ${y}px) translate(-50%, -50%) rotate(24deg)`;
  }

  root.querySelectorAll<HTMLAnchorElement>("a.route-stop").forEach((link) => link.addEventListener("click", (event) => {
    event.preventDefault();
    const number = Number(link.dataset.number);
    here = stops.findIndex((stop) => stop.number === number);
    root.querySelector(".route-status")!.textContent = `Летимо на планету ${number}!`;
    place();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => onArrive?.(number), still ? 0 : 900);
  }));
  new ResizeObserver(place).observe(root);
  return root;
}
