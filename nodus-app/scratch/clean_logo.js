const fs = require('fs');
const { PNG } = require('pngjs');

const srcPath = 'c:/Users/giova/Desktop/AppEconomia/nodus-app/assets/icon.png';
const destPath = 'c:/Users/giova/Desktop/AppEconomia/nodus-app/assets/icon_clean.png';

fs.createReadStream(srcPath)
  .pipe(new PNG())
  .on('parsed', function () {
    const data = this.data; // Uint8Array containing pixel values (r, g, b, a)

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      const maxRG = Math.max(r, g);
      const blueness = b - maxRG;

      // If the pixel is vibrant neon blue
      if (blueness > 15 && b > 50) {
        // Keep original color, make alpha smooth and vibrant based on blueness
        const alpha = Math.min(255, blueness * 6);
        data[i + 3] = Math.round(alpha);
      } else {
        // Background is entirely transparent
        data[i + 3] = 0;
      }
    }

    // Write back the processed image
    this.pack()
      .pipe(fs.createWriteStream(destPath))
      .on('finish', () => {
        console.log('Processed and saved transparent logo to assets/icon_clean.png successfully!');
      });
  })
  .on('error', function (err) {
    console.error('Error processing PNG:', err);
  });
