const Node = require('../models/Node');
const Edge = require('../models/Edge');

async function buildGraph(userId, concepts, sourceFile) {
  const { main, sub, related } = concepts;

  const nodeMap = new Map(); // stores label -> _id

  // Helper to create or find a Node
  const createNode = async (label, type) => {
    if (!label) return null;
    let node = await Node.findOne({ user: userId, label });
    if (!node) {
      node = new Node({ user: userId, label, type, sourceFile });
      await node.save();
    }
    nodeMap.set(label, node._id);
    return node._id;
  };

  // Helper to create an Edge
  const createEdge = async (fromId, toId, label) => {
    if (!fromId || !toId) return;
    const existing = await Edge.findOne({ user: userId, from: fromId, to: toId });
    if (!existing) {
      const edge = new Edge({ user: userId, from: fromId, to: toId, label });
      await edge.save();
    }
  };

  // MAIN NODES
  for (const m of main) {
    await createNode(m, 'main');
  }

  // SUB NODES
  for (const s of sub) {
    const subId = await createNode(s, 'sub');
    
    // Connect first main node to sub nodes
    if (main.length > 0 && subId) {
      const mainId = nodeMap.get(main[0]);
      if (mainId) {
        await createEdge(mainId, subId, 'includes');
      }
    }
  }

  // RELATED NODES
  for (const r of related) {
    const relId = await createNode(r, 'related');
    
    // Connect first sub node to related nodes
    if (sub.length > 0 && relId) {
      const subId = nodeMap.get(sub[0]);
      if (subId) {
        await createEdge(subId, relId, 'related to');
      }
    }
  }

  return true;
}

module.exports = buildGraph;