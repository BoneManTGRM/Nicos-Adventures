import { habitatWeather } from "./wildlifeMotion";

export function HabitatAir({ habitat }: { habitat: string }) {
  return (
    <span aria-hidden="true" className="af-air" data-weather={habitatWeather(habitat)}>
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
