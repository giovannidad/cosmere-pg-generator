// Disposizione di un albero dei talenti: coordinate dei nodi e linee di collegamento (senza DOM).
export const NODE = { w: 80, h: 54, gapX: 6, gapY: 26 };

/**
 * tree: [[id, predecessori]]; root: talento da cui partono i rami (facoltativo).
 * La colonna segue il primo predecessore, la riga il cammino più lungo: così i nodi non si sovrappongono.
 */
export function layout(tree, root) {
  const parents = new Map(tree.map(([id, p]) => [id, p.length ? p : root ? [root] : []]));
  if (root && !parents.has(root)) parents.set(root, []);
  const depth = new Map();
  const depthOf = id => {
    if (!depth.has(id)) depth.set(id, Math.max(-1, ...parents.get(id).filter(p => parents.has(p)).map(depthOf)) + 1);
    return depth.get(id);
  };
  const children = new Map([...parents.keys()].map(id => [id, []]));
  const tops = [];
  for (const [id, p] of parents) (children.get(p[0])?.push(id) ?? tops.push(id));
  // La radice va per prima, poi eventuali nodi senza predecessori.
  tops.sort((a, b) => (b === root) - (a === root));

  const column = new Map();
  let next = 0;
  const place = id => {
    const kids = children.get(id);
    kids.forEach(place);
    column.set(id, kids.length ? (column.get(kids[0]) + column.get(kids.at(-1))) / 2 : next++);
  };
  tops.forEach(place);

  const nodes = [...parents.keys()].map(id => ({
    id,
    x: column.get(id) * (NODE.w + NODE.gapX),
    y: depthOf(id) * (NODE.h + NODE.gapY),
  }));
  const at = Object.fromEntries(nodes.map(n => [n.id, n]));
  const edges = nodes.flatMap(n => parents.get(n.id).filter(p => at[p]).map(p => {
    const from = at[p];
    const x1 = from.x + NODE.w / 2, y1 = from.y + NODE.h, x2 = n.x + NODE.w / 2, y2 = n.y;
    const mid = y2 - NODE.gapY / 2;
    return { from: p, to: n.id, d: `M${x1} ${y1}V${mid}H${x2}V${y2}` };
  }));
  return {
    nodes,
    edges,
    width: next * (NODE.w + NODE.gapX) - NODE.gapX,
    height: Math.max(...nodes.map(n => n.y)) + NODE.h,
  };
}
