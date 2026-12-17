// Hacks which are temporarily necessary to fix OpenAPI generator bugs.

import { readFileSync, writeFileSync } from "node:fs";

function replaceGeneratedModelText(model, original, replacement) {
  const path = new URL(`../src/generated/models/${model}.ts`, import.meta.url);
  const source = readFileSync(path, "utf8");
  if (source.includes(replacement)) return;
  if (!source.includes(original)) {
    throw new Error(`Review the OpenAPI Generator workaround for ${model}`);
  }
  writeFileSync(path, source.replace(original, replacement));
}

for (const [model, condition] of [
  ["ReverseQuery", '"pointLat" in value || "point.lat" in value'],
  ["SearchQuery", '"text" in value'],
]) {
  const signature = `export function instanceOf${model}(value: object): value is ${model} {`;
  replaceGeneratedModelText(
    model,
    `${signature}\n  return true;`,
    `${signature}\n  return ${condition};`,
  );
}

replaceGeneratedModelText(
  "RouteSummary",
  "levelChanges?: Array<Array<any>>;",
  "levelChanges?: Array<[shapeIndex: number, floorLevel: number]>;",
);
