// Create proper SVG icons and convert to PNG for PWABuilder
import fs from 'fs';

function createClockSVG(size) {
  const strokeWidth = Math.max(2, size / 32);
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.35;
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6"/>
      <stop offset="100%" style="stop-color:#1d4ed8"/>
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="${size}" height="${size}" fill="url(#bg)" rx="${size * 0.1}"/>
  
  <!-- Clock -->
  <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="white" stroke="#1f2937" stroke-width="${strokeWidth}"/>
  
  <!-- Hour markers -->
  <g stroke="#374151" stroke-width="${strokeWidth}">
    <line x1="${centerX}" y1="${centerY - radius + strokeWidth * 2}" x2="${centerX}" y2="${centerY - radius + strokeWidth * 4}"/>
    <line x1="${centerX + radius - strokeWidth * 2}" y1="${centerY}" x2="${centerX + radius - strokeWidth * 4}" y2="${centerY}"/>
    <line x1="${centerX}" y1="${centerY + radius - strokeWidth * 2}" x2="${centerX}" y2="${centerY + radius - strokeWidth * 4}"/>
    <line x1="${centerX - radius + strokeWidth * 2}" y1="${centerY}" x2="${centerX - radius + strokeWidth * 4}" y2="${centerY}"/>
  </g>
  
  <!-- Hands -->
  <line x1="${centerX}" y1="${centerY}" x2="${centerX - radius * 0.5}" y2="${centerY}" stroke="#1f2937" stroke-width="${strokeWidth * 1.5}" stroke-linecap="round"/>
  <line x1="${centerX}" y1="${centerY}" x2="${centerX}" y2="${centerY - radius * 0.7}" stroke="#1f2937" stroke-width="${strokeWidth}" stroke-linecap="round"/>
  
  <!-- Center -->
  <circle cx="${centerX}" cy="${centerY}" r="${strokeWidth}" fill="#1f2937"/>
</svg>`;
}

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

console.log('Creating proper SVG clock icons...');

sizes.forEach(size => {
  const svgContent = createClockSVG(size);
  const filename = `clock-${size}x${size}.svg`;
  
  fs.writeFileSync(filename, svgContent);
  console.log(`Created ${filename}`);
});

console.log('SVG clock icons created!');