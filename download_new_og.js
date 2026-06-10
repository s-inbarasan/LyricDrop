import sharp from 'sharp';
import https from 'https';
import fs from 'fs';

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        return download(response.headers.location, dest).then(resolve).catch(reject);
      }
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
};

async function main() {
  const buffer = await download('https://i.ibb.co/Q3hVSv4P/file-00000000530c71faab874e57720642a4.png');
  
  await sharp(buffer)
    .resize(1200, 630, { fit: 'contain', background: { r: 18, g: 18, b: 18, alpha: 1 } })
    .jpeg({ quality: 85 })
    .toFile('public/og-image.jpg');
    
  console.log('Done');
}
main();
