// Unique, original copy for every city page: intro, local pest challenges, property notes
// and practical advice. Written from public facts about each city – no invented business claims.
const content = Object.assign({}, require('./west'), require('./north'), require('./central-east'), require('./south'));
const advice = require('./advice');
for (const slug of Object.keys(content)) content[slug].advice = advice[slug] || '';
module.exports = content;
