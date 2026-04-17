import { spawn } from 'child_process';
import http from 'http';

const server = spawn('npm', ['run', 'dev'], { stdio: ['ignore', 'pipe', 'pipe'] });

server.stdout.on('data', (data) => {
  const output = data.toString();
  console.log('STDOUT:', output);
  if (output.includes('Local:')) {
    const url = output.match(/http:\/\/localhost:\d+/)[0];
    http.get(`${url}/src/index.css`, (res) => {
      let css = '';
      res.on('data', (c) => css += c);
      res.on('end', () => {
        console.log('CSS RESPONSE STATUS:', res.statusCode);
        console.log('CSS RESPONSE:', css);
        server.kill();
      });
    });
  }
});
server.stderr.on('data', (data) => console.error('STDERR:', data.toString()));
