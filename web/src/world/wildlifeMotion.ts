// Anchor movement at the feet, a perch, a branch, or the center of buoyancy.
export function wildlifePose(id: string) {
  switch (id) {
    case "blue-whale":
    case "manta-ray":
    case "sea-turtle":
    case "axolotl":
    case "platypus":
      return "swim";
    case "giant-pacific-octopus":
      return "float";
    case "sloth":
      return "hang";
    case "flying-squirrel":
      return "glide";
    case "great-horned-owl":
    case "toucan":
      return "perch";
    case "poison-dart-frog":
    case "roadrunner":
      return "hop";
    default:
      return "stand";
  }
}

export function habitatWeather(habitat: string) {
  switch (habitat) {
    case "Ocean":
      return "bubbles";
    case "Arctic":
    case "Mountains":
      return "snow";
    case "Savanna":
    case "Desert":
      return "dust";
    default:
      return "fireflies";
  }
}
