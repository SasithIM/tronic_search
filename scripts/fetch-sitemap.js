const fs = require('fs');
const path = require('path');
const https = require('https');
const { XMLParser } = require('fast-xml-parser');

const SITEMAP_URL = 'https://tronic.lk/sitemap.xml';
const OUTPUT_FILE = path.join(__dirname, '../public/products.json');

const fetchSitemap = () => {
  return new Promise((resolve, reject) => {
    https.get(SITEMAP_URL, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve(data);
      });
      res.on('error', (err) => {
        reject(err);
      });
    });
  });
};

const parseSitemap = (xmlData) => {
  const parser = new XMLParser();
  const jsonObj = parser.parse(xmlData);
  return jsonObj.urlset.url;
};

const extractProducts = (urls) => {
  const products = urls
    .filter((url) => url.loc.includes('/product/'))
    .map((url) => {
      const loc = url.loc;
      // Extract slug: https://tronic.lk/product/arduino-uno -> arduino-uno
      const slug = loc.split('/product/')[1];
      // Convert slug to title: arduino-uno -> Arduino Uno
      const title = slug
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      
      return {
        url: loc,
        title: title,
        slug: slug,
        priority: url.priority
      };
    });
  return products;
};

const main = async () => {
  try {
    console.log('Fetching sitemap...');
    const xmlData = await fetchSitemap();
    console.log('Parsing sitemap...');
    const urls = parseSitemap(xmlData);
    console.log(`Found ${urls.length} URLs.`);
    
    const products = extractProducts(urls);
    console.log(`Filtered ${products.length} products.`);
    
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(products, null, 2));
    console.log(`Saved products to ${OUTPUT_FILE}`);
  } catch (error) {
    console.error('Error:', error);
  }
};

main();
