import { type ComponentProps, useState } from "react";
import { NicoMovieLibrary } from "../showtime/NicoMovieLibrary";

function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function ClubhouseMovies(props: ComponentProps<typeof NicoMovieLibrary>) {
  const [query, setQuery] = useState("");
  const es = props.language === "es-MX";
  const { projects } = props;
  const needle = normalize(query);
  const projectLabel = es
    ? projects.length === 1 ? "proyecto" : "proyectos"
    : projects.length === 1 ? "project" : "projects";
  const matches = needle
    ? projects.filter((movie) =>
        [movie.title, ...movie.characters.map((character) => character.name)].some(
          (value) => normalize(value).includes(needle),
        ),
      )
    : projects;
  const label = es ? "Busca por título o personaje" : "Search by title or character";

  return (
    <>
      {projects.length > 0 && (
        <div className="clubhouse-search">
          <input
            type="search"
            autoComplete="off"
            aria-label={label}
            placeholder={label}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span role="status">
            {matches.length} / {projects.length} {projectLabel}
          </span>
        </div>
      )}
      {projects.length > 0 && matches.length === 0 ? (
        <div className="nico-movie-empty">
          <p>{es ? "No encontré esa película." : "No movies match this search."}</p>
          <button className="nico-primary-action" type="button" onClick={() => setQuery("")}>
            {es ? "Ver todas las películas" : "Show all movies"}
          </button>
        </div>
      ) : (
        <NicoMovieLibrary {...props} projects={matches} />
      )}
    </>
  );
}
