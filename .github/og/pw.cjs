const c = require('playwright-core'); const l = c.chromium.launch.bind(c.chromium); c.chromium.launch = (o = {}) => l({ channel: 'chrome', ...o }); module.exports = c;
