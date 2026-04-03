import { loadCatalog, catalogToPrompt } from "../src/compose/catalog.js";

async function main() {
  const catalog = await loadCatalog();
  console.log(`Loaded ${catalog.features.length} features:`);
  for (const { manifest: f, variants, skins } of catalog.features) {
    const deps = f.requires.length > 0 ? ` → requires: [${f.requires.join(", ")}]` : "";
    const multi = f.multi ? " (multi-instance)" : "";
    const variantCount = variants ? ` | ${variants.length} variant(s)` : "";
    const skinCount = skins ? ` | ${skins.length} skin(s)` : "";
    console.log(`  ${f.id} (${f.category})${deps}${multi}${variantCount}${skinCount}`);
  }

  console.log("");
  console.log("--- Catalog prompt preview (first 50 lines) ---");
  const prompt = catalogToPrompt(catalog);
  const lines = prompt.split("\n");
  console.log(lines.slice(0, 50).join("\n"));
  console.log("...");
  console.log(
    `\nTotal: ${catalog.features.length} features, ${prompt.length} chars (~${Math.round(prompt.length / 4)} tokens)`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
