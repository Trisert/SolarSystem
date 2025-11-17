#!/usr/bin/env node

import { createServer } from 'vite';

async function startDevServer() {
  const server = await createServer({
    configFile: './vite.config.js',
    server: {
      port: 3000,
      host: true
    }
  });

  await server.listen();

  server.printUrls();
  console.log('\n🚀 Solar System 3D Frontend running on http://localhost:3000');
  console.log('📱 Use mouse/touch to navigate the solar system');
  console.log('⌨️  Keyboard shortcuts:');
  console.log('   Space: Play/Pause animation');
  console.log('   R: Reset camera view');
  console.log('   O: Toggle orbit lines');
  console.log('   L: Toggle planet labels');
}

startDevServer().catch(console.error);