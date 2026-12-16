import { planningCsv } from "./planningExport";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { catalogue, connection, filterLessons, stageList, stageText } from "./curriculumData";
import { Curriculum } from "./Curriculum";
import { lessonTitle } from "./course";

const all = catalogue();
type Row = (typeof all)[number];
const id = (row: Row) => row.lab + "/" + row.lesson;
const find = (q = "", subject = "", level = "", stage = "") => filterLessons(all, q, subject, level, stage);
const select = (stage: string) => find("", "", "", stage);
const view = (es: boolean, lab: Row["lab"], lesson = 1) =>
  renderToStaticMarkup(<Curriculum plan={{lab, lesson, es, count: 5, seed: 1, level: 1}}/>);

function bilingual(pair: readonly string[]) {
  expect(pair).toHaveLength(2);
  for (const text of pair) expect(text.trim()).toMatch(/^[^~|]+$/);
  expect(pair[0]).not.toBe(pair[1]);
}

describe("Teacher curriculum", () => {
  it("indexes every lesson with a bilingual task linked to a SEP grade and programme page", () => {
    expect(all).toHaveLength(224);
    expect(new Set(all.map(id)).size).toBe(all.length);
    for (const row of all) {
      for (const l of [0, 1]) {
        expect(row.title[l]).toBe(lessonTitle(row, !!l));
        expect(row.evidence[l]).toMatch(/^[^~|]+$/);
        expect(row.objective[l]).toMatch(/^[^~|]+$/);
        expect(row.cambridge.label[l]).toBeTruthy();
      }
      expect(row.cambridge.url).toMatch(/^https:\/\/www\.cambridgeinternational\.org\/.+\/curriculum\//);
      expect(row.sep, id(row)).toBeDefined();
      const {grade, phase, page, prompt, url} = row.sep!;
      bilingual(prompt);
      expect([1, 2, 3, 4, 5, 6]).toContain(grade);
      expect(phase).toBe(grade < 3 ? 3 : grade < 5 ? 4 : 5);
      expect(page).toBeGreaterThan(0);
      expect(url).toBe(`https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/09/Programa_Sintetico_Fase_${phase}.pdf#page=${page}`);
    }
  });
  it("finds sourced lessons by grade and phase, including the challenge lessons", () => {
    const count = (level: string) => find("", "", level).length;
    expect(count("mapped")).toBe(224);
    expect(count("pending")).toBe(0);
    expect(filterLessons(all, "", "", "mapped", "", true)).toHaveLength(64);
    for (const grade of [1, 2, 3, 4, 5, 6]) expect(count("grade" + grade)).toBeGreaterThan(0);
    expect(count("phase3")).toBe(count("grade1") + count("grade2"));
    expect(count("phase4")).toBe(count("grade3") + count("grade4"));
    expect(count("phase5")).toBe(count("grade5") + count("grade6"));
    expect(count("mapped")).toBe(count("phase3") + count("phase4") + count("phase5"));
    expect(connection({lab: "money"})).toEqual(connection({lab: "money", lesson: 1}));
    expect(connection({lab: "camera", lesson: 2}).cambridge.subject).toBe("mathematics");
    expect(connection({lab: "camera"}).cambridge.subject).toBe("art-and-design");
  });
  it("finds all seven sky lessons in both languages and links cloud formation to the water cycle", () => {
    const sky = Array.from({length: 7}, (_, i) => "clouds/" + (i + 1));
    for (const title of ["clouds atmosphere", "nubes atmosfera"]) {
      expect(find(title, "science", "mapped", "coded").map(id)).toEqual(sky);
    }
    expect(find("5ESc.01", "science", "grade4").map(id)).toContain("clouds/2");
    expect(find("5ESp.01", "science", "grade6").map(id)).toContain("clouds/6");
    expect(connection({lab:"clouds", lesson:7}).cambridge.evidence.code).toBe("4TWSm.01");
  });
  it("keeps the nine enrichment contexts identifiable inside their cross-curricular grades", () => {
    const bridges = find("", "", "extension");
    expect(bridges.map(id)).toEqual(all.filter(row => row.bridge).map(id));
    expect(Object.fromEntries(bridges.map(r => [id(r), [r.sep?.grade, r.sep?.page]]))).toEqual({
      "periodic/1": [2, 46], "periodic/2": [2, 45], "periodic/3": [5, 24], "light/5": [3, 48],
      "blackhole/1": [5, 50], "blackhole/2": [5, 51], "blackhole/3": [4, 24],
      "blackhole/4": [4, 25], "blackhole/5": [4, 51],
    });
    for (const row of bridges) {
      const {area, criterion} = row.bridge!;
      bilingual(area);
      bilingual(criterion);
      expect(find(area[0], "", "grade" + row.sep!.grade).map(id)).toContain(id(row));
      expect(find(criterion[1], "", "extension").map(id)).toContain(id(row));
    }
  });
  it("can search bilingual evidence and filter a single workshop by exact grade", () => {
    expect(find("CIRCULOS", "mathematics", "grade4").map(id)).toContain("fractions/3");
    expect(find("pizza", "mathematics", "grade3").map(id)).toContain("fractions/2");
    expect(find("tercio", "mathematics", "phase3")).toEqual([]);
    expect(find("barcos", "music", "grade2")).toEqual([]);
  });
  it("shows the assessed skill and its source without assigning a grade to the enrichment topic", () => {
    expect(view(true, "fractions", 3)).toContain("SEP · Fase 4 · 4.º de primaria");
    expect(view(true, "fractions", 3)).toContain("Fase_4.pdf#page=49");
    expect(view(false, "fractions")).toContain("Phase 4 · Grade 3");
    expect(view(false, "blackhole")).toContain("Enrichment topic. Assess only the skill above.");
    const spanish = view(true, "blackhole");
    expect(spanish).toContain("Tarea transversal · Matemáticas · Proporcionalidad");
    expect(spanish).toContain("Predice 30 y 60 km");
    expect(spanish).toContain("Fase_5.pdf#page=50");
    expect(view(true, "english")).toContain("Programa sintético SEP");
    expect(view(false, "english")).toContain("english-as-a-second-language/");
  });
});

describe("Cambridge tasks", () => {
  it("links each task to the correct syllabus and an objective or a published example", () => {
    const syllabus = {
      mathematics: "0096", science: "0097", english: "0058", "english-as-a-second-language": "0057",
      humanities: "0065", computing: "0059", music: "0068", "art-and-design": "0067",
    };
    for (const row of all) {
      const primary = row.cambridge.evidence;
      expect(primary.syllabus, id(row)).toBe(syllabus[row.cambridge.subject]);
      for (const e of [primary, row.supplement]) {
        if (!e) continue;
        bilingual(e.task);
        bilingual(e.goal);
        for (const field of e.section) expect(field).toMatch(/^[^~|]+$/);
        expect(e.source).toMatch(/^https:\/\/(?:.+\.pdf#page=[1-9]\d*|cambridge-community\.org\.uk\/guide-to\/cambridge-primary\/(?:art|music|computing|humanities)\/)$/);
        if (e.code && e.stage) expect(e.code).toMatch(new RegExp("^" + e.stage + "[A-Za-z]+\\.\\d{2}$"));
      }
    }
    expect(find("6bs.02", "science", "grade5").map(id)).toContain("body/6");
  });
  it("filters by primary stage, including all members of a published range", () => {
    const bands: Record<string, number[]> = {"34MM.01": [3, 4], "456PCpf.01": [4, 5, 6], "E.01": [1, 2, 3, 4, 5, 6]};
    const coded = select("coded");
    expect(coded).toHaveLength(216);
    expect(coded.map(id)).toEqual(all.filter(r => r.cambridge.evidence.code).map(id));
    expect(select("strand")).toHaveLength(0);
    for (const {cambridge: {evidence: e}} of coded) {
      if (e.stages) expect(e.stages).toEqual(bands[e.code!]);
      else expect([1, 2, 3, 4, 5, 6]).toContain(e.stage);
    }
    const band = select("band");
    expect(band.map(id)).toEqual(all.filter(r => r.cambridge.evidence.stages).map(id));
    expect(new Set(band.flatMap(r => r.cambridge.evidence.code ?? []))).toEqual(new Set(Object.keys(bands)));
    for (const stage of [1, 2, 3, 4, 5, 6]) {
      const expected = all.filter(({cambridge: {evidence: e}}) => e.stage === stage || e.stages?.includes(stage));
      expect(select("stage" + stage).map(id)).toEqual(expected.map(id));
    }
  });
  it("keeps eight Humanities examples separate from the six English and two maths activities", () => {
    const samples = select("sample");
    expect(samples.map(id)).toEqual(all.filter(row => row.supplement).map(id));
    expect(Object.fromEntries(samples.map(r => [id(r), r.supplement?.code]))).toEqual({
      "history/1": "2Rs.01", "history/3": "2Ri.13", "history/4": "2Ws.02", "history/5": "3Ri.14",
      "history/6": "3Ri.13", "history/7": "3Wc.02", "map/3": "3Gp.01", "map/6": "3Gp.01",
    });
    for (const row of samples) {
      const e = row.cambridge.evidence, extra = row.supplement!;
      expect(row.cambridge.subject).toBe("humanities");
      expect(e.code).toBeUndefined();
      expect(e.source).toContain("cambridge-primary-brochure.pdf#page=19");
      const upper = row.lab === "history" && [4, 6, 7].includes(row.lesson);
      expect(stageList(e)).toEqual(upper ? [4, 5, 6] : [1, 2, 3]);
      expect(stageText(e)).toBe(upper ? "4–6" : "1–3");
      expect(extra.syllabus).toBe(row.lab === "history" ? "0058" : "0096");
      expect(find(extra.code, "humanities", "", "sample").map(id)).toContain(id(row));
    }
    expect(find("2Ws.02", "humanities", "", "stage2").map(id)).not.toContain("history/4");
    expect(view(true, "history", 4)).toContain("Ejemplo de etapa 4–6");
    expect(view(true, "history", 4)).toContain("Actividad aparte · Inglés (0058)");
    expect(view(false, "map", 3)).toContain("Separate activity · Mathematics (0096)");
  });
});

describe("Curriculum export", () => {
  it.each([false, true])("exports distinct primary, supplementary and cross-curricular fields (es=%s)", es => {
    const rows = all.filter(row => row.bridge || row.supplement);
    const [header, ...records] = planningCsv(rows, es).slice(1).split("\r\n")
      .map(line => line.slice(1, -1).split('","').map(cell => cell.replaceAll('""', '"')));
    expect(records).toHaveLength(17);
    const l = +es;
    for (const [i, cells] of records.entries()) {
      const {bridge, supplement: a, cambridge: {evidence: e}} = rows[i];
      expect(cells).toHaveLength(header.length);
      const field = (en: string, mx: string) => cells[header.indexOf(es ? mx : en)];
      expect(field("Cross-curricular skill", "Habilidad transversal")).toBe(bridge?.area[l] ?? "");
      expect(field("Success criterion", "Criterio de logro")).toBe(bridge?.criterion[l] ?? "");
      expect(field("Code", "Código")).toBe(e.code ?? "");
      expect(field("Stage", "Etapa")).toBe(stageText(e));
      expect(field("Cambridge task", "Tarea Cambridge")).toBe(e.task[l]);
      expect(field("Additional code", "Código adicional")).toBe(a?.code ?? "");
      expect(field("Additional stage", "Etapa adicional")).toBe(a ? stageText(a) : "");
      expect(field("Additional task", "Tarea adicional")).toBe(a?.task[l] ?? "");
      expect(field("Additional source", "Fuente adicional")).toBe(a?.source ?? "");
    }
  });
  it("exports only the filtered plans in the selected language and quotes spreadsheet fields", () => {
    const rows = filterLessons(all, "6bs.02", "science", "grade5", "coded", true);
    const csv = planningCsv(rows, true);
    expect(csv.split("\r\n")).toHaveLength(rows.length + 1);
    expect(csv).toContain(rows[0].title[1]);
    expect(csv).toContain("6Bs.02");
    expect(csv).toContain("Fase_5.pdf#page=40");
    expect(csv).not.toContain("seed=");
    const unsafe = {...rows[0], title: ['=F("data")', 'Prueba']};
    expect(planningCsv([unsafe], false)).toContain("'=F(\"\"data\"\")");
  });
});
