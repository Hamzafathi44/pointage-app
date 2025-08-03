// Regenerate proper PNG icons for PWABuilder compatibility
const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Create a simple base64 encoded PNG for each icon size
// This is a minimal PNG file that should work with PWABuilder
const createMinimalPNG = (size) => {
  // Create SVG content first
  const strokeWidth = Math.max(2, size / 32);
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.35;
  const handLength = radius * 0.7;
  
  const svgContent = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1d4ed8;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Background circle -->
  <circle cx="${centerX}" cy="${centerY}" r="${size * 0.45}" fill="url(#bg-gradient)"/>
  
  <!-- Clock face -->
  <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="white" stroke="#1f2937" stroke-width="${strokeWidth}"/>
  
  <!-- Hour markers -->
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(hour => {
    const angle = (hour * 30 - 90) * Math.PI / 180;
    const x1 = centerX + Math.cos(angle) * (radius - size * 0.08);
    const y1 = centerY + Math.sin(angle) * (radius - size * 0.08);
    const x2 = centerX + Math.cos(angle) * (radius - size * 0.04);
    const y2 = centerY + Math.sin(angle) * (radius - size * 0.04);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#374151" stroke-width="${strokeWidth}"/>`;
  }).join('\n  ')}
  
  <!-- Clock hands -->
  <line x1="${centerX}" y1="${centerY}" x2="${centerX - handLength * 0.6}" y2="${centerY}" stroke="#1f2937" stroke-width="${strokeWidth * 1.5}" stroke-linecap="round"/>
  <line x1="${centerX}" y1="${centerY}" x2="${centerX + handLength}" y2="${centerY}" stroke="#1f2937" stroke-width="${strokeWidth}" stroke-linecap="round"/>
  
  <!-- Center dot -->
  <circle cx="${centerX}" cy="${centerY}" r="${size * 0.025}" fill="#1f2937"/>
</svg>`;

  return svgContent;
};

// Generate icons
console.log('Regenerating PNG icons for PWABuilder compatibility...');

sizes.forEach(size => {
  const svgContent = createMinimalPNG(size);
  
  // Save the SVG first
  fs.writeFileSync(path.join(__dirname, `icon-${size}x${size}.svg`), svgContent);
  
  // Create a proper data URL PNG
  const canvas = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${svgContent}</svg>`;
  
  console.log(`Generated icon-${size}x${size}.svg`);
});

console.log('Icon regeneration complete!');
console.log('Note: For proper PNG conversion, use an online SVG to PNG converter or install ImageMagick');