import test from "node:test";
import assert from "node:assert/strict";
import { transform } from "../scripts/apply-global-filter-controls.mjs";

const sample = `import { Button } from "@/components/ui/button";
const View = () => <section className={panel}><div className="flex flex-wrap items-end gap-3"><label className="space-y-1">Buscar<Input onChange={onSearch}/></label><Button type="button" onClick={reset}><RotateCcw/> Restablecer filtros</Button></div></section>;`;
const rule = [["flex flex-wrap items-end gap-3", "row"]];

test("uses shared row and field components and preserves callbacks", () => {
  const next = transform(sample, rule, true);
  assert.match(next, /<FilterBar /);
  assert.match(next, /<FilterField /);
  assert.match(next, /<ResetFiltersButton /);
  assert.match(next, /onChange=\{onSearch\}/);
  assert.match(next, /onClick=\{reset\}/);
  assert.equal(transform(next, rule, true), next);
});
test("supports multiline formatting and conditional class strings", () => {
  const source = `<div className={cn("flex flex-wrap items-center gap-3 border-t border-border/60 pt-3", !filtersOpen && "hidden lg:flex")}><OrdersSelect/></div>`;
  const next = transform(source, [
    ["flex flex-wrap items-center gap-3 border-t border-border/60 pt-3", "row"],
  ]);
  assert.match(next, /mf-filter-bar mf-filter-row flex/);
  assert.match(next, /!filtersOpen && "hidden lg:flex"/);
  assert.equal(
    transform(next, [
      [
        "flex flex-wrap items-center gap-3 border-t border-border/60 pt-3",
        "row",
      ],
    ]),
    next,
  );
  const multiline = `<div className="\n flex items-center\n gap-3\n"><Input/></div>`;
  assert.match(
    transform(multiline, [["flex items-center gap-3", "bar"]]),
    /mf-filter-bar/,
  );
});
test("selects closest matching wrapper to a known anchor", () => {
  const source = `<div className="relative"><Input aria-label="Other"/></div><div className="relative"><Input aria-label="Buscar movimientos"/></div>`;
  const next = transform(source, [
    ["relative", "bar", 'aria-label="Buscar movimientos"'],
  ]);
  assert.match(next, /<div className="relative"><Input aria-label="Other"/);
  assert.match(
    next,
    /<div className="mf-filter-bar relative"><Input aria-label="Buscar movimientos"/,
  );
});
test("fails safely when a wrapper is missing or ambiguous", () => {
  assert.throws(() => transform("<div/>", rule));
  assert.throws(() => transform(sample + sample, rule));
});
test("does not change normal buttons or filter chips", () => {
  const source = `<div className="flex flex-wrap items-end gap-3"><Button onClick={edit}>Editar</Button><button aria-label="Eliminar filtro">x</button><Button onClick={reset}>Limpiar filtros</Button></div>`;
  const next = transform(source, rule);
  assert.match(next, /<Button onClick=\{edit\}>Editar<\/Button>/);
  assert.match(next, /<button aria-label="Eliminar filtro">x<\/button>/);
  assert.match(
    next,
    /<ResetFiltersButton onClick=\{reset\}>Limpiar filtros<\/ResetFiltersButton>/,
  );
});
