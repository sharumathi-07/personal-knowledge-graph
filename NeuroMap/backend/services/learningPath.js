function generateLearningPath(concepts) {

  const { main, sub, related } = concepts;

  const path = [];

  main.forEach(m => {
    path.push(`Start with ${m}`);
  });

  sub.forEach(s => {
    path.push(`Then learn ${s}`);
  });

  related.forEach(r => {
    path.push(`Finally explore ${r}`);
  });

  return path;
}

module.exports = generateLearningPath;