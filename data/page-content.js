// Original content unique to the hub pages (home, services, locations, contact, about).
module.exports = {
  // Home: quick pest identification guide – sign you notice → likely pest → service page
  identify: [
    ['Small brown insects running in the kitchen at night, pepper-like droppings in drawers', 'German cockroaches', 'cockroach-control'],
    ['Large cockroaches coming up from bathroom or kitchen drains', 'American cockroaches', 'cockroach-control'],
    ['Thin mud tubes on walls, hollow-sounding door frames, wings near windows after rain', 'Termites', 'termite-control'],
    ['Small round holes with fine powder below them in furniture', 'Wood borers', 'wood-borer-control'],
    ['Itchy bites in a line after sleeping, small blood spots on sheets', 'Bed bugs', 'bed-bug-control'],
    ['Droppings along walls, gnawed wires or packets, scratching in the ceiling at night', 'Rats or mice', 'rodent-control'],
    ['Daytime bites, larvae in cooler or plant-tray water', 'Aedes mosquitoes (dengue risk)', 'mosquito-control'],
    ['Lines of ants on counters or in sugar and sweets', 'Ants', 'ant-control'],
    ['Silvery insects in the bathroom, holes in books or clothes', 'Silverfish', 'silverfish-control'],
    ['Beetles or tiny moths in rice, atta, dal or dry fruits', 'Stored product pests', 'stored-product-pest-control'],
    ['Ticks on your dog or on walls and furniture', 'Brown dog ticks', 'dog-tick-control'],
    ['Pigeon droppings and nests on balconies, AC units or ducts', 'Pigeons', 'bird-control']
  ],

  // Services hub: how the main treatments compare
  treatments: [
    ['Cockroaches', 'Gel bait in cracks, drain treatment, targeted spray', 'Usually 1 visit + follow-up', 'cockroach-control'],
    ['Termites', 'Drill-fill-seal soil barrier, wood injection', '1 main treatment, yearly check', 'termite-control'],
    ['Bed bugs', 'Detailed crack and seam treatment of beds and furniture', '2 visits, 10–15 days apart', 'bed-bug-control'],
    ['Rodents', 'Entry proofing, tamper-resistant bait stations, traps', 'Several visits over 2–4 weeks', 'rodent-control'],
    ['Mosquitoes', 'Breeding-site removal, larvicide, residual spray, fogging', 'Every 2–4 weeks in the monsoon', 'mosquito-control'],
    ['Ants', 'Colony baiting along trails, nest treatment', 'Usually 1 visit', 'ant-control'],
    ['Wood borers', 'Injection into exit holes, surface treatment', '1 visit + check', 'wood-borer-control'],
    ['Birds', 'Netting and anti-bird spikes', 'One-time installation', 'bird-control'],
    ['General pests', 'Routine gel, crack and crevice treatment', 'Every 3 months (AMC)', 'general-pest-control']
  ],

  // Contact: what happens after an enquiry
  contactSteps: [
    ['We call you back', 'We call or WhatsApp you on the number you gave, usually within 30 minutes during working hours, to understand the problem.'],
    ['Free inspection or quote', 'For most problems we arrange a free inspection. For simple jobs, such as general pest control in a flat, we can often quote on the phone.'],
    ['Clear recommendation', 'We explain which treatment we recommend, what products will be used, how many visits are needed and the price, before any work starts.'],
    ['Treatment and follow-up', 'The technician explains how to prepare, carries out the treatment, and tells you what to expect afterwards and when the follow-up will be.']
  ],
  contactTips: [
    'Which pest you are seeing, and roughly how long it has been a problem',
    'Your city and area, and whether it is a flat, independent house, office or business',
    'Approximate size of the property (for example 2 BHK, or square feet for offices)',
    'Whether there are children, elderly family members, pets or anyone with asthma at home',
    'Photos of the pest or the damage, if you can send them on WhatsApp'
  ],

  // About: how we work
  principles: [
    ['Inspection before treatment', 'We find out exactly which pest you have and where it lives before recommending anything, instead of spraying the same product everywhere.'],
    ['The least chemical that works', 'We prefer baits, targeted crack and crevice treatment and prevention over broad spraying, and choose low-odour products where they are effective.'],
    ['Clear explanations', 'You are told what will be done, what products will be used, how to prepare and how many visits are needed, before work starts.'],
    ['Prevention, not just treatment', 'Every visit ends with practical advice on sealing gaps, fixing moisture and storing food, so pests are less likely to return.'],
    ['Honest information', 'We only state what we can stand behind. If a treatment is unlikely to work for your problem, we tell you.']
  ],

  faqs: {
    services: [
      { q: 'Which pest control service do I need?', a: 'It depends on the pest. Cockroaches, ants and silverfish are usually covered by general pest control, while termites, bed bugs, rodents, mosquitoes and birds need specialised treatment. If you are not sure, book a free inspection and we will identify the pest first.' },
      { q: 'Can I combine several services in one visit?', a: 'Yes. Many homes combine general pest control with termite or bed bug treatment, and businesses often combine cockroach, rodent and fly control in one schedule.' },
      { q: 'Do I need to leave home during treatment?', a: 'For most treatments, no. For bed bug treatment and some sprays you should stay out of the treated rooms for a few hours. The technician will tell you exactly what to do for your treatment.' },
      { q: 'How long does a treatment take?', a: 'General pest control in a typical flat takes about 30 to 60 minutes. Termite treatment, bed bug treatment and larger properties take longer, depending on the size and how widespread the problem is.' },
      { q: 'What does the 3-month service guarantee cover?', a: 'If the pest you were treated for returns within the guarantee period, we come back and re-treat at no extra charge. The exact terms for your treatment are explained before work starts.' }
    ],
    locations: [
      { q: 'Which cities do you provide pest control in?', a: 'We provide pest control in 55+ cities across India, including Mumbai, Delhi, Bangalore, Hyderabad, Chennai, Kolkata, Pune and Ahmedabad. Every city we serve has its own page with local pest information.' },
      { q: 'Is the service the same in every city?', a: 'The treatment methods are the same, but the timing and focus change with each city\'s climate. For example, Chennai\'s heaviest rains come from October to December, while most of India gets its monsoon from June to September.' },
      { q: 'How do I book pest control in my city?', a: 'Call or WhatsApp us, or fill the enquiry form with your city and the pest problem. We will call you back to arrange an inspection or a quote.' },
      { q: 'My city is not listed. Can you still help?', a: 'Contact us with your location. We will tell you honestly whether we can serve your area.' }
    ],
    contact: [
      { q: 'How quickly will you respond to my enquiry?', a: 'During working hours (6 AM to 10 PM, every day) we usually respond within 30 minutes by phone or WhatsApp.' },
      { q: 'Is the inspection really free?', a: 'Yes. The inspection and quote are free, and there is no obligation to book the treatment.' },
      { q: 'Can I book on WhatsApp?', a: 'Yes. Send a message with your city, the pest you are seeing and, if possible, a photo, and we will reply with the next steps.' },
      { q: 'Can I choose the date and time of treatment?', a: 'Yes. We schedule treatment at a time that suits you, including weekends, subject to technician availability in your area.' }
    ]
  }
};
