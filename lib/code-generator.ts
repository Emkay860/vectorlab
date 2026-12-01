import { VectorNode } from '@/types/vectorlab';

export function nodeToTailwindReact(node: VectorNode, isRoot = true): string {
  const classes: string[] = [];

  // Display / Layout
  if (node.type === 'FRAME') {
    if (node.layoutMode === 'HORIZONTAL') {
      classes.push('flex flex-row');
      if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') classes.push('justify-between');
      else if (node.primaryAxisAlignItems === 'CENTER') classes.push('justify-center');
      else if (node.primaryAxisAlignItems === 'MAX') classes.push('justify-end');

      if (node.counterAxisAlignItems === 'CENTER') classes.push('items-center');
      else if (node.counterAxisAlignItems === 'MAX') classes.push('items-end');
    } else if (node.layoutMode === 'VERTICAL') {
      classes.push('flex flex-col');
      if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') classes.push('justify-between');
      else if (node.primaryAxisAlignItems === 'CENTER') classes.push('justify-center');
      else if (node.primaryAxisAlignItems === 'MAX') classes.push('justify-end');

      if (node.counterAxisAlignItems === 'CENTER') classes.push('items-center');
      else if (node.counterAxisAlignItems === 'MAX') classes.push('items-end');
    } else {
      classes.push('relative');
    }
  } else if (node.type === 'ELLIPSE') {
    classes.push('rounded-full');
  }

  // Corner radius
  if (node.cornerRadius && node.cornerRadius > 0) {
    if (node.cornerRadius <= 4) classes.push('rounded-sm');
    else if (node.cornerRadius <= 8) classes.push('rounded');
    else if (node.cornerRadius <= 12) classes.push('rounded-md');
    else if (node.cornerRadius <= 16) classes.push('rounded-lg');
    else if (node.cornerRadius <= 24) classes.push('rounded-xl');
    else classes.push('rounded-2xl');
  }

  // Clip content
  if (node.clipContent) classes.push('overflow-hidden');

  // Dimension / Inline Styles for specifics
  const inlineStyles: Record<string, string> = {};

  if (node.width) inlineStyles.width = `${node.width}px`;
  if (node.height) inlineStyles.height = `${node.height}px`;

  if (node.fill && node.fill !== 'transparent') {
    inlineStyles.background = node.fill;
  }

  if (node.stroke && node.strokeWidth) {
    inlineStyles.border = `${node.strokeWidth}px ${node.strokeStyle || 'solid'} ${node.stroke}`;
  }

  if (node.paddingTop || node.paddingRight || node.paddingBottom || node.paddingLeft) {
    inlineStyles.padding = `${node.paddingTop || 0}px ${node.paddingRight || 0}px ${node.paddingBottom || 0}px ${node.paddingLeft || 0}px`;
  }

  if (node.itemSpacing) {
    inlineStyles.gap = `${node.itemSpacing}px`;
  }

  if (node.opacity !== undefined && node.opacity < 1) {
    inlineStyles.opacity = `${node.opacity}`;
  }

  // Text specific styles
  if (node.type === 'TEXT') {
    if (node.color) inlineStyles.color = node.color;
    if (node.fontSize) inlineStyles.fontSize = `${node.fontSize}px`;
    if (node.fontWeight) inlineStyles.fontWeight = `${node.fontWeight}`;
    if (node.fontFamily) inlineStyles.fontFamily = node.fontFamily;
    if (node.textAlign) inlineStyles.textAlign = node.textAlign;
  }

  const styleAttr = Object.keys(inlineStyles).length
    ? ` style={{ ${Object.entries(inlineStyles)
        .map(([k, v]) => `${k}: "${v}"`)
        .join(', ')} }}`
    : '';

  const classAttr = classes.length ? ` className="${classes.join(' ')}"` : '';

  if (node.type === 'TEXT') {
    return `<span${classAttr}${styleAttr}>${node.textContent || ''}</span>`;
  }

  if (node.type === 'IMAGE') {
    return `<img src="${node.imageUrl || 'https://picsum.photos/400/300'}" alt="${node.name}"${classAttr}${styleAttr} />`;
  }

  const childrenJSX = node.children
    ? node.children.map((child) => nodeToTailwindReact(child, false)).join('\n')
    : '';

  const elementTag = node.type === 'FRAME' ? 'div' : node.type === 'ELLIPSE' ? 'div' : 'div';

  const componentName = node.name.replace(/[^a-zA-Z0-9]/g, '');

  if (isRoot) {
    return `import React from 'react';

export default function ${componentName || 'GeneratedComponent'}() {
  return (
    <${elementTag}${classAttr}${styleAttr}>
      ${childrenJSX}
    </${elementTag}>
  );
}`;
  }

  return `<${elementTag}${classAttr}${styleAttr}>
${childrenJSX}
</${elementTag}>`;
}

export function nodeToHTMLCSS(node: VectorNode): string {
  const jsx = nodeToTailwindReact(node, true);
  return `<!-- HTML Export for ${node.name} -->\n<div id="${node.id}">\n${jsx}\n</div>`;
}

export function nodeToSVG(node: VectorNode): string {
  const width = node.width || 100;
  const height = node.height || 100;

  function renderNodeToSVG(n: VectorNode): string {
    if (n.type === 'RECTANGLE' || n.type === 'FRAME') {
      const rx = n.cornerRadius || 0;
      const fill = n.fill || 'none';
      const stroke = n.stroke ? `stroke="${n.stroke}" stroke-width="${n.strokeWidth || 1}"` : '';
      const childrenSVG = n.children ? n.children.map(renderNodeToSVG).join('\n') : '';

      return `<g transform="translate(${n.x}, ${n.y})">
        <rect width="${n.width}" height="${n.height}" rx="${rx}" fill="${fill}" ${stroke} />
        ${childrenSVG}
      </g>`;
    }

    if (n.type === 'ELLIPSE') {
      const cx = n.width / 2;
      const cy = n.height / 2;
      const rx = n.width / 2;
      const ry = n.height / 2;
      const fill = n.fill || 'none';

      return `<g transform="translate(${n.x}, ${n.y})">
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" />
      </g>`;
    }

    if (n.type === 'TEXT') {
      return `<text x="${n.x}" y="${n.y + (n.fontSize || 14)}" font-size="${n.fontSize || 14}" font-family="${n.fontFamily || 'sans-serif'}" font-weight="${n.fontWeight || 400}" fill="${n.color || '#ffffff'}">${n.textContent || ''}</text>`;
    }

    return '';
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${renderNodeToSVG(node)}
  </svg>`;
}
