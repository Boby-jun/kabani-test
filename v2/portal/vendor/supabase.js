/* DEMO MODE for the TEST site only (never copied to the live portal).
   Replaces the Supabase client with a small fake that keeps fake sample data in THIS browser (localStorage).
   No sign-in, no server, no emails. Edits stay on this device.
   ?demo-reset  puts the sample data back.   ?real=1  switches to the real test database (sign-in needed).   ?real=0  back to demo. */
(function () {
  var SEEDV = '2026-12-30-animals1';
  var qs = location.search;
  try {
    if (/[?&]real=1\b/.test(qs)) localStorage.setItem('kabani_real', '1');
    if (/[?&]real=0\b/.test(qs)) localStorage.removeItem('kabani_real');
    var ag = /[?&]as-guide=([a-z0-9@.]*)/.exec(qs);
    if (ag) { if (!ag[1] || ag[1] === '0') localStorage.removeItem('kabani_demo_guide'); else localStorage.setItem('kabani_demo_guide', /@/.test(ag[1]) ? ag[1] : (ag[1] === '1' ? 'kofi' : ag[1]) + '@example.com'); }
    if (/[?&]demo-reset\b/.test(qs)) localStorage.removeItem('kabani_demo_db_v1');
    /* when the sample data changes, bump SEEDV so every browser starts again from the new samples */
    if (localStorage.getItem('kabani_demo_seedv') !== SEEDV) { localStorage.removeItem('kabani_demo_db_v1'); localStorage.setItem('kabani_demo_seedv', SEEDV); }
  } catch (e) {}
  var guideMail = ''; try { guideMail = localStorage.getItem('kabani_demo_guide') || ''; } catch (e) {}
  var real = false; try { real = localStorage.getItem('kabani_real') === '1'; } catch (e) {}
  if (real) { document.write('<script src="vendor/supabase-real.js"><\/script>'); return; }

  var KEY = 'kabani_demo_db_v1', db = null;
  function iso(days) { var d = new Date(Date.now() + days * 864e5); return d.toISOString().slice(0, 10); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* a tiny one-page PDF so the sample agreement can really be downloaded (plain ASCII, no brackets in the title) */
  function samplePdf(title) {
    var text = 'BT /F1 18 Tf 60 780 Td (' + title + ') Tj 0 -30 Td /F1 11 Tf (Sample file for the demo. Not a real contract.) Tj ET';
    var objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Length ' + text.length + ' >>\nstream\n' + text + '\nendstream'];
    var out = '%PDF-1.4\n', off = [];
    objs.forEach(function (o, i) { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    return 'data:application/pdf;base64,' + btoa(out);
  }

  function seed() {
    function trip(name, email, title, startIn, price, pays, guide, days) {
      var t = typeof newTrip === 'function' ? newTrip({ clientName: name, email: email, title: title, start: iso(startIn) }) : { clientName: name, email: email, title: title, start: iso(startIn), payments: [], days: [] };
      t.price = price; t.payments = pays; t.guide = guide; t.days = days; t.countries = 1;
      return t;
    }
    var g1 = { guideId: 'g-1', name: 'Kofi Mensah', base: 'Kampala, Uganda', bio: 'Sample guide for the demo. Twelve years tracking gorillas.', languages: ['English', 'French'], whatsapp: '+256 700 000 000', email: 'kofi@example.com', share: true };
    var g2 = { guideId: 'g-2', name: 'Amina Wekesa', base: 'Nairobi, Kenya', bio: 'Sample guide for the demo.', languages: ['English', 'Swahili'] };
    var d = function (p, ti, de, st) { return { place: p, title: ti, desc: de, stay: st, meals: 'Breakfast, lunch, dinner' }; };
    var trips = [
      trip('Indré', 'indre@example.com', 'Uganda gorillas', 70, 6150, [
        { id: 1, amount: 3075, date: iso(-120), note: 'Down payment', paid: true },
        { id: 2, amount: 3075, date: iso(40), note: 'Final balance', paid: false }], g1,
        [d('Entebbe', 'Day 1: Arrival', 'Meet your guide at the airport and transfer to your lodge.', 'Sample Lodge'), d('Bwindi', 'Day 2: Gorilla trek', 'Trek into the forest to meet a gorilla family.', 'Sample Forest Camp')]),
      trip('Maya Berger', 'maya@example.com', 'Kenya migration', 250, 4200, [
        { id: 1, amount: 1000, date: iso(-30), note: 'Down payment', paid: true },
        { id: 2, amount: 3200, date: iso(200), note: 'Final balance', paid: false }], g2,
        [d('Nairobi', 'Day 1: Arrival', 'Welcome dinner and briefing.', 'Sample Hotel'), d('Maasai Mara', 'Day 2: Game drive', 'Dawn game drive across the plains.', 'Sample Tented Camp')]),
      trip('Lukas Meier', 'lukas@example.com', 'Rwanda chimps', 330, 5100, [
        { id: 1, amount: 1500, date: iso(20), note: 'Down payment', paid: false },
        { id: 2, amount: 3600, date: iso(300), note: 'Final balance', paid: false }], Object.assign({}, g1, { share: false }),
        [d('Kigali', 'Day 1: Arrival', 'City tour and dinner.', 'Sample Hotel')])
    ];
    trips[0].updates = [3, 9, 20].map(function (n, i) { return { id: 'u-' + i, date: new Date(Date.now() - n * 86400000).toISOString(), text: ['Payment received: Down payment.', 'Day 2 (Bwindi) was updated.', 'Confirmed: Sample Forest Camp.'][i] }; });
    trips[0].phone = '+41 79 000 00 00'; trips[0].bookings = [{ id: 'b1', name: 'Sample Lodge, Entebbe', detail: 'Night 1, bed and breakfast', status: 'pending', kind: 'stay' }, { id: 'b2', name: 'Sample Forest Camp, Bwindi', detail: 'Night 2, full board', status: 'pending', kind: 'stay' }, { id: 'b3', name: 'Gorilla permit, Bwindi', detail: 'Day 2 trek', status: 'confirmed', kind: 'other' }]; trips[0].guideUpdates = [2, 6, 12].map(function (n, i) { return { id: 'gu-' + i, date: new Date(Date.now() - n * 86400000).toISOString(), text: ['New task: Check dietary needs with every lodge.', 'Day 2 (Bwindi) was updated.', 'You and the client can now contact each other. Their phone number and email are in "Client contact".'][i] }; }); trips[1].travellers = 2; trips[1].phone = '+49 151 000 000 00';
    /* for the Dashboard: one trip on safari right now, one finished */
    trips.push(trip('Sofia Rossi', 'sofia@example.com', 'Tanzania northern circuit', -1, 8900, [
      { id: 1, amount: 4450, date: iso(-110), note: 'Down payment', paid: true },
      { id: 2, amount: 4450, date: iso(-40), note: 'Final balance', paid: true }], g2,
      [d('Arusha', 'Day 1: Arrival', 'Meet your guide in Arusha.', 'Sample Lodge'), d('Serengeti', 'Day 2: Game drive', 'Full day in the Serengeti.', 'Sample Tented Camp'), d('Ngorongoro', 'Day 3: Crater', 'Descend into the crater.', 'Sample Lodge'), d('Arusha', 'Day 4: Departure', 'Transfer to the airport.', 'None')]));
    trips.push(trip('Tom Walker', 'tom@example.com', 'Uganda chimps and gorillas', -60, 5400, [
      { id: 1, amount: 2700, date: iso(-170), note: 'Down payment', paid: true },
      { id: 2, amount: 2700, date: iso(-90), note: 'Final balance', paid: true }], g1,
      [d('Entebbe', 'Day 1: Arrival', 'Airport pick-up.', 'Sample Lodge'), d('Kibale', 'Day 2: Chimps', 'Chimpanzee trek.', 'Sample Forest Camp')]));
    trips[0].id = 'indre-demo'; trips[1].id = 'maya-demo'; trips[2].id = 'lukas-demo'; trips[3].id = 'sofia-demo'; trips[4].id = 'tom-demo';
    var rows = trips.map(function (t) { return { id: t.id, client_email: t.email, data: t, updated_at: new Date().toISOString() }; });
    var td = function (id, title, note, group, priority, pos, topic) { return { id: id, data: { title: title, note: note, link: '', group: group, topic: topic || '', pos: pos, priority: priority, done: false, added: iso(-1) } }; };
    return {
      admins: [{ email: 'demo@example.com' }],
      /* sample guide agreements: Kofi still has to sign, Amina has sent hers back */
      /* sample access codes (shown to nobody): Kofi  KB-KOFI-DEMO-2345   Amina  KB-AMNA-DEMO-6789 */
      guide_access: [
        { guide_id: 'g-1', code_hash: '510bec9352457cdeefca218582d653369d5fe240a024c1dc7f1bf1884642286b', created_at: iso(-5) + 'T09:00:00Z', last_used_at: null },
        { guide_id: 'g-2', code_hash: '0aaa2782a55e88b1651cf2dfa95ac6ce10b9bcee7340156dbe47e40e350ce3e1', created_at: iso(-12) + 'T09:00:00Z', last_used_at: iso(-3) + 'T08:00:00Z' }
      ],
      guide_documents: [
        { id: 'gd-1', guide_id: 'g-1', guide_email: 'kofi@example.com', title: 'Field Partner Agreement (sample)', created_at: iso(-3) + 'T09:00:00Z' },
        { id: 'gd-2', guide_id: 'g-2', guide_email: 'amina@example.com', title: 'Field Partner Agreement (sample)', created_at: iso(-9) + 'T09:00:00Z' }
      ],
      guide_document_files: [
        { id: 'f-1', document_id: 'gd-1', kind: 'original', path: 'gd-1/original/sample.pdf', name: 'Sample agreement.pdf', uploaded_by: 'demo@example.com', uploaded_at: iso(-3) + 'T09:00:00Z' },
        { id: 'f-2', document_id: 'gd-2', kind: 'original', path: 'gd-2/original/sample.pdf', name: 'Sample agreement.pdf', uploaded_by: 'demo@example.com', uploaded_at: iso(-9) + 'T09:00:00Z' },
        { id: 'f-3', document_id: 'gd-2', kind: 'signed', path: 'gd-2/signed/sample.pdf', name: 'Sample agreement signed.pdf', uploaded_by: 'amina@example.com', uploaded_at: iso(-2) + 'T14:30:00Z' }
      ],
      files: { 'gd-1/original/sample.pdf': samplePdf('Sample agreement'), 'gd-2/original/sample.pdf': samplePdf('Sample agreement'), 'gd-2/signed/sample.pdf': samplePdf('Sample agreement, signed') },
      trips: rows,
      trip_progress: [{ trip_id: 'maya-demo', state: { __info: { at: new Date(Date.now() - 86400000).toISOString(), people: [{ name: 'Maya', diet: 'Vegetarian', allergies: 'None', needs: '', languages: 'English, German' }, { name: '', diet: 'Does not eat fish', allergies: '', needs: 'Does not like the sun: shade and a hat stops, please', languages: 'English' }], arrival: 'Lufthansa LH 590, 29 August, arriving 07:55', departure: '', notes: 'A relaxed pace.', interests: 'Big cats and photography', occasion: '', whatsapp: '+49 151 000 000 00' } } }, { trip_id: 'indre-demo', state: { __info: { at: new Date().toISOString(), diet: 'Vegetarian', allergies: 'None', languages: 'English, French', interests: 'Gorillas and birds', occasion: '', notes: 'Slow mornings if possible, and a quiet lodge room for the first night.', arrival: 'Kenya Airways KQ 412, 1 March, arriving 08:40', departure: 'Brussels Airlines SN 462, 2 March, leaving 22:15', needs: 'Step-free access to the lodge room', whatsapp: '+41 79 000 00 00' }, __gt: { d1: true } } }],
      guides: [{ id: 'g-1', data: { name: 'Kofi Mensah', first: 'Kofi', last: 'Mensah', company: 'Mensah Safaris Ltd', base: 'Kampala, Uganda', countries: ['Uganda', 'Tanzania', 'Kenya'], offers: ['Wildlife safari', 'Gorilla trekking', 'Chimpanzee trekking'], languages: ['English', 'French', 'Luganda', 'Swahili'], contact: { cc: '+256', ccn: 'Uganda', whatsapp: '700 000 000', email: 'kofi@example.com', instagram: 'instagram.com/sample_guide' }, rate: { cur: 'EUR', day: 150, ext: 190, car: 120 }, contract: { status: 'sent', signed: '', expires: '' }, notes: '' } }, { id: 'g-2', data: { name: 'Amina Wekesa', first: 'Amina', last: 'Wekesa', base: 'Nairobi, Kenya', countries: ['Kenya', 'Tanzania'], offers: ['Wildlife safari', 'Photography safari', 'Adventure safari'], languages: ['English', 'Swahili'], contact: { cc: '+254', ccn: 'Kenya', whatsapp: '712 000 000', email: 'amina@example.com', instagram: '' }, rate: { cur: 'USD', day: 140, ext: 175, car: 130 }, contract: { status: 'sent', signed: '', expires: '' }, notes: '' } }],
      trip_costs: [
        { id: 'c-1', trip_id: 'indre-demo', data: { supplier: 'Kofi Mensah', supplierId: 'g-1', label: 'Guide fee', currency: 'EUR', amount: 5000, pays: [
          { id: 'p-1', amount: 2500, due: iso(-100), paid: true, paidOn: iso(-100), rate: 0.93, rateManual: true },
          { id: 'p-2', amount: 2500, due: iso(30), paid: false, paidOn: '', rate: '', rateManual: false }] } },
        { id: 'c-3', trip_id: 'sofia-demo', data: { supplier: 'Amina Wekesa', supplierId: 'g-2', label: 'Guide and lodges', currency: 'CHF', amount: 6200, due: iso(-30), paid: false, paidOn: '', rate: '', rateManual: false, pays: [
          { id: 'p-3', amount: 4000, due: iso(-60), paid: true, paidOn: iso(-60), rate: 1, rateManual: false },
          { id: 'p-4', amount: 2200, due: iso(5), paid: false, paidOn: '', rate: '', rateManual: false }] } },
        { id: 'c-4', trip_id: 'tom-demo', data: { supplier: 'Kofi Mensah', supplierId: 'g-1', label: 'Guide fee', currency: 'CHF', amount: 3600, due: iso(-70), paid: true, paidOn: iso(-70), rate: '', rateManual: false } },
        { id: 'c-2', trip_id: 'maya-demo', data: { supplier: 'Sample Lodges', supplierId: '', label: 'Lodges', currency: 'CHF', amount: 3000, due: iso(-10), paid: true, paidOn: iso(-10), rate: '', rateManual: false } }
      ],
      cost_items: [
        { id: 'i-1', category: 'hotel', data: { name: 'Sample Forest Lodge', country: 'Uganda', location: 'Bwindi', tier: 'Mid-range', meal: 'Full board', basis: 'per room per night', rate: { cur: 'USD', low: 280, high: 380 }, source: 'Sample website', checked: iso(-20), notes: '' } },
        { id: 'i-2', category: 'hotel', data: { name: 'Sample Mara Camp', country: 'Kenya', location: 'Maasai Mara', tier: 'Luxury', meal: 'All inclusive', basis: 'per person per night', rate: { cur: 'USD', low: 450, high: 780 }, source: 'Sample quote', checked: iso(-5), notes: '' } },
        { id: 'i-4', category: 'operator', data: { name: 'Sample Safari Co.', base: 'Nairobi, Kenya', countries: ['Kenya', 'Tanzania'], offers: ['Wildlife safari', 'Photography safari'], languages: ['English', 'French', 'Swahili'], fleet: 'Own fleet of cars', guide_src: 'Outsourced guides', rate: { cur: 'USD', guide: 95, car: 140 }, contact: { first: 'Sample', last: 'Contact', role: 'Reservations manager', cc: '+254', ccn: 'Kenya', whatsapp: '700 000 001', email: 'contact@example.com' }, notes: '', contract: { status: 'none', signed: '', expires: '' } } },
        { id: 'i-3', category: 'parkfee', data: { name: 'Bwindi Impenetrable National Park', kind: 'National park', country: 'Uganda', type: 'Gorilla permit', basis: 'per person', rate: { cur: 'USD', low: 700, high: 700 }, source: 'Park authority website', checked: iso(-30), notes: '' } }
      ],
      /* the Animal Checklist database (portal/supabase/animal-checklist.sql); built by a script from portal/wildlife.js + the picked photos */
      animal_checklist: [{"id":"lion","name":"Lion","scientific_name":"Panthera leo","grp":"cats","group_folder":"01-big-cats","rarity":1,"icon":"lion","countries":["Rwanda","Uganda","Kenya","Tanzania","Namibia","Botswana","South Africa","Zambia","Zimbabwe","Mozambique","Malawi"],"parks":["akagera","queen-elizabeth","murchison","kidepo","mara","amboseli","nairobi","nakuru","samburu","tsavo","olpejeta","serengeti","ngorongoro","tarangire","manyara","ruaha","nyerere"],"photos":[{"file":"animals/lion-tanzania.jpg","country":"Tanzania","credit":"Kabani Safaris"},{"file":"animals/lion-kenya.jpg","country":"Kenya","credit":"Kabani Safaris"},{"file":"animals/lion-namibia.jpg","country":"Namibia","credit":"Kabani Safaris"}],"in_use":true,"notes":null,"sort":10},{"id":"leopard","name":"Leopard","scientific_name":null,"grp":"cats","group_folder":"01-big-cats","rarity":3,"icon":"spot","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","murchison","mburo","kidepo","mara","amboseli","nairobi","nakuru","samburu","tsavo","olpejeta","serengeti","ngorongoro","tarangire","ruaha"],"photos":[],"in_use":false,"notes":null,"sort":20},{"id":"cheetah","name":"Cheetah","scientific_name":null,"grp":"cats","group_folder":"01-big-cats","rarity":2,"icon":"spot","countries":["Uganda","Kenya","Tanzania"],"parks":["kidepo","mara","amboseli","nairobi","samburu","olpejeta","serengeti","ngorongoro","tarangire","ruaha"],"photos":[],"in_use":false,"notes":null,"sort":30},{"id":"serval","name":"Serval","scientific_name":null,"grp":"cats","group_folder":"01-big-cats","rarity":3,"icon":"spot","countries":["Tanzania"],"parks":["serengeti","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":40},{"id":"elephant","name":"African elephant","scientific_name":"Loxodonta africana","grp":"big","group_folder":"02-big-animals","rarity":1,"icon":"elephant","countries":["Rwanda","Uganda","Kenya","Tanzania","Mozambique","South Africa","Namibia","Botswana","Zambia","Zimbabwe","Malawi"],"parks":["akagera","queen-elizabeth","murchison","kidepo","mara","amboseli","samburu","tsavo","olpejeta","serengeti","ngorongoro","tarangire","manyara","ruaha","nyerere"],"photos":[{"file":"animals/elephant-kenya.jpg","country":"Kenya","credit":"Kabani Safaris"},{"file":"animals/elephant-tanzania.jpg","country":"Tanzania","credit":"Kabani Safaris"},{"file":"animals/elephant-namibia.jpg","country":"Namibia","credit":"Kabani Safaris"}],"in_use":true,"notes":null,"sort":50},{"id":"forest-elephant","name":"Forest elephant","scientific_name":null,"grp":"big","group_folder":"02-big-animals","rarity":3,"icon":"elephant","countries":["Uganda"],"parks":["bwindi","kibale"],"photos":[],"in_use":false,"notes":null,"sort":60},{"id":"buffalo","name":"African buffalo","scientific_name":null,"grp":"big","group_folder":"02-big-animals","rarity":1,"icon":"buffalo","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","volcanoes","queen-elizabeth","murchison","mburo","kidepo","mara","amboseli","nairobi","nakuru","tsavo","naivasha","olpejeta","serengeti","ngorongoro","tarangire","manyara","ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":70},{"id":"black-rhino","name":"Black rhino","scientific_name":null,"grp":"big","group_folder":"02-big-animals","rarity":3,"icon":"rhino","countries":["Rwanda","Kenya","Tanzania"],"parks":["akagera","mara","nairobi","nakuru","olpejeta","serengeti","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":80},{"id":"white-rhino","name":"White rhino","scientific_name":null,"grp":"big","group_folder":"02-big-animals","rarity":2,"icon":"rhino","countries":["Uganda","Kenya"],"parks":["ziwa","nairobi","nakuru","olpejeta"],"photos":[],"in_use":false,"notes":null,"sort":90},{"id":"hippo","name":"Hippo","scientific_name":"Hippopotamus amphibius","grp":"water","group_folder":"07-water-and-reptiles","rarity":1,"icon":"hippo","countries":["Rwanda","Uganda","Kenya","Tanzania","Namibia","Botswana","South Africa","Zambia","Zimbabwe","Mozambique","Malawi"],"parks":["akagera","queen-elizabeth","murchison","mburo","mara","amboseli","nairobi","nakuru","tsavo","naivasha","serengeti","ngorongoro","manyara","ruaha","nyerere"],"photos":[{"file":"animals/hippo-rwanda.jpg","country":"Rwanda","credit":"Kabani Safaris"},{"file":"animals/hippo-tanzania.jpg","country":"Tanzania","credit":"Kabani Safaris"}],"in_use":true,"notes":null,"sort":100},{"id":"crocodile","name":"Nile crocodile","scientific_name":null,"grp":"water","group_folder":"07-water-and-reptiles","rarity":1,"icon":"croc","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","murchison","mburo","mara","nairobi","samburu","tsavo","serengeti","ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":110},{"id":"giraffe","name":"Giraffe","scientific_name":"Giraffa camelopardalis","grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"giraffe","countries":["Rwanda","Uganda","Kenya","Tanzania","Namibia","Botswana","South Africa","Zambia","Zimbabwe"],"parks":["akagera","murchison","kidepo","mara","amboseli","nairobi","nakuru","samburu","tsavo","naivasha","olpejeta","serengeti","tarangire","manyara","ruaha","nyerere"],"photos":[{"file":"animals/giraffe-kenya.jpg","country":"Kenya","credit":"Kabani Safaris"},{"file":"animals/giraffe-tanzania.jpg","country":"Tanzania","credit":"Kabani Safaris"},{"file":"animals/giraffe-namibia.jpg","country":"Namibia","credit":"Kabani Safaris"}],"in_use":true,"notes":null,"sort":120},{"id":"zebra","name":"Plains zebra","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"zebra","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","mburo","kidepo","mara","amboseli","nairobi","tsavo","naivasha","olpejeta","serengeti","ngorongoro","tarangire","manyara","ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":130},{"id":"grevys-zebra","name":"Grevy’s zebra","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"zebra","countries":["Kenya"],"parks":["samburu","olpejeta"],"photos":[],"in_use":false,"notes":null,"sort":140},{"id":"wildebeest","name":"Wildebeest","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Kenya","Tanzania"],"parks":["mara","amboseli","nairobi","naivasha","serengeti","ngorongoro","tarangire","manyara","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":150},{"id":"thomsons","name":"Thomson’s gazelle","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Kenya","Tanzania"],"parks":["mara","amboseli","nairobi","naivasha","serengeti","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":160},{"id":"grants","name":"Grant’s gazelle","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Kenya","Tanzania"],"parks":["mara","amboseli","serengeti","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":170},{"id":"impala","name":"Impala","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","mburo","mara","amboseli","nairobi","nakuru","naivasha","serengeti","tarangire","manyara","ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":180},{"id":"topi","name":"Topi","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","mburo","mara","serengeti"],"photos":[],"in_use":false,"notes":null,"sort":190},{"id":"hartebeest","name":"Hartebeest","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Uganda","Kenya","Tanzania"],"parks":["murchison","kidepo","mara","nairobi","olpejeta","serengeti"],"photos":[],"in_use":false,"notes":null,"sort":200},{"id":"eland","name":"Eland","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"antelope","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","mburo","mara","amboseli","nairobi","serengeti","ngorongoro","tarangire"],"photos":[],"in_use":false,"notes":null,"sort":210},{"id":"waterbuck","name":"Waterbuck","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","murchison","mburo","ziwa","mara","nakuru","naivasha","serengeti","tarangire","manyara"],"photos":[],"in_use":false,"notes":null,"sort":220},{"id":"kob","name":"Uganda kob","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"antelope","countries":["Uganda"],"parks":["queen-elizabeth","murchison"],"photos":[],"in_use":false,"notes":null,"sort":230},{"id":"oribi","name":"Oribi","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"antelope","countries":["Rwanda","Uganda"],"parks":["akagera","murchison"],"photos":[],"in_use":false,"notes":null,"sort":240},{"id":"bushbuck","name":"Bushbuck","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"antelope","countries":["Rwanda","Uganda","Tanzania"],"parks":["akagera","volcanoes","queen-elizabeth","mburo","ziwa","mahale"],"photos":[],"in_use":false,"notes":null,"sort":250},{"id":"duiker","name":"Duiker","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"antelope","countries":["Rwanda","Uganda"],"parks":["volcanoes","bwindi"],"photos":[],"in_use":false,"notes":null,"sort":260},{"id":"dikdik","name":"Dik-dik","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"antelope","countries":["Kenya"],"parks":["samburu","tsavo"],"photos":[],"in_use":false,"notes":null,"sort":270},{"id":"gerenuk","name":"Gerenuk","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"antelope","countries":["Kenya"],"parks":["samburu","tsavo"],"photos":[],"in_use":false,"notes":null,"sort":280},{"id":"oryx","name":"Oryx","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":2,"icon":"antelope","countries":["Kenya","Tanzania"],"parks":["samburu","tsavo","olpejeta","tarangire"],"photos":[],"in_use":false,"notes":null,"sort":290},{"id":"lesser-kudu","name":"Lesser kudu","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"antelope","countries":["Kenya","Tanzania"],"parks":["tsavo","tarangire"],"photos":[],"in_use":false,"notes":null,"sort":300},{"id":"greater-kudu","name":"Greater kudu","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"antelope","countries":["Tanzania"],"parks":["ruaha"],"photos":[],"in_use":false,"notes":null,"sort":310},{"id":"sable","name":"Sable antelope","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"antelope","countries":["Tanzania"],"parks":["ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":320},{"id":"roan","name":"Roan antelope","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"antelope","countries":["Rwanda","Tanzania"],"parks":["akagera","ruaha"],"photos":[],"in_use":false,"notes":null,"sort":330},{"id":"warthog","name":"Warthog","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":1,"icon":"pig","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","murchison","mburo","mara","amboseli","nakuru","serengeti","ngorongoro","tarangire","manyara"],"photos":[],"in_use":false,"notes":null,"sort":340},{"id":"forest-hog","name":"Giant forest hog","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"pig","countries":["Uganda"],"parks":["queen-elizabeth"],"photos":[],"in_use":false,"notes":null,"sort":350},{"id":"bushpig","name":"Bushpig","scientific_name":null,"grp":"grazers","group_folder":"03-grazers-and-antelope","rarity":3,"icon":"pig","countries":["Uganda"],"parks":["kibale"],"photos":[],"in_use":false,"notes":null,"sort":360},{"id":"hyena","name":"Spotted hyena","scientific_name":null,"grp":"hunters","group_folder":"04-hunters-and-small-carnivores","rarity":2,"icon":"dog","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","volcanoes","queen-elizabeth","murchison","mburo","kidepo","mara","amboseli","nairobi","nakuru","samburu","tsavo","olpejeta","serengeti","ngorongoro","tarangire","ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":370},{"id":"jackal","name":"Jackal","scientific_name":null,"grp":"hunters","group_folder":"04-hunters-and-small-carnivores","rarity":1,"icon":"dog","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","mburo","kidepo","mara","amboseli","samburu","serengeti","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":380},{"id":"batear","name":"Bat-eared fox","scientific_name":null,"grp":"hunters","group_folder":"04-hunters-and-small-carnivores","rarity":2,"icon":"dog","countries":["Kenya","Tanzania"],"parks":["mara","serengeti"],"photos":[],"in_use":false,"notes":null,"sort":390},{"id":"wilddog","name":"African wild dog","scientific_name":null,"grp":"hunters","group_folder":"04-hunters-and-small-carnivores","rarity":3,"icon":"dog","countries":["Kenya","Tanzania"],"parks":["mara","serengeti","ruaha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":400},{"id":"baboon","name":"Olive baboon","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":1,"icon":"monkey","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","nyungwe","bwindi","queen-elizabeth","murchison","kibale","mburo","ziwa","mara","amboseli","nairobi","nakuru","samburu","tsavo","naivasha","serengeti","manyara","nyerere","mahale"],"photos":[],"in_use":false,"notes":null,"sort":410},{"id":"vervet","name":"Vervet monkey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":1,"icon":"monkey","countries":["Rwanda","Uganda","Kenya"],"parks":["akagera","mburo","amboseli","nakuru"],"photos":[],"in_use":false,"notes":null,"sort":420},{"id":"blue-monkey","name":"Blue monkey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":1,"icon":"monkey","countries":["Rwanda","Uganda","Tanzania"],"parks":["nyungwe","bwindi","kibale","manyara"],"photos":[],"in_use":false,"notes":null,"sort":430},{"id":"redtail","name":"Red-tailed monkey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":1,"icon":"monkey","countries":["Rwanda","Uganda"],"parks":["nyungwe","bwindi","queen-elizabeth","kibale"],"photos":[],"in_use":false,"notes":null,"sort":440},{"id":"lhoest","name":"L’Hoest’s monkey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":2,"icon":"monkey","countries":["Rwanda","Uganda"],"parks":["nyungwe","bwindi","kibale"],"photos":[],"in_use":false,"notes":null,"sort":450},{"id":"colobus","name":"Black-and-white colobus","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":1,"icon":"monkey","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["nyungwe","bwindi","queen-elizabeth","kibale","naivasha","mahale"],"photos":[],"in_use":false,"notes":null,"sort":460},{"id":"red-colobus","name":"Red colobus","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":2,"icon":"monkey","countries":["Uganda","Tanzania"],"parks":["kibale","mahale"],"photos":[],"in_use":false,"notes":null,"sort":470},{"id":"golden-monkey","name":"Golden monkey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":2,"icon":"monkey","countries":["Rwanda"],"parks":["volcanoes"],"photos":[],"in_use":false,"notes":null,"sort":480},{"id":"mangabey","name":"Grey-cheeked mangabey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":2,"icon":"monkey","countries":["Rwanda","Uganda"],"parks":["nyungwe","kibale"],"photos":[],"in_use":false,"notes":null,"sort":490},{"id":"patas","name":"Patas monkey","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":2,"icon":"monkey","countries":["Uganda"],"parks":["murchison"],"photos":[],"in_use":false,"notes":null,"sort":500},{"id":"gorilla","name":"Mountain gorilla","scientific_name":"Gorilla beringei beringei","grp":"primates","group_folder":"05-primates","rarity":2,"icon":"ape","countries":["Rwanda","Uganda","DR Congo"],"parks":["volcanoes","bwindi"],"photos":[{"file":"animals/gorilla-uganda.jpg","country":"Uganda","credit":"Kabani Safaris"}],"in_use":true,"notes":null,"sort":510},{"id":"chimp","name":"Chimpanzee","scientific_name":null,"grp":"primates","group_folder":"05-primates","rarity":2,"icon":"ape","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["nyungwe","queen-elizabeth","kibale","olpejeta","mahale"],"photos":[],"in_use":false,"notes":null,"sort":520},{"id":"ostrich","name":"Ostrich","scientific_name":null,"grp":"birds","group_folder":"08-birds-big-and-ground","rarity":1,"icon":"bigbird","countries":["Uganda","Kenya","Tanzania"],"parks":["kidepo","mara","amboseli","nairobi","samburu","tsavo","serengeti","ngorongoro","tarangire"],"photos":[],"in_use":false,"notes":null,"sort":530},{"id":"secretary","name":"Secretary bird","scientific_name":null,"grp":"birds","group_folder":"08-birds-big-and-ground","rarity":2,"icon":"bigbird","countries":["Uganda","Kenya","Tanzania"],"parks":["kidepo","mara","amboseli","serengeti","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":540},{"id":"kori","name":"Kori bustard","scientific_name":null,"grp":"birds","group_folder":"08-birds-big-and-ground","rarity":2,"icon":"bigbird","countries":["Uganda","Kenya","Tanzania"],"parks":["kidepo","mara","serengeti","ngorongoro","tarangire"],"photos":[],"in_use":false,"notes":null,"sort":550},{"id":"crane","name":"Grey crowned crane","scientific_name":null,"grp":"birds","group_folder":"10-water-birds","rarity":1,"icon":"bigbird","countries":["Rwanda","Kenya","Tanzania"],"parks":["akagera","amboseli","nairobi","ngorongoro"],"photos":[],"in_use":false,"notes":null,"sort":560},{"id":"shoebill","name":"Shoebill","scientific_name":null,"grp":"birds","group_folder":"10-water-birds","rarity":3,"icon":"bigbird","countries":["Rwanda","Uganda"],"parks":["akagera","murchison","ziwa"],"photos":[],"in_use":false,"notes":null,"sort":570},{"id":"saddlebill","name":"Saddle-billed stork","scientific_name":null,"grp":"birds","group_folder":"10-water-birds","rarity":2,"icon":"bigbird","countries":["Rwanda","Uganda"],"parks":["akagera","murchison"],"photos":[],"in_use":false,"notes":null,"sort":580},{"id":"flamingo","name":"Flamingo","scientific_name":null,"grp":"birds","group_folder":"10-water-birds","rarity":1,"icon":"bigbird","countries":["Kenya","Tanzania"],"parks":["nakuru","ngorongoro","manyara"],"photos":[],"in_use":false,"notes":null,"sort":590},{"id":"fisheagle","name":"African fish eagle","scientific_name":null,"grp":"birds","group_folder":"09-birds-of-prey","rarity":1,"icon":"bird","countries":["Rwanda","Uganda","Kenya","Tanzania"],"parks":["akagera","queen-elizabeth","murchison","naivasha","nyerere"],"photos":[],"in_use":false,"notes":null,"sort":600},{"id":"roller","name":"Lilac-breasted roller","scientific_name":null,"grp":"birds","group_folder":"11-birds-colourful-and-small","rarity":1,"icon":"bird","countries":["Uganda","Kenya","Tanzania"],"parks":["kidepo","mara","serengeti"],"photos":[],"in_use":false,"notes":null,"sort":610},{"id":"turaco","name":"Great blue turaco","scientific_name":null,"grp":"birds","group_folder":"11-birds-colourful-and-small","rarity":2,"icon":"bird","countries":["Rwanda","Uganda"],"parks":["nyungwe","bwindi","kibale"],"photos":[],"in_use":false,"notes":null,"sort":620},{"id":"hornbill","name":"Hornbill","scientific_name":null,"grp":"birds","group_folder":"11-birds-colourful-and-small","rarity":1,"icon":"bird","countries":["Uganda"],"parks":["kibale"],"photos":[],"in_use":false,"notes":null,"sort":630},{"id":"pelican","name":"Pelican","scientific_name":null,"grp":"birds","group_folder":"10-water-birds","rarity":1,"icon":"bigbird","countries":["Uganda","Kenya","Tanzania"],"parks":["queen-elizabeth","amboseli","nakuru","naivasha","manyara"],"photos":[],"in_use":false,"notes":null,"sort":640},{"id":"vulture","name":"Vultures","scientific_name":null,"grp":"birds","group_folder":"09-birds-of-prey","rarity":1,"icon":"bird","countries":["Kenya","Tanzania"],"parks":["mara","samburu","serengeti"],"photos":[],"in_use":false,"notes":null,"sort":650},{"id":"lovebird","name":"Yellow-collared lovebird","scientific_name":null,"grp":"birds","group_folder":"11-birds-colourful-and-small","rarity":2,"icon":"bird","countries":["Tanzania"],"parks":["tarangire"],"photos":[],"in_use":false,"notes":null,"sort":660},{"id":"python","name":"Rock python","scientific_name":null,"grp":"water","group_folder":"07-water-and-reptiles","rarity":3,"icon":"snake","countries":["Tanzania"],"parks":["tarangire"],"photos":[],"in_use":false,"notes":null,"sort":670}],
      receipt_log: [],
      admin_settings: [{ id: 'objective-' + new Date().getFullYear(), data: { trips: 6, revenue: 40000 } }],
      admin_todos: [
        td('demo-1', 'Send the lawyer the privacy notice', 'Sample to-do. Red means top priority.', 'mine', 1, 1, 'contract'),
        td('demo-2', 'Look at the new Payments page', 'Sample to-do.', 'mine', 2, 2, 'info'),
        td('demo-3', 'Write the Kenya destination page', 'Sample to-do.', 'build', 3, 3, 'build'),
        td('demo-4', 'Chat between client and admin', 'Sample to-do. Later.', 'later', 4, 4, 'meeting')
      ]
    };
  }
  function load() {
    if (db) return db;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.trips) { db = seed(); save(); }
    else { var fresh = null; Object.keys(fresh = seed()).forEach(function (k) { if (!db[k]) { db[k] = fresh[k]; save(); } }); }
    return db;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function pk(t) { return t === 'trip_progress' ? 'trip_id' : t === 'admins' ? 'email' : t === 'guide_access' ? 'guide_id' : 'id'; }

  /* sign-in memory: the portal treats the demo visitor as signed in for 30 days, always */
  try { localStorage.setItem('kabani_portal_last_active', String(Date.now())); localStorage.setItem('kabani_portal_keep', '1'); } catch (e) {}

  function builder(table, mode, payload) {
    var filters = [], single = false, b = {};
    function run() {
      var rows = load()[table]; if (guideMail && /^(trips|trip_progress|guides|trip_costs|cost_items|admin_todos|admin_settings|guide_access)$/.test(table)) return { data: mode === 'select' ? (single ? null : []) : null, error: mode === 'select' ? null : { message: 'Not allowed' } };
      if (!rows) return { data: null, error: { message: 'Unknown table ' + table } };
      var key = pk(table);
      function hit(r) { return filters.every(function (f) { return String(r[f[0]]) === String(f[1]); }); }
      if (mode === 'select') {
        var seen = rows;
        /* like supabase/guide-documents.sql: a guide sees only their own agreements and files */
        if (guideMail && /^guide_document/.test(table)) {
          var own = {}; db.guide_documents.forEach(function (d) { if (d.guide_email === guideMail) own[d.id] = 1; });
          seen = rows.filter(function (r) { return own[table === 'guide_documents' ? r.id : r.document_id]; });
        }
        var out = clone(seen.filter(hit));
        return single ? { data: out[0] || null, error: null } : { data: out, error: null };
      }
      if (mode === 'upsert' || mode === 'insert') {
        [].concat(payload).forEach(function (row) {
          row = clone(row); var i = -1;
          rows.forEach(function (r, n) { if (String(r[key]) === String(row[key])) i = n; });
          row.updated_at = new Date().toISOString();
          /* what the real database fills in by itself */
          if (table === 'guide_documents' && !row.created_at) row.created_at = row.updated_at;
          if (table === 'guide_access') { row.created_at = row.created_at || row.updated_at; row.last_used_at = null; }
          if (table === 'guide_document_files') { row.id = 'f-' + Math.random().toString(36).slice(2, 9); row.uploaded_by = session.user.email; row.uploaded_at = row.updated_at; }
          if (i >= 0) rows[i] = Object.assign(rows[i], row); else rows.push(row);
        });
        save(); return { data: null, error: null };
      }
      if (mode === 'update') { rows.filter(hit).forEach(function (r) { Object.assign(r, clone(payload)); }); save(); return { data: null, error: null }; }
      if (mode === 'delete') {
        db[table] = rows.filter(function (r) { return !hit(r); });
        if (table === 'guide_documents') { var goneDocs = {}; rows.filter(hit).forEach(function (r) { goneDocs[r.id] = 1; }); db.guide_document_files = db.guide_document_files.filter(function (f) { return !goneDocs[f.document_id]; }); }
        if (table === 'guides') { var goneG = {}; rows.filter(hit).forEach(function (r) { goneG[r.id] = 1; }); db.guide_access = (db.guide_access || []).filter(function (a) { return !goneG[a.guide_id]; }); }
        if (table === 'trips') { var gone = {}; rows.filter(hit).forEach(function (r) { gone[r.id] = 1; }); db.trip_costs = db.trip_costs.filter(function (c) { return !gone[c.trip_id]; }); db.trip_progress = db.trip_progress.filter(function (p) { return !gone[p.trip_id]; }); }
        save(); return { data: null, error: null };
      }
      return { data: null, error: null };
    }
    b.eq = function (c, v) { filters.push([c, v]); return b; };
    b.select = function () { return b; }; b.order = function () { return b; }; b.limit = function () { return b; }; b.in = function () { return b; };
    b.maybeSingle = function () { single = true; return b; }; b.single = function () { single = true; return b; };
    b.then = function (ok, bad) { return Promise.resolve().then(run).then(ok, bad); };
    b.catch = function (bad) { return b.then(null, bad); };
    return b;
  }


  /* the same rules as supabase/guide-portal.sql: a guide gets a trimmed copy and can only tick bookings and tasks */
  function guideRpc(name, a) {
    var d = load(), mine = d.guides.filter(function (g) { return (String(((g.data || {}).contact || {}).email || '').trim().toLowerCase() || ('guide-' + String(g.id).toLowerCase() + '@guides.kabanisafaris.com')) === guideMail; }).map(function (g) { return g.id; });
    function ownTrips() { return d.trips.filter(function (t) { return t.data.guide && mine.indexOf(t.data.guide.guideId) >= 0; }); }
    if (name === 'guide_trips') {
      return { error: null, data: ownTrips().map(function (t) {
        var x = t.data, g = x.guide || {}, sh = g.share === true, p = (d.trip_progress.filter(function (r) { return r.trip_id === t.id; })[0] || {}).state || {}, o = {};
        ['code', 'title', 'start', 'clientName', 'firstName', 'travellers', 'countries', 'countryList', 'contact', 'guideTasks', 'guideUpdates'].forEach(function (k) { if (x[k] != null) o[k] = clone(x[k]); });
        o.id = t.id; o.guide = { guideId: g.guideId, name: g.name, share: g.share };
        if (sh) { o.email = t.client_email; if (x.phone) o.phone = x.phone; }
        o.days = (x.days || []).map(function (y) { return { place: y.place, title: y.title, desc: y.desc, stay: y.stay, meals: y.meals }; });
        o.bookings = (x.bookings || []).map(function (b) { return { id: b.id, name: b.name, detail: b.detail, status: b.status, kind: b.kind }; });
        var info = clone(p.__info || {}); if (!sh) delete info.whatsapp;
        return { id: t.id, data: o, state: { __bk: clone(p.__bk || {}), __gt: clone(p.__gt || {}), __info: info } };
      }) };
    }
    var t = ownTrips().filter(function (r) { return r.id === a.p_trip_id; })[0];
    if (!t || (a.p_kind !== 'bk' && a.p_kind !== 'gt') || !a.p_key) return { data: null, error: { message: 'Not allowed', code: '42501' } };
    var known = a.p_kind === 'bk' ? (t.data.bookings || []).some(function (b) { return (b.id || b.name) === a.p_key; }) : (Array.isArray(t.data.guideTasks) ? t.data.guideTasks.some(function (k) { return k.id === a.p_key; }) : /^d[0-9]{1,2}$/.test(a.p_key));
    if (!known) return { data: null, error: { message: 'Not allowed', code: '42501' } };
    var row = d.trip_progress.filter(function (r) { return r.trip_id === t.id; })[0];
    if (!row) { row = { trip_id: t.id, state: {} }; d.trip_progress.push(row); }
    var f = a.p_kind === 'bk' ? '__bk' : '__gt'; row.state[f] = row.state[f] || {};
    if (a.p_on) row.state[f][a.p_key] = a.p_kind === 'bk' ? { at: new Date().toISOString() } : true; else delete row.state[f][a.p_key];
    save(); return { data: true, error: null };
  }
  var session = { user: { email: guideMail || 'demo@example.com' } };
  /* the demo version of functions/guide-login: same code rules, no server */
  function demoGuideLogin(code) {
    var n = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (n.length < 12 || n.length > 24) return Promise.resolve({ data: { ok: false, reason: 'invalid' }, error: null });
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode('guide-code:' + n)).then(function (buf) {
      var h = Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''), d = load();
      var acc = (d.guide_access || []).filter(function (a) { return a.code_hash === h; })[0];
      var g = acc && d.guides.filter(function (x) { return x.id === acc.guide_id; })[0], email = g && (String(((g.data || {}).contact || {}).email || '').trim().toLowerCase() || ('guide-' + String(g.id).toLowerCase() + '@guides.kabanisafaris.com'));
      if (!email) return { data: { ok: false, reason: 'invalid' }, error: null };
      acc.last_used_at = new Date().toISOString(); save();
      try { localStorage.setItem('kabani_demo_guide', email); } catch (e) {}
      guideMail = email; session.user.email = email;
      return { data: { ok: true, token_hash: 'demo', type: 'magiclink', email: email }, error: null };
    });
  }
  function client() {
    return {
      auth: {
        getSession: function () { return Promise.resolve({ data: { session: session } }); },
        signOut: function () { return Promise.resolve({ error: null }); },
        onAuthStateChange: function () { return { data: { subscription: { unsubscribe: function () {} } } }; },
        signInWithPassword: function () { return Promise.resolve({ data: { session: session }, error: null }); },
        signInWithOtp: function () { return Promise.resolve({ data: {}, error: null }); },
        verifyOtp: function () { return Promise.resolve({ data: { session: session }, error: null }); },
        updateUser: function () { return Promise.resolve({ data: {}, error: null }); }
      },
      rpc: function (name) {
        if (name === 'is_admin') return Promise.resolve({ data: !guideMail, error: null });
        if (name === 'notify_guide_contract') {
          var want = (arguments[1] || {}).p_document_id, nd = (db.guide_documents || []).filter(function (d) { return d.id === want; })[0];
          if (!nd) return Promise.resolve({ data: null, error: { message: 'Document not found' } });
          var ng = (db.guides || []).filter(function (g) { return g.id === nd.guide_id; })[0], nm = ng && ng.data && ng.data.contact && ng.data.contact.email;
          if (!nm) return Promise.resolve({ data: { status: 'no_email' }, error: null });
          nd.notified_at = new Date().toISOString(); save();
          return Promise.resolve({ data: { status: 'queued', to: String(nm).toLowerCase() }, error: null });
        }
        if (name === 'guide_trips' || name === 'guide_tick') return Promise.resolve(guideRpc(name, arguments[1] || {}));
        return Promise.resolve({ data: null, error: { message: 'Demo mode: no emails are sent from here.' } });
      },
      from: function (t) {
        return {
          select: function () { return builder(t, 'select'); },
          upsert: function (r) { return builder(t, 'upsert', r); },
          insert: function (r) { return builder(t, 'insert', r); },
          update: function (r) { return builder(t, 'update', r); },
          delete: function () { return builder(t, 'delete'); }
        };
      },
      functions: { invoke: function (name, o) { if (name === 'guide-login') return demoGuideLogin(((o || {}).body || {}).code); return Promise.resolve({ data: null, error: { message: 'Demo mode: translation is not available here.' } }); } },
      storage: { from: function () {
        return {
          createSignedUrls: function () { return Promise.resolve({ data: [], error: null }); },
          createSignedUrl: function (path) { var u = (load().files || {})[path]; return Promise.resolve({ data: u ? { signedUrl: u } : null, error: null }); },
          /* files live in this browser only, so the demo takes small ones */
          upload: function (path, file) {
            if (file.size > 1500000) return Promise.resolve({ data: null, error: { message: 'Demo mode: choose a file under 1.5 MB.' } });
            return new Promise(function (done) {
              var rd = new FileReader();
              rd.onload = function () {
                load().files = load().files || {}; db.files[path] = rd.result;
                try { localStorage.setItem(KEY, JSON.stringify(db)); done({ data: { path: path }, error: null }); }
                catch (e) { delete db.files[path]; done({ data: null, error: { message: 'Demo mode: this browser is full. Use ?demo-reset.' } }); }
              };
              rd.readAsDataURL(file);
            });
          },
          remove: function (paths) { paths.forEach(function (p) { delete (load().files || {})[p]; }); save(); return Promise.resolve({ data: [], error: null }); }
        };
      } }
    };
  }
  window.supabase = { createClient: client };
})();
