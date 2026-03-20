// Headless plugin: runs immediately

const selection = figma.currentPage.selection;

// Guard: nothing selected
if (selection.length === 0) {
  figma.closePlugin("Please select at least one frame");
}

// Only consider selected Frames
const frames = selection.filter(
  (node): node is FrameNode => node.type === "FRAME"
);

if (frames.length === 0) {
  figma.closePlugin("Please select at least one frame");
}

let renamedCount = 0;

// Depth‑first traversal to collect TextNodes in visual order
function findTextNodes(node: SceneNode, result: TextNode[]) {
  if (node.type === "TEXT") {
    result.push(node);
  }

  if ("children" in node) {
    for (const child of node.children) {
      findTextNodes(child, result);
    }
  }
}

for (const frame of frames) {
  const textNodes: TextNode[] = [];
  findTextNodes(frame, textNodes);

  // Filter out text layers with mixed font sizes
  const validTextNodes = textNodes.filter(
    node => node.fontSize !== figma.mixed
  );

  if (validTextNodes.length === 0) continue;

  let winningText: TextNode | null = null;
  let maxFontSize = -Infinity;

  // Iterate in layer order; later wins ties (topmost)
  for (const text of validTextNodes) {
    const size = text.fontSize as number;
    if (size > maxFontSize || size === maxFontSize) {
      maxFontSize = size;
      winningText = text;
    }
  }

  if (!winningText) continue;

  const name = winningText.characters.trim();
  if (!name) continue;

  frame.name = name;
  renamedCount++;
}

if (renamedCount > 0) {
  figma.notify(`Renamed ${renamedCount} frame${renamedCount > 1 ? "s" : ""}`);
}

figma.closePlugin();
``// Your plugin code goes here
