import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const check = process.argv.includes("--check");
export function patchApp(source) {
  let out = source;
  if (!out.includes("const AdminCatalogRequests = lazy(")) {
    const anchor = "const AdminCatalogProducts = lazy(";
    if (!out.includes(anchor))
      throw new Error("No se encontró la declaración del catálogo en App.tsx");
    out = out.replace(
      anchor,
      'const AdminCatalogRequests = lazy(() => import("@/pages/admin/AdminCatalogRequestsPage"));\n' +
        anchor,
    );
  }
  if (!out.includes('path="catalog/requests"')) {
    const anchor =
      '<Route path="*" element={<Navigate to="/admin" replace />} />';
    if (!out.includes(anchor))
      throw new Error("No se encontró la ruta comodín administrativa");
    out = out.replace(
      anchor,
      '<Route path="catalog/requests" element={<AdminCatalogRequests />} />\n                ' +
        anchor,
    );
  }
  return out;
}
export function patchLayout(source) {
  let out = source;
  if (!out.includes('to: "/admin/catalog/requests"')) {
    const anchor =
      '{ to: "/admin/account", title: "Mi cuenta", icon: UserRound },';
    if (!out.includes(anchor))
      throw new Error("No se encontró la entrada Mi cuenta en AdminLayout.tsx");
    if (!/\bClipboardList\b/.test(out)) {
      const icon = "  Building2,";
      if (!out.includes(icon))
        throw new Error("No se encontraron los iconos del menú");
      out = out.replace(icon, icon + "\n  ClipboardList,");
    }
    out = out.replace(
      anchor,
      '{ to: "/admin/catalog/requests", title: "Solicitudes", icon: ClipboardList },\n  ' +
        anchor,
    );
  }
  return out;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const files = [
    ["src/App.tsx", patchApp],
    ["src/layouts/AdminLayout.tsx", patchLayout],
  ];
  const changes = files.map(([path, patch]) => {
    const full = resolve(root, path);
    const before = readFileSync(full, "utf8");
    const after = patch(before);
    return { path, full, before, after };
  });
  for (const change of changes) {
    if (!check && change.before !== change.after)
      writeFileSync(change.full, change.after);
    console.log(
      `${change.before === change.after ? "YA APLICADO" : check ? "LISTO" : "MODIFICADO"} ${change.path}`,
    );
  }
}
