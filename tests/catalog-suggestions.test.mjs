import { test } from "node:test";
import assert from "node:assert/strict";
import { patches } from "../scripts/apply-catalog-suggestions.mjs";
import { readFileSync } from "node:fs";

// Exact anchors from develop; deliberately minimal fixtures for the remote pages.
const fixtures = [
  "const busy = state.isLoading;\n  async function submit(event) {}\n  return <>{pending && <>\n<fieldset /></>}</>;",
  "  onSaved,\n}: {\n  onSaved: () => Promise<void>;\n})\n  const disabled = busy || uncertain;\n  async function submit(event) {}\nreturn <>{product && (\n<ProductImageDraftGallery />)}</>;",
  "  requestType,\n  onRequest,\n  onClose,\n  onRequest: (type: CatalogRequestType) => void;\n  onClose: () => void;\n            initialType={requestType}",
  '  function openRequest(type: CatalogRequestType) {\n onClick={() => setTab(item.value)}\n          onRequestProduct={() => openRequest("PRODUCT")}\n          onClose={() => setRequestType(null)}',
  '  | { kind: "add" }\n  onRequestProduct,\n}: {\n  onRequestProduct?: () => void;\n})\nuseState<Editor | null>(null)\n    if (!busy.current) setEditor(null);\n              listing={editor.kind === "edit" ? editor.listing : undefined}',
  "  listing?: InventoryListing;\n  listing,\n  onClose,\nlisting?.product ?? null,",
];
for (const [index, [path, transform]] of patches.entries()) {
  test(`applies and is idempotent: ${path}`, () => {
    const changed = transform(fixtures[index]);
    assert.notEqual(changed, fixtures[index]);
    assert.equal(transform(changed), changed);
  });
}
test("refuses an unknown admin layout instead of silently skipping", () => {
  assert.throws(() => patches[0][1]("export default function Unknown() {}"));
});
test("admin suggestions require explicit confirmation and never review automatically", () => {
  const changed = patches[0][1](fixtures[0]);
  const handler = changed.slice(
    changed.indexOf("async function chooseSuggestedRecord"),
    changed.indexOf("async function submit"),
  );
  assert.match(handler, /setConfirmed\(false\)/);
  assert.match(handler, /setDecision\("LINK"\)/);
  assert.doesNotMatch(handler, /await review\(/);
  assert.match(handler, /candidate\.conflicts\.length/);
});
test("pharmacist selection opens inventory without submitting a request", () => {
  const changed = patches[1][1](fixtures[1]);
  const handler = changed.slice(
    changed.indexOf("async function chooseExistingProduct"),
    changed.indexOf("async function submit"),
  );
  assert.match(handler, /onUseExisting\(existing\)/);
  assert.match(handler, /currentSession\(\)/);
  assert.doesNotMatch(handler, /submitRequest\(/);
});
test("request query is session-bound and current-data-only", () => {
  const api = readFileSync(
    new URL(
      "../src/features/catalog/catalogSuggestionsApi.ts",
      import.meta.url,
    ),
    "utf8",
  );
  const ui = readFileSync(
    new URL(
      "../src/features/catalog/components/CatalogSuggestions.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(api, /sessionOwner: owner/);
  assert.match(ui, /useDebounce\(serialized, 350\)/);
  assert.match(ui, /query\.currentData/);
  assert.match(ui, /disabled=\{disabled \|\| conflicting\}/);
});

test("admin accepts parenthesized Prettier JSX without breaking closing parentheses", () => {
  const formatted = fixtures[0].replace(
    "{pending && <>\n<fieldset /></>}",
    "{pending && (\n  <>\n    <fieldset />\n  </>\n)}",
  );
  const changed = patches[0][1](formatted);
  assert.match(changed, /\{pending && \(\s*<>\s*\{request\.type/);
  assert.match(changed, /<fieldset \/>\s*<\/>\s*\)\}/);
  assert.equal(patches[0][1](changed), changed);
});
test("admin accepts line breaks around existing declarations", () => {
  const formatted = fixtures[0].replace(
    "const busy = state.isLoading;",
    "const busy =\n    state.isLoading;",
  );
  assert.match(
    patches[0][1](formatted),
    /const busy = state\.isLoading \|\| loadingSuggestion\.isFetching;/,
  );
});
