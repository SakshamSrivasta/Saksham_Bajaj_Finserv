const express = require('express');

const router = express.Router();

const USER_ID = 'SakshamSrivastava_15072005';
const EMAIL_ID = 'ss7321@srmist.edu.in';
const ROLL_NUMBER = 'RA2311003011475';

function isValidEntry(str) {
  const trimmed = String(str).trim();
  if (!/^[A-Z]->[A-Z]$/.test(trimmed)) {
    return false;
  }

  const [parent, child] = trimmed.split('->');
  return parent !== child;
}

function deduplicateEdges(validEdges) {
  const seen = new Set();
  const duplicateTracker = new Set();
  const usableEdges = [];
  const duplicateEdges = [];

  for (const edge of validEdges) {
    if (!seen.has(edge)) {
      seen.add(edge);
      usableEdges.push(edge);
      continue;
    }

    if (!duplicateTracker.has(edge)) {
      duplicateTracker.add(edge);
      duplicateEdges.push(edge);
    }
  }

  return { usableEdges, duplicateEdges };
}

function buildAdjacency(edges) {
  const adjacencyMap = new Map();
  const childParentMap = new Map();
  const allNodes = new Set();
  const childSet = new Set();

  for (const edge of edges) {
    const [parent, child] = edge.split('->');

    allNodes.add(parent);
    allNodes.add(child);

    if (!childParentMap.has(child)) {
      childParentMap.set(child, parent);
      childSet.add(child);

      if (!adjacencyMap.has(parent)) {
        adjacencyMap.set(parent, []);
      }
      adjacencyMap.get(parent).push(child);
    }
  }

  return { adjacencyMap, childSet, allNodes };
}

function findComponents(allNodes, adjacencyMap, childSet) {
  const nodes = Array.from(allNodes);
  const ufParent = new Map();

  function makeSet(node) {
    if (!ufParent.has(node)) {
      ufParent.set(node, node);
    }
  }

  function find(node) {
    if (ufParent.get(node) !== node) {
      ufParent.set(node, find(ufParent.get(node)));
    }
    return ufParent.get(node);
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) {
      ufParent.set(rootB, rootA);
    }
  }

  for (const node of nodes) {
    makeSet(node);
  }

  for (const [parent, children] of adjacencyMap.entries()) {
    for (const child of children) {
      union(parent, child);
    }
  }

  const grouped = new Map();
  for (const node of nodes) {
    const root = find(node);
    if (!grouped.has(root)) {
      grouped.set(root, []);
    }
    grouped.get(root).push(node);
  }

  return Array.from(grouped.values());
}

function hasCycle(component, adjacencyMap) {
  const componentSet = new Set(component);
  const visited = new Set();
  const recursionStack = new Set();

  function dfs(node) {
    visited.add(node);
    recursionStack.add(node);

    const children = adjacencyMap.get(node) || [];
    for (const next of children) {
      if (!componentSet.has(next)) {
        continue;
      }

      if (!visited.has(next) && dfs(next)) {
        return true;
      }

      if (recursionStack.has(next)) {
        return true;
      }
    }

    recursionStack.delete(node);
    return false;
  }

  for (const node of component) {
    if (!visited.has(node) && dfs(node)) {
      return true;
    }
  }

  return false;
}

function buildTreeObject(node, adjacencyMap) {
  const children = adjacencyMap.get(node) || [];
  const childTree = {};

  for (const child of children) {
    childTree[child] = buildTreeObject(child, adjacencyMap);
  }

  return childTree;
}

function calcDepth(node, adjacencyMap) {
  const children = adjacencyMap.get(node) || [];
  if (children.length === 0) {
    return 1;
  }

  return 1 + Math.max(...children.map((child) => calcDepth(child, adjacencyMap)));
}

function buildSummary(hierarchies) {
  const nonCyclic = hierarchies.filter((item) => !item.has_cycle);
  const cyclic = hierarchies.filter((item) => item.has_cycle);

  let largestTreeRoot = '';
  let maxDepth = -1;

  for (const treeInfo of nonCyclic) {
    const depth = treeInfo.depth || 0;
    if (depth > maxDepth) {
      maxDepth = depth;
      largestTreeRoot = treeInfo.root;
      continue;
    }

    if (depth === maxDepth && treeInfo.root < largestTreeRoot) {
      largestTreeRoot = treeInfo.root;
    }
  }

  return {
    total_trees: nonCyclic.length,
    total_cycles: cyclic.length,
    largest_tree_root: largestTreeRoot,
  };
}

router.post('/', (req, res) => {
  const { data } = req.body || {};

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: 'Invalid input: data must be an array' });
  }

  const validEntries = [];
  const invalidEntries = [];

  for (const item of data) {
    const trimmed = String(item).trim();
    if (isValidEntry(trimmed)) {
      validEntries.push(trimmed);
    } else {
      invalidEntries.push(trimmed);
    }
  }

  const { usableEdges, duplicateEdges } = deduplicateEdges(validEntries);
  const { adjacencyMap, childSet, allNodes } = buildAdjacency(usableEdges);
  const components = findComponents(allNodes, adjacencyMap, childSet);

  const hierarchies = [];

  for (const component of components) {
    const sortedComponent = [...component].sort();
    const cycleExists = hasCycle(component, adjacencyMap);

    if (cycleExists) {
      const root = sortedComponent[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    const rootCandidates = component.filter((node) => !childSet.has(node));
    const root = (rootCandidates.length > 0 ? rootCandidates.sort()[0] : sortedComponent[0]);
    const tree = { [root]: buildTreeObject(root, adjacencyMap) };
    const depth = calcDepth(root, adjacencyMap);

    hierarchies.push({ root, tree, depth });
  }

  const summary = buildSummary(hierarchies);

  return res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary,
  });
});

module.exports = router;