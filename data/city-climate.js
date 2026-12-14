// Climate zones of the cities we serve and the pest activity typical of each season.
// General, regional guidance only (based on the Indian monsoon pattern), not a forecast.
// Each city in data/locations.js must appear in exactly one zone.

const zones = {
  'west-coast': {
    cities: ['mumbai', 'thane', 'navi-mumbai', 'mira-road', 'surat'],
    climate: 'a humid coastal climate with a heavy south-west monsoon from June to September and high humidity for most of the year',
    seasons: [
      { name: 'Summer', months: 'March – May', pests: 'Cockroaches and ants multiply in the heat; termite colonies forage actively before the rains.' },
      { name: 'Monsoon', months: 'June – September', pests: 'Peak season for mosquitoes, cockroaches from drains, rodents moving indoors, flies and damp-loving silverfish. Winged termites often swarm after the first heavy showers.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Mosquito-borne illness such as dengue often stays high; damp walls and wood keep termites active.' },
      { name: 'Winter', months: 'December – February', pests: 'Milder, but humidity keeps cockroaches and bed bugs active year-round. A good time for preventive treatment.' }
    ]
  },
  'kerala': {
    cities: ['kochi', 'thiruvananthapuram'],
    climate: 'a hot, humid tropical climate with two rainy seasons – the south-west monsoon (usually from early June, the first in India) and the north-east monsoon in October and November',
    seasons: [
      { name: 'Summer', months: 'March – May', pests: 'Cockroaches, ants and termites are very active in the heat and humidity; pre-monsoon showers can trigger termite swarms.' },
      { name: 'South-west monsoon', months: 'June – September', pests: 'Heavy rain brings peak mosquito breeding, rodents indoors, flies and silverfish in damp storage.' },
      { name: 'North-east monsoon', months: 'October – November', pests: 'A second wet spell keeps mosquito and termite activity high.' },
      { name: 'Dry season', months: 'December – February', pests: 'Lower mosquito pressure; the best window for anti-termite and general preventive treatment.' }
    ]
  },
  'tamil-nadu': {
    cities: ['chennai', 'madurai', 'tiruchirappalli', 'salem', 'coimbatore', 'tiruppur'],
    climate: 'a hot tropical climate where a large share of the yearly rain comes from the north-east monsoon between October and December, unlike most of India',
    seasons: [
      { name: 'Summer', months: 'April – June', pests: 'Intense heat drives cockroaches, ants and flies indoors; termites forage for moisture under floors and in woodwork.' },
      { name: 'South-west monsoon', months: 'July – September', pests: 'Lighter rain in most of the state, but mosquito breeding rises wherever water collects.' },
      { name: 'North-east monsoon', months: 'October – December', pests: 'The main rainy season: peak mosquitoes, rodents seeking shelter, flooding drains pushing cockroaches indoors and termite swarms.' },
      { name: 'Cool season', months: 'January – March', pests: 'The calmest period – a good time for preventive and anti-termite treatment before summer.' }
    ]
  },
  'east-coast': {
    cities: ['visakhapatnam', 'vijayawada', 'bhubaneswar'],
    climate: 'a hot, humid climate with a south-west monsoon from June to September and further rain and cyclones from the Bay of Bengal in October and November',
    seasons: [
      { name: 'Summer', months: 'March – May', pests: 'Very hot weather increases cockroach, ant and fly activity; termites are active before the rains.' },
      { name: 'Monsoon', months: 'June – September', pests: 'Mosquitoes, rodents, cockroaches and flies peak; termite swarms follow the first rains.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Cyclonic rain can extend the mosquito and rodent season.' },
      { name: 'Winter', months: 'December – February', pests: 'Mild and drier – ideal for preventive treatment.' }
    ]
  },
  'east-india': {
    cities: ['kolkata', 'howrah'],
    climate: 'a humid subtropical climate with a hot, sticky summer, a long monsoon from June to September and a short, mild winter',
    seasons: [
      { name: 'Summer', months: 'March – May', pests: 'Humidity and heat drive cockroaches and ants; pre-monsoon storms can bring termite swarms.' },
      { name: 'Monsoon', months: 'June – September', pests: 'Waterlogging means peak mosquitoes, rodents, flies and cockroaches from drains.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Dengue season often continues; damp buildings keep termites active.' },
      { name: 'Winter', months: 'December – February', pests: 'Rodents look for warm indoor spaces; bed bugs remain active.' }
    ]
  },
  'northeast': {
    cities: ['guwahati'],
    climate: 'a humid subtropical climate with pre-monsoon showers from April and a long rainy season that can last into October',
    seasons: [
      { name: 'Pre-monsoon', months: 'March – May', pests: 'Early showers trigger termite swarms and a rise in ants and cockroaches.' },
      { name: 'Monsoon', months: 'June – September', pests: 'Prolonged rain brings peak mosquitoes, rodents, flies and snakes seeking dry shelter.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Mosquito activity stays high while humidity remains.' },
      { name: 'Winter', months: 'December – February', pests: 'Cooler and drier – rodents move indoors; a good time for preventive treatment.' }
    ]
  },
  'north-plains': {
    cities: ['delhi', 'noida', 'gurgaon', 'ghaziabad', 'faridabad', 'meerut', 'agra', 'lucknow', 'kanpur',
             'prayagraj', 'varanasi', 'bareilly', 'patna', 'chandigarh', 'ludhiana', 'amritsar', 'gwalior'],
    climate: 'a climate of extremes: very hot, dry summers, a monsoon from about late June to September, and cold winters',
    seasons: [
      { name: 'Summer', months: 'April – June', pests: 'Extreme heat pushes cockroaches, ants and flies indoors towards water; termites forage deep in walls and floors.' },
      { name: 'Monsoon', months: 'July – September', pests: 'Mosquito breeding surges (dengue and malaria risk); winged termites swarm after rain; rodents and cockroaches rise.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Dengue cases often peak in this period; it is one of the most important times for mosquito control.' },
      { name: 'Winter', months: 'December – February', pests: 'Rodents move into warm homes, kitchens and godowns; bed bugs remain active indoors.' }
    ]
  },
  'dry-west': {
    cities: ['jaipur', 'jodhpur', 'kota', 'ahmedabad', 'rajkot', 'vadodara'],
    climate: 'a hot, dry climate with low humidity for most of the year and a short monsoon from about late June to September',
    seasons: [
      { name: 'Summer', months: 'March – June', pests: 'Subterranean termites are a major risk in dry soil; ants, cockroaches and flies seek water indoors.' },
      { name: 'Monsoon', months: 'July – September', pests: 'The short rainy season brings a sharp rise in mosquitoes, flies and termite swarms.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Mosquito-borne illness can stay high; a good time to treat termite damage found during the rains.' },
      { name: 'Winter', months: 'December – February', pests: 'Rodents and bed bugs are the main indoor problems; ideal for pre-summer anti-termite treatment.' }
    ]
  },
  'central-india': {
    cities: ['nagpur', 'indore', 'bhopal', 'jabalpur', 'raipur', 'ranchi'],
    climate: 'a tropical climate with very hot summers, a south-west monsoon from June to September and cool, dry winters',
    seasons: [
      { name: 'Summer', months: 'March – June', pests: 'Severe heat increases cockroach, ant and termite activity; snakes and rodents seek cool shelter.' },
      { name: 'Monsoon', months: 'June – September', pests: 'Peak mosquito season; termite swarms, rodents and flies increase with the rain.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Mosquito activity continues while water stays collected.' },
      { name: 'Winter', months: 'December – February', pests: 'Rodents move indoors; the best period for preventive and anti-termite treatment.' }
    ]
  },
  'deccan': {
    cities: ['pune', 'nashik', 'aurangabad', 'solapur', 'hyderabad', 'hubli'],
    climate: 'a warm plateau climate with a hot summer, a south-west monsoon from June to September and a pleasant, dry winter',
    seasons: [
      { name: 'Summer', months: 'March – May', pests: 'Cockroaches, ants and termites are active in the heat; pre-monsoon showers can trigger termite swarms.' },
      { name: 'Monsoon', months: 'June – September', pests: 'Mosquitoes, cockroaches, rodents and flies peak; damp conditions help silverfish and termites.' },
      { name: 'Post-monsoon', months: 'October – November', pests: 'Dengue risk often remains; check woodwork for termite damage after the rains.' },
      { name: 'Winter', months: 'December – February', pests: 'Dry and mild – the ideal time for preventive treatment before summer.' }
    ]
  },
  'south-plateau': {
    cities: ['bangalore', 'mysore'],
    climate: 'a mild plateau climate with moderate temperatures all year and rain spread across the south-west monsoon (June to September) and the October–November showers',
    seasons: [
      { name: 'Summer', months: 'March – May', pests: 'Warmer weather and pre-monsoon showers bring termite swarms, ants and cockroaches.' },
      { name: 'South-west monsoon', months: 'June – September', pests: 'Mosquitoes, cockroaches and rodents increase with steady rain.' },
      { name: 'October – November rains', months: 'October – November', pests: 'Often the wettest weeks of the year – peak mosquito and termite activity.' },
      { name: 'Winter', months: 'December – February', pests: 'Cool and dry; bed bugs and rodents are the main indoor issues. Good time for preventive treatment.' }
    ]
  }
};

const bySlug = {};
for (const [id, z] of Object.entries(zones)) for (const slug of z.cities) bySlug[slug] = { id, ...z };

module.exports = { zones, forCity: slug => bySlug[slug] || null };
