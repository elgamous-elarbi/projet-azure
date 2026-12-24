const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function (context) {
  context.res = {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: await fs.readFile(
      path.join(__dirname, '..', '..', 'frontend', 'index.html'),
      'utf8'
    )
  };
};
