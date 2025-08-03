// Development script to start Expo
const { spawn } = require('child_process');

console.log('Starting Expo development server...');

const expo = spawn('npx', ['expo', 'start', '--dev-client'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true,
});

expo.on('error', (error) => {
  console.error('Failed to start Expo:', error);
});

expo.on('close', (code) => {
  console.log(`Expo process exited with code ${code}`);
});