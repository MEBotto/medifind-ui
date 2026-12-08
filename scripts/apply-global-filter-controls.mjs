import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Match only the existing, reviewed filter wrappers; do not rewrite arbitrary JSX.
const specs = [
  ['src/pages/admin/AdminUsersPage.tsx', [['flex flex-wrap items-end gap-3', 'row']]],
  ['src/pages/admin/AdminPharmaciesPage.tsx', [['flex flex-wrap items-end gap-2', 'row'], ['flex flex-wrap gap-2', 'row', 'aria-label="Buscar personal"']]],
  ['src/pages/admin/AdminCatalogProductsPage.tsx', [['grid items-end gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]', 'row', null, 'grid items-start gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]']]],
  ['src/pages/admin/AdminCatalogReferencesPage.tsx', [['flex flex-wrap items-end gap-3', 'row']]],
  ['src/features/inventory/components/InventoryContent.tsx', [['flex flex-wrap items-center gap-2', 'row', 'aria-label="Buscar productos"'], ['flex flex-wrap items-center gap-3 border-t border-border/60 pt-3', 'row']]],
  ['src/features/catalog/components/CatalogRequestsContent.tsx', [['flex flex-wrap items-center gap-2', 'row', 'aria-label="Buscar solicitudes"'], ['flex flex-wrap items-center gap-3 border-t border-border/60 pt-3', 'row']]],
  ['src/features/inventory/components/StockMovementsContent.tsx', [['relative', 'bar', 'aria-label="Buscar movimientos"'], ['flex flex-wrap items-end gap-3', 'row']]],
  ['src/pages/dashboard/ReportsPage.tsx', [['grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end', 'row']]],
  ['src/features/catalog/components/CatalogSearchBar.tsx', [['flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900', 'bar']]],
  ['src/features/orders/components/OrdersSearchBar.tsx', [['flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900', 'bar']]],
  ['src/features/catalog/components/CatalogResultsToolbar.tsx', [['flex items-center gap-2 text-sm', 'bar']]],
  ['src/features/catalog/components/CatalogFiltersPanel.tsx', [['space-y-3', 'bar', 'onSubmit={(event) => {'], ['grid grid-cols-2 gap-2', 'row']]],
  ['src/features/pharmacyOrders/components/PharmacyOrderDateFilters.tsx', [['space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900', 'bar']]],
  ['src/pages/dashboard/PharmaciesPage.tsx', [['space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900', 'bar'], ['flex flex-wrap items-center gap-2', 'row', 'filterOptions.map']]],
  ['src/features/catalog/components/CatalogFilterGroup.tsx', [['relative', 'bar', 'aria-label={`Buscar en ${title}`}']]],
  ['src/features/catalog/components/CatalogPageSizeSelector.tsx', [['flex shrink-0 items-center gap-2 text-sm', 'bar']]],
  ['src/features/orders/components/OrdersMobileFilters.tsx', [['shrink-0 space-y-2 border-t border-border bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]', 'bar']]],
  ['src/features/orders/components/OrdersSelect.tsx', [['flex min-w-0 items-center gap-2 text-sm', 'bar']]],
  ['src/features/orders/components/OrdersResultsToolbar.tsx', [['flex flex-wrap items-center gap-2', 'bar', '<OrdersSelect']]],
];
const normalize = value => value.trim().replace(/\s+/g, ' ');
function mark(source, [name, mode, near, alternative]) {
  const marker = mode === 'row' ? 'mf-filter-bar mf-filter-row' : 'mf-filter-bar';
  const matches = [...source.matchAll(/(?:className\s*=\s*"([^"\n]*(?:\n[^"\n]*)*)"|"([^"\n]+)")/g)]
    .map(m => ({ m, value: normalize(m[1] ?? m[2]) }))
    .filter(({value}) => [name, alternative].filter(Boolean).some(n => value === n || value === `${marker} ${n}`));
  let found = matches;
  if (near) {
    const at = source.indexOf(near);
    if (at < 0) return null;
    found = matches.filter(({m}) => m.index < at && at - m.index < 1800).sort((a,b) => b.m.index-a.m.index).slice(0,1);
  }
  if (found.length !== 1) return null;
  const {m,value} = found[0];
  if (value.startsWith(marker + ' ')) return source;
  const quoted = m[1] ?? m[2];
  const next = m[0].replace(quoted, `${marker} ${quoted}`);
  return source.slice(0,m.index)+next+source.slice(m.index+m[0].length);
}
function addComponentImport(source, names) {
  const pattern = /import \{ ([^}]+) \} from "@\/components\/common\/filters\/FilterControls";/;
  const match = source.match(pattern);
  const imports = [...new Set([...(match ? match[1].split(',').map(s => s.trim()) : []), ...names])];
  const line = `import { ${imports.join(', ')} } from "@/components/common/filters/FilterControls";`;
  return match ? source.replace(pattern, line) : line + '\n' + source;
}
function styleReset(source) {
  let changed = false;
  source = source.replace(/<Button\b(?:(?!<Button\b|<\/Button>)[\s\S])*?<\/Button>/g, block => {
    if (!/(?:>\s*|\/>\s*)(?:Restablecer filtros|Limpiar filtros|Limpiar todos los filtros)\s*<\/Button>$/.test(block)) return block;
    changed = true;
    return block.replace(/^<Button\b/, '<ResetFiltersButton').replace(/<\/Button>$/, '</ResetFiltersButton>');
  });
  source = source.replace(/<button\b(?:(?!<button\b|<\/button>)[\s\S])*?<\/button>/g, block => {
    if (!/>\s*Limpiar filtros\s*<\/button>$/.test(block)) return block;
    changed = true;
    return block.replace(/^<button\b/, '<ResetFiltersButton').replace(/<\/button>$/, '</ResetFiltersButton>');
  });
  if (changed) source = addComponentImport(source, ['ResetFiltersButton']);
  return source;
}
function integrateAdminComponents(source) {
  let usesBar = false, usesField = false;
  source = source.replace(/(<section className=\{panel\}>\s*)<(div|form)\b([^>]*mf-filter-bar mf-filter-row[^>]*?)>([\s\S]*?)<\/\2>(\s*<\/section>)/, (whole, prefix, tag, attrs, children, suffix) => {
    // Form wrapper can contain an onSubmit arrow; leave it in place if regex cannot safely match.
    const fields = children.replace(/<label\b([^>]*?)>([\s\S]*?)<\/label>/g, (block, labelAttrs, body) => {
      if (!/<(?:Input|select)\b/.test(body)) return block;
      usesField = true;
      return `<FilterField${labelAttrs}>${body}</FilterField>`;
    });
    if (tag === 'div') { usesBar = true; return `${prefix}<FilterBar${attrs}>${fields}</FilterBar>${suffix}`; }
    return `${prefix}<form${attrs}>${fields}</form>${suffix}`;
  });
  const imports = [usesBar && 'FilterBar', usesField && 'FilterField'].filter(Boolean);
  if (imports.length) source = addComponentImport(source, imports);
  return source;
}
export function transform(source, rules, admin = false) {
  let result = source;
  for (const rule of rules) {
    const next = mark(result, rule);
    if (next === null) throw Error(`No se encontró un ancla única: ${rule[0]}`);
    result = next;
  }
  if (!result.includes('import "@/components/common/filters/filter-controls.css";')) result = 'import "@/components/common/filters/filter-controls.css";\n'+result;
  if (admin && !result.includes('<FilterBar') && !result.includes('<FilterField')) result = integrateAdminComponents(result);
  return styleReset(result);
}
function main() {
  const dry = process.argv.includes('--check');
  let applied = 0, skipped = 0;
  for (const [file,rules] of specs) {
    const path = resolve(file);
    if (!existsSync(path)) { console.warn(`OMITIDO ${file}: no existe`); skipped++; continue; }
    try {
      const original = readFileSync(path,'utf8');
      const next = transform(original,rules,file.includes('/admin/'));
      if (!dry && next !== original) writeFileSync(path,next);
      console.log(`${next === original ? 'YA APLICADO' : dry ? 'LISTO' : 'APLICADO'} ${file}`);
      applied++;
    } catch (error) { console.warn(`OMITIDO ${file}: ${error.message}`); skipped++; }
  }
  console.log(`${applied} archivos comprobados; ${skipped} omitidos. ${dry ? 'No se escribió ningún archivo.' : 'Revisá git diff.'}`);
  if (skipped) process.exitCode=1;
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) main();
