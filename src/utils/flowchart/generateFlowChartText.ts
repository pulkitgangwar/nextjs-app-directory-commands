export function generateFlowChartText(directoryTuple: any[]) {
  // Mappa label originale -> id sicuro per Mermaid
  const labelToId = new Map<string, string>();
  const nodes: { id: string; label: string }[] = [];
  const edges: { from: string; to: string }[] = [];

  const sanitizeId = (label: string) => {
    const base = (label || "root").replace(/[^a-zA-Z0-9_]/g, "_") || "root";
    return base;
  };

  const getOrCreateId = (label: string) => {
    if (labelToId.has(label)) return labelToId.get(label)!;

    const base = sanitizeId(label);
    let candidate = base;
    let idx = 1;

    // Evita collisioni con altri ID già usati
    const usedIds = new Set(labelToId.values());
    while (usedIds.has(candidate)) {
      candidate = `${base}_${idx++}`;
    }

    labelToId.set(label, candidate);
    nodes.push({ id: candidate, label });
    return candidate;
  };

  for (const tuple of directoryTuple) {
    // tuple = [fromLabel, toLabel]
    const fromLabel = String(tuple[0] ?? "app");
    const toLabel = String(tuple[1] ?? "");

    const fromId = getOrCreateId(fromLabel);
    const toId = getOrCreateId(toLabel);

    edges.push({ from: fromId, to: toId });
  }

  // Escaping basilare per le etichette (virgolette)
  const nodeLines = nodes
    .map((n) => `${n.id}["${n.label.replace(/"/g, '\\"')}"]`)
    .join("\n      ");

  const edgeLines = edges.map((e) => `${e.from} ==> ${e.to}`).join("\n      ");

  return `flowchart TD 
      ${nodeLines}
      ${edgeLines}
    `;
}