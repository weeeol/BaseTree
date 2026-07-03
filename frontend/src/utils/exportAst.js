export function downloadAstMarkdown(treeData, dependencyEdges) {
    const dependencyMap = {};
    dependencyEdges.forEach(edge => {
        if (!dependencyMap[edge.source]) dependencyMap[edge.source] = [];
        if (!dependencyMap[edge.target]) dependencyMap[edge.target] = [];
        dependencyMap[edge.target].push(edge.source.split('#')[1]?.replace(/_\d+$/, '') || edge.source);
    });

    const generateTextMap = (node, depth = 0) => {
        if (!node) return '';
        let indent = '  '.repeat(depth);
        let text = '';
        
        const type = node.attributes?.type;
        if (type === 'function_group' || type === 'import_group' || type === 'class_group') {
            return node.children ? node.children.map(c => generateTextMap(c, depth)).join('') : '';
        }

        let suffix = '';
        if (type === 'tree') suffix = '/';
        
        let deps = '';
        if (dependencyMap[node.attributes?.path]) {
            // Deduplicate dependencies and clean up names
            const uniqueDeps = [...new Set(dependencyMap[node.attributes.path].map(d => {
                // Handle function names with byte offsets like name_123
                return d.replace(/_\d+$/, '').replace(/^import_/, '');
            }))];
            deps = ` (uses: ${uniqueDeps.join(', ')})`;
        }
        
        text += `${indent}- ${node.name}${suffix}${deps}\n`;
        
        if (node.children) {
            text += node.children.map(c => generateTextMap(c, depth + 1)).join('');
        }
        return text;
    };

    const textContent = generateTextMap(treeData);
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${treeData.name}-ast-map.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
