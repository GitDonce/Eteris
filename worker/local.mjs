// The same song reader on your own computer: npm run songs
import { createServer } from 'node:http';
import worker from './songs.mjs';
createServer(async (req, res) => {
  const out = await worker.fetch(new Request(new URL(req.url, 'http://localhost')));
  res.writeHead(out.status, Object.fromEntries(out.headers)).end(await out.text());
}).listen(process.env.PORT ?? 8788, () => console.log('http://localhost:8788/songs?ids=m1,lietus'));
