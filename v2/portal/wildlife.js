/* Kabani Safaris client portal: animal checklist.
   The client ticks the animals they saw, park by park. Parks come from the trip itinerary (a day that mentions a park puts it on the list),
   the client can add any other park. Saved with the client's other ticks in trip_progress.state.wild (no database change needed):
     wild = { seen: { parkId: { speciesId: dayNumber|0 } }, extra: [parkId], custom: { parkId: [ { id, name } ] } }
   Animal lists are a field guide for the parks, not a promise: nobody sees everything on one trip. Rafael checks and edits the lists below. */
(function () {
  /* ---------- animals: id, name, group, how easy (1 common, 2 uncommon, 3 lucky find) ---------- */
  var S = {};
  function sp(id, name, ic, grp, rare) { S[id] = { id: id, name: name, ic: ic, grp: grp, rare: rare || 1 }; }
  // big five
  sp('lion', 'Lion', 'lion', 'cats', 1); sp('leopard', 'Leopard', 'spot', 'cats', 3); sp('cheetah', 'Cheetah', 'spot', 'cats', 2); sp('serval', 'Serval', 'spot', 'cats', 3);
  sp('elephant', 'African elephant', 'elephant', 'big', 1); sp('forest-elephant', 'Forest elephant', 'elephant', 'big', 3);
  sp('buffalo', 'African buffalo', 'buffalo', 'big', 1); sp('black-rhino', 'Black rhino', 'rhino', 'big', 3); sp('white-rhino', 'White rhino', 'rhino', 'big', 2);
  sp('hippo', 'Hippo', 'hippo', 'water', 1); sp('crocodile', 'Nile crocodile', 'croc', 'water', 1);
  sp('giraffe', 'Giraffe', 'giraffe', 'grazers', 1); sp('zebra', 'Plains zebra', 'zebra', 'grazers', 1); sp('grevys-zebra', 'Grevy’s zebra', 'zebra', 'grazers', 2);
  sp('wildebeest', 'Wildebeest', 'antelope', 'grazers', 1); sp('thomsons', 'Thomson’s gazelle', 'antelope', 'grazers', 1); sp('grants', 'Grant’s gazelle', 'antelope', 'grazers', 1);
  sp('impala', 'Impala', 'antelope', 'grazers', 1); sp('topi', 'Topi', 'antelope', 'grazers', 1); sp('hartebeest', 'Hartebeest', 'antelope', 'grazers', 1);
  sp('eland', 'Eland', 'antelope', 'grazers', 2); sp('waterbuck', 'Waterbuck', 'antelope', 'grazers', 1); sp('kob', 'Uganda kob', 'antelope', 'grazers', 1);
  sp('oribi', 'Oribi', 'antelope', 'grazers', 2); sp('bushbuck', 'Bushbuck', 'antelope', 'grazers', 2); sp('duiker', 'Duiker', 'antelope', 'grazers', 3);
  sp('dikdik', 'Dik-dik', 'antelope', 'grazers', 2); sp('gerenuk', 'Gerenuk', 'antelope', 'grazers', 2); sp('oryx', 'Oryx', 'antelope', 'grazers', 2);
  sp('lesser-kudu', 'Lesser kudu', 'antelope', 'grazers', 3); sp('greater-kudu', 'Greater kudu', 'antelope', 'grazers', 3); sp('sable', 'Sable antelope', 'antelope', 'grazers', 3); sp('roan', 'Roan antelope', 'antelope', 'grazers', 3);
  sp('warthog', 'Warthog', 'pig', 'grazers', 1); sp('forest-hog', 'Giant forest hog', 'pig', 'grazers', 3); sp('bushpig', 'Bushpig', 'pig', 'grazers', 3);
  sp('hyena', 'Spotted hyena', 'dog', 'hunters', 2); sp('jackal', 'Jackal', 'dog', 'hunters', 1); sp('batear', 'Bat-eared fox', 'dog', 'hunters', 2); sp('wilddog', 'African wild dog', 'dog', 'hunters', 3);
  sp('baboon', 'Olive baboon', 'monkey', 'primates', 1); sp('vervet', 'Vervet monkey', 'monkey', 'primates', 1); sp('blue-monkey', 'Blue monkey', 'monkey', 'primates', 1);
  sp('redtail', 'Red-tailed monkey', 'monkey', 'primates', 1); sp('lhoest', 'L’Hoest’s monkey', 'monkey', 'primates', 2); sp('colobus', 'Black-and-white colobus', 'monkey', 'primates', 1);
  sp('red-colobus', 'Red colobus', 'monkey', 'primates', 2); sp('golden-monkey', 'Golden monkey', 'monkey', 'primates', 2); sp('mangabey', 'Grey-cheeked mangabey', 'monkey', 'primates', 2);
  sp('patas', 'Patas monkey', 'monkey', 'primates', 2);
  sp('gorilla', 'Mountain gorilla', 'ape', 'primates', 2); sp('chimp', 'Chimpanzee', 'ape', 'primates', 2);
  sp('ostrich', 'Ostrich', 'bigbird', 'birds', 1); sp('secretary', 'Secretary bird', 'bigbird', 'birds', 2); sp('kori', 'Kori bustard', 'bigbird', 'birds', 2); sp('crane', 'Grey crowned crane', 'bigbird', 'birds', 1);
  sp('shoebill', 'Shoebill', 'bigbird', 'birds', 3); sp('saddlebill', 'Saddle-billed stork', 'bigbird', 'birds', 2); sp('flamingo', 'Flamingo', 'bigbird', 'birds', 1);
  sp('fisheagle', 'African fish eagle', 'bird', 'birds', 1); sp('roller', 'Lilac-breasted roller', 'bird', 'birds', 1); sp('turaco', 'Great blue turaco', 'bird', 'birds', 2);
  sp('hornbill', 'Hornbill', 'bird', 'birds', 1); sp('pelican', 'Pelican', 'bigbird', 'birds', 1); sp('vulture', 'Vultures', 'bird', 'birds', 1); sp('lovebird', 'Yellow-collared lovebird', 'bird', 'birds', 2);
  sp('python', 'Rock python', 'snake', 'water', 3);

  /* ---------- parks: id, name, country, words that find it in the itinerary, animals ---------- */
  var P = [];
  function pk(id, name, country, words, list) { P.push({ id: id, name: name, country: country, words: words, list: list.split(' ') }); }
  // Rwanda
  pk('akagera', 'Akagera National Park', 'Rwanda', ['akagera'], 'lion elephant black-rhino buffalo giraffe zebra hippo crocodile leopard impala topi eland waterbuck roan warthog hyena jackal bushbuck oribi baboon vervet shoebill fisheagle crane saddlebill');
  pk('volcanoes', 'Volcanoes National Park', 'Rwanda', ['volcanoes', 'musanze', 'ruhengeri', 'kinigi', 'virunga'], 'gorilla golden-monkey buffalo bushbuck duiker hyena');
  pk('nyungwe', 'Nyungwe Forest National Park', 'Rwanda', ['nyungwe'], 'chimp colobus lhoest blue-monkey mangabey redtail baboon turaco');
  // Uganda
  pk('bwindi', 'Bwindi Impenetrable National Park', 'Uganda', ['bwindi', 'buhoma', 'rushaga', 'ruhija', 'nkuringo'], 'gorilla lhoest blue-monkey colobus redtail baboon forest-elephant duiker turaco');
  pk('queen-elizabeth', 'Queen Elizabeth National Park', 'Uganda', ['queen elizabeth', 'mweya', 'kasenyi', 'ishasha', 'kazinga'], 'lion leopard elephant buffalo hippo kob topi waterbuck warthog forest-hog chimp baboon colobus redtail hyena crocodile fisheagle pelican bushbuck jackal');
  pk('murchison', 'Murchison Falls National Park', 'Uganda', ['murchison', 'paraa', 'kabalega'], 'elephant giraffe lion leopard buffalo hippo crocodile kob hartebeest oribi waterbuck warthog shoebill baboon patas fisheagle saddlebill hyena');
  pk('kibale', 'Kibale National Park', 'Uganda', ['kibale', 'fort portal', 'kanyanchu'], 'chimp red-colobus colobus lhoest redtail blue-monkey mangabey baboon forest-elephant bushpig turaco hornbill');
  pk('mburo', 'Lake Mburo National Park', 'Uganda', ['mburo'], 'zebra impala eland topi waterbuck buffalo hippo warthog bushbuck leopard hyena crocodile baboon vervet jackal');
  pk('kidepo', 'Kidepo Valley National Park', 'Uganda', ['kidepo'], 'lion leopard cheetah elephant giraffe buffalo zebra hartebeest ostrich jackal hyena kori secretary roller');
  pk('ziwa', 'Ziwa Rhino Sanctuary', 'Uganda', ['ziwa', 'nakasongola'], 'white-rhino bushbuck waterbuck baboon shoebill');
  // Kenya
  pk('mara', 'Maasai Mara National Reserve', 'Kenya', ['maasai mara', 'masai mara', 'mara '], 'lion leopard cheetah elephant black-rhino buffalo hippo crocodile giraffe zebra wildebeest thomsons grants impala topi hartebeest eland waterbuck warthog hyena jackal batear wilddog baboon ostrich secretary kori roller vulture');
  pk('amboseli', 'Amboseli National Park', 'Kenya', ['amboseli'], 'elephant lion cheetah leopard buffalo hippo giraffe zebra wildebeest thomsons grants impala eland hyena jackal warthog vervet baboon ostrich secretary crane pelican');
  pk('nairobi', 'Nairobi National Park', 'Kenya', ['nairobi national', 'nairobi np'], 'lion black-rhino white-rhino giraffe buffalo zebra cheetah leopard hippo crocodile wildebeest eland hartebeest impala thomsons ostrich hyena baboon crane');
  pk('nakuru', 'Lake Nakuru National Park', 'Kenya', ['nakuru'], 'white-rhino black-rhino giraffe lion leopard buffalo hippo waterbuck impala warthog baboon vervet flamingo pelican hyena');
  pk('samburu', 'Samburu National Reserve', 'Kenya', ['samburu', 'buffalo springs', 'shaba'], 'grevys-zebra giraffe oryx gerenuk ostrich elephant lion leopard cheetah crocodile dikdik baboon hyena jackal vulture');
  pk('tsavo', 'Tsavo East and West', 'Kenya', ['tsavo', 'mzima'], 'elephant lion leopard buffalo hippo crocodile giraffe zebra gerenuk lesser-kudu oryx dikdik hyena baboon ostrich');
  pk('naivasha', 'Lake Naivasha and Hell’s Gate', 'Kenya', ['naivasha', 'hell’s gate', "hell's gate", 'crescent island'], 'hippo giraffe zebra buffalo wildebeest impala waterbuck baboon thomsons fisheagle pelican colobus');
  pk('olpejeta', 'Ol Pejeta Conservancy', 'Kenya', ['ol pejeta', 'laikipia'], 'white-rhino black-rhino chimp lion leopard cheetah elephant giraffe grevys-zebra zebra buffalo hartebeest oryx hyena');
  // Tanzania
  pk('serengeti', 'Serengeti National Park', 'Tanzania', ['serengeti'], 'lion leopard cheetah elephant black-rhino buffalo hippo crocodile giraffe zebra wildebeest thomsons grants impala topi hartebeest eland waterbuck warthog hyena jackal batear serval wilddog baboon ostrich secretary kori roller vulture');
  pk('ngorongoro', 'Ngorongoro Crater', 'Tanzania', ['ngorongoro'], 'lion black-rhino elephant buffalo hippo hyena jackal cheetah leopard serval zebra wildebeest thomsons grants eland warthog flamingo ostrich kori secretary crane');
  pk('tarangire', 'Tarangire National Park', 'Tanzania', ['tarangire'], 'elephant lion leopard cheetah buffalo giraffe zebra wildebeest impala eland oryx lesser-kudu waterbuck warthog hyena python ostrich kori lovebird');
  pk('manyara', 'Lake Manyara National Park', 'Tanzania', ['manyara'], 'elephant lion buffalo hippo giraffe zebra wildebeest blue-monkey baboon impala waterbuck warthog flamingo pelican');
  pk('ruaha', 'Ruaha National Park', 'Tanzania', ['ruaha'], 'lion elephant leopard wilddog cheetah buffalo giraffe zebra hippo crocodile greater-kudu sable roan impala hyena');
  pk('nyerere', 'Nyerere (Selous) National Park', 'Tanzania', ['nyerere', 'selous'], 'wilddog hippo crocodile elephant buffalo lion giraffe zebra wildebeest sable impala hyena baboon fisheagle');
  pk('mahale', 'Mahale Mountains and Gombe', 'Tanzania', ['mahale', 'gombe'], 'chimp baboon colobus red-colobus bushbuck');
  var CO = ['Rwanda', 'Uganda', 'Kenya', 'Tanzania'];
  /* categories: the same twelve groups as the animal-images folders (01 to 12), so the checklist reads like the folders */
  var CATS = { '01': 'Big cats', '02': 'Big animals', '03': 'Grazers and antelope', '04': 'Hunters and small carnivores', '05': 'Primates', '06': 'Small mammals', '07': 'Water and reptiles', '08': 'Big and ground birds', '09': 'Birds of prey', '10': 'Water birds', '11': 'Colourful and small birds', '12': 'Coast and ocean', '13': 'Other', '99': 'Added by you' };
  var GRPCAT = { cats: '01', big: '02', grazers: '03', hunters: '04', primates: '05', small: '06', water: '07', birds: '08', coast: '12', other: '13' };
  var CATOF = {"lion":"01","leopard":"01","cheetah":"01","serval":"01","elephant":"02","forest-elephant":"02","buffalo":"02","black-rhino":"02","white-rhino":"02","hippo":"07","crocodile":"07","giraffe":"03","zebra":"03","grevys-zebra":"03","wildebeest":"03","thomsons":"03","grants":"03","impala":"03","topi":"03","hartebeest":"03","eland":"03","waterbuck":"03","kob":"03","oribi":"03","bushbuck":"03","duiker":"03","dikdik":"03","gerenuk":"03","oryx":"03","lesser-kudu":"03","greater-kudu":"03","sable":"03","roan":"03","warthog":"03","forest-hog":"03","bushpig":"03","hyena":"04","jackal":"04","batear":"04","wilddog":"04","baboon":"05","vervet":"05","blue-monkey":"05","redtail":"05","lhoest":"05","colobus":"05","red-colobus":"05","golden-monkey":"05","mangabey":"05","patas":"05","gorilla":"05","chimp":"05","ostrich":"08","secretary":"08","kori":"08","crane":"10","shoebill":"10","saddlebill":"10","flamingo":"10","fisheagle":"09","roller":"11","turaco":"11","hornbill":"11","pelican":"10","vulture":"09","lovebird":"11","python":"07"};
  function catOf(a) { return a.custom ? '99' : (a.cat && CATS[a.cat] ? a.cat : CATOF[a.id] || GRPCAT[a.grp] || '13'); }
  var PID = {}; P.forEach(function (p) { PID[p.id] = p; });

  /* ---------- the Animal Checklist database (table animal_checklist, see supabase/animal-checklist.sql) ----------
     An animal with in_use = true is taken from the database: its name, how easy it is, the countries it lives in, the parks it is listed in and its photos.
     Every other animal keeps coming from the built-in lists above until it has been moved over. If the table is missing or empty nothing changes. */
  var dbLoad = null;
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function applyDb(rows) {
    var haveParks = {}; P.forEach(function (p) { haveParks[p.country] = true; });
    rows.forEach(function (r) {
      var old = S[r.id] || {}, wantParks = r.parks || [];
      S[r.id] = { id: r.id, name: r.name || old.name, ic: r.icon || old.ic || 'spot', grp: r.grp || old.grp || 'other', cat: String(r.group_folder || '').slice(0, 2), rare: r.rarity || old.rare || 1, photos: r.photos || [], sci: r.scientific_name || '' };
      // availability follows the COUNTRIES in the database: a client whose trip visits a country where the animal lives gets it in every park of that country
      // (the old "parks" column can still add it to one more park). Where the database does not have the country, the animal is dropped from that park.
      P.forEach(function (p) {
        if (p.pseudo) return;
        var at = p.list.indexOf(r.id), want = (r.countries || []).indexOf(p.country) >= 0 || wantParks.indexOf(p.id) >= 0;
        if (want && at < 0) p.list.push(r.id); else if (!want && at >= 0) p.list.splice(at, 1);
      });
      // a country with no park list of its own (Namibia, Botswana ...) gets one "all parks" list, so a trip there still gets a checklist
      (r.countries || []).forEach(function (c) {
        if (haveParks[c]) return;
        var id = 'c-' + slug(c), p = PID[id];
        if (!p) { p = { id: id, name: c + ' (all parks)', country: c, words: c === 'DR Congo' ? ['dr congo', 'democratic republic of the congo'] : [c.toLowerCase()], list: [], pseudo: true }; P.push(p); PID[id] = p; if (CO.indexOf(c) < 0) CO.push(c); }
        if (p.list.indexOf(r.id) < 0) p.list.push(r.id);
      });
    });
  }
  function loadDb() {
    if (dbLoad) return dbLoad;
    var q = null;
    try { q = (typeof sb !== 'undefined' && sb && sb.from) ? sb.from('animal_checklist').select('*').eq('in_use', true) : null; } catch (e) { q = null; }
    dbLoad = q ? Promise.resolve(q).then(function (r) { var rows = r && Array.isArray(r.data) ? r.data : []; applyDb(rows); return rows.length; }, function () { return 0; }) : Promise.resolve(0);
    return dbLoad;
  }

  /* ---------- drawn animal faces: 48 grid, one colour plus a detail colour (no emoji) ---------- */
  var D = function (a) { return 'class="d" ' + a; };
  var IC = {
    lion: '<circle cx="24" cy="25" r="21"/><circle cx="9" cy="9" r="5"/><circle cx="39" cy="9" r="5"/><circle cx="24" cy="27" r="13" ' + D('') + '/><circle cx="19" cy="24" r="1.7"/><circle cx="29" cy="24" r="1.7"/><path d="M21 29.5h6L24 33z"/><path d="M24 33v3M20.5 36.5q3.5 2.4 7 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    spot: '<circle cx="24" cy="27" r="16"/><path d="M9 20L8 7l11 7zM39 20l1-13-11 7z"/><circle cx="18" cy="24" r="2.2" ' + D('') + '/><circle cx="30" cy="24" r="2.2" ' + D('') + '/><path d="M21 30h6l-3 3.5z" ' + D('') + '/><circle cx="14" cy="32" r="1.2" ' + D('') + '/><circle cx="34" cy="32" r="1.2" ' + D('') + '/><circle cx="24" cy="16" r="1.2" ' + D('') + '/><circle cx="19" cy="17" r="1" ' + D('') + '/><circle cx="29" cy="17" r="1" ' + D('') + '/><path d="M24 33.5v3M21 37q3 2 6 0" fill="none" stroke="#fbf8f1" stroke-width="1.4" stroke-linecap="round"/>',
    elephant: '<circle cx="9" cy="22" r="11"/><circle cx="39" cy="22" r="11"/><circle cx="24" cy="21" r="13"/><path d="M20 28h8v10q0 6-5 6t-5-6h3q0 3 2 3t2-3V30h-5z"/><circle cx="19" cy="20" r="1.7" ' + D('') + '/><circle cx="29" cy="20" r="1.7" ' + D('') + '/><path d="M16.5 30q-4 5-3 9M31.5 30q4 5 3 9" fill="none" stroke="#fbf8f1" stroke-width="2.4" stroke-linecap="round"/>',
    rhino: '<path d="M24 4l4 15h-8z"/><ellipse cx="24" cy="29" rx="17" ry="14"/><circle cx="8" cy="15" r="4.5"/><circle cx="40" cy="15" r="4.5"/><circle cx="15" cy="25" r="1.7" ' + D('') + '/><circle cx="33" cy="25" r="1.7" ' + D('') + '/><ellipse cx="24" cy="35" rx="9" ry="5.5" ' + D('') + '/><circle cx="20.5" cy="35" r="1.3"/><circle cx="27.5" cy="35" r="1.3"/><path d="M22 24l2-5 2 5z" ' + D('') + '/>',
    buffalo: '<path d="M14 21C2 21 1 10 6 5M34 21c12 0 13-11 8-16" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/><ellipse cx="24" cy="29" rx="11" ry="14"/><ellipse cx="11" cy="24" rx="5.5" ry="3" transform="rotate(25 11 24)"/><ellipse cx="37" cy="24" rx="5.5" ry="3" transform="rotate(-25 37 24)"/><path d="M14 19q10-6 20 0v4H14z"/><circle cx="19" cy="26" r="1.6" ' + D('') + '/><circle cx="29" cy="26" r="1.6" ' + D('') + '/><ellipse cx="24" cy="37" rx="6.5" ry="4.5" ' + D('') + '/>',
    hippo: '<circle cx="12" cy="14" r="4"/><circle cx="36" cy="14" r="4"/><rect x="5" y="14" width="38" height="29" rx="14"/><circle cx="15" cy="19" r="4.2"/><circle cx="33" cy="19" r="4.2"/><circle cx="15" cy="19" r="1.5" ' + D('') + '/><circle cx="33" cy="19" r="1.5" ' + D('') + '/><ellipse cx="24" cy="33" rx="15" ry="9" ' + D('') + '/><circle cx="17.5" cy="31" r="1.6"/><circle cx="30.5" cy="31" r="1.6"/><path d="M14 37q10 5 20 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    croc: '<path d="M3 29q6-9 17-8l14-1q8-1 11 5l-3 6H8q-3 0-5-2z"/><path d="M8 33l2.4 3 2.4-3 2.4 3 2.4-3 2.4 3 2.4-3 2.4 3 2.4-3 2.4 3 2.4-3 2.4 3 2.4-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="22.4" r="3.2" ' + D('') + '/><circle cx="14" cy="22.4" r="1.2"/><circle cx="40" cy="25" r="1.1" ' + D('') + '/>',
    giraffe: '<path d="M18 11V4M30 11V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="3.8" r="2.1"/><circle cx="30" cy="3.8" r="2.1"/><ellipse cx="11" cy="16" rx="6" ry="3" transform="rotate(-20 11 16)"/><ellipse cx="37" cy="16" rx="6" ry="3" transform="rotate(20 37 16)"/><ellipse cx="24" cy="21" rx="9.5" ry="12"/><rect x="16" y="33" width="16" height="15" rx="4"/><ellipse cx="24" cy="30" rx="6.5" ry="5.5" ' + D('') + '/><circle cx="19" cy="18" r="1.7" ' + D('') + '/><circle cx="29" cy="18" r="1.7" ' + D('') + '/><circle cx="21" cy="29.5" r="1" /><circle cx="27" cy="29.5" r="1"/><circle cx="21" cy="40" r="2" ' + D('') + '/><circle cx="27.5" cy="43" r="2" ' + D('') + '/><circle cx="24" cy="12" r="1.2" ' + D('') + '/>',
    zebra: '<path d="M14 18L11 3l10 9zM34 18l3-15-10 9z"/><ellipse cx="24" cy="26" rx="12" ry="17"/><ellipse cx="24" cy="38" rx="8" ry="7" ' + D('') + '/><path d="M13 14l8 5M12 22l9 4M13 30l7 3M35 14l-8 5M36 22l-9 4M35 30l-7 3M24 8v9" stroke="#fbf8f1" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="19" cy="26" r="1.5"/><circle cx="29" cy="26" r="1.5"/><circle cx="21" cy="39" r="1.1"/><circle cx="27" cy="39" r="1.1"/>',
    antelope: '<path d="M18 19C9 14 15 8 11 1M30 19c9-5 3-11 7-18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><ellipse cx="10" cy="25" rx="6" ry="3" transform="rotate(25 10 25)"/><ellipse cx="38" cy="25" rx="6" ry="3" transform="rotate(-25 38 25)"/><path d="M15 22q9-6 18 0l-3 20q-6 5-12 0z"/><circle cx="19.5" cy="27" r="1.7" ' + D('') + '/><circle cx="28.5" cy="27" r="1.7" ' + D('') + '/><path d="M20 36q4 4 8 0l-1 4q-3 2-6 0z" ' + D('') + '/>',
    pig: '<path d="M10 20L7 8l8 5zM38 20l3-12-8 5z"/><circle cx="24" cy="26" r="15"/><path d="M10 38q-5-2-4-8M38 38q5-2 4-8" fill="none" stroke="#fbf8f1" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="24" cy="32" rx="8" ry="6" ' + D('') + '/><circle cx="21" cy="32" r="1.3"/><circle cx="27" cy="32" r="1.3"/><circle cx="17" cy="23" r="1.6" ' + D('') + '/><circle cx="31" cy="23" r="1.6" ' + D('') + '/><circle cx="14.5" cy="29" r="1.6" ' + D('') + '/><circle cx="33.5" cy="29" r="1.6" ' + D('') + '/>',
    dog: '<path d="M7 4l12 13-9 9zM41 4L29 17l9 9z"/><path d="M10 20q14-8 28 0l-4 18q-10 9-20 0z"/><path d="M20 34l4 6 4-6z" ' + D('') + '/><circle cx="18" cy="26" r="1.7" ' + D('') + '/><circle cx="30" cy="26" r="1.7" ' + D('') + '/><path d="M21.5 31h5l-2.5 3z"/><circle cx="14" cy="22" r="1.1" ' + D('') + '/><circle cx="34" cy="22" r="1.1" ' + D('') + '/>',
    monkey: '<circle cx="8" cy="25" r="5.5"/><circle cx="40" cy="25" r="5.5"/><circle cx="24" cy="24" r="15"/><path d="M24 22c-3-5-11-4-11 2 0 5 4 12 11 12s11-7 11-12c0-6-8-7-11-2z" ' + D('') + '/><circle cx="19" cy="25" r="1.6"/><circle cx="29" cy="25" r="1.6"/><path d="M22 31q2 1.6 4 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="23" cy="28.3" r=".7"/><circle cx="25" cy="28.3" r=".7"/>',
    ape: '<circle cx="8" cy="26" r="4.5"/><circle cx="40" cy="26" r="4.5"/><path d="M8 24C8 6 40 6 40 24v9q-4 12-16 12T8 33z"/><path d="M13 22h22v3H13z" ' + D('') + ' opacity=".0"/><ellipse cx="24" cy="30" rx="10" ry="9" ' + D('') + '/><circle cx="19" cy="25" r="1.7"/><circle cx="29" cy="25" r="1.7"/><path d="M15.5 21.5q3.5-2.5 6.5 0M26 21.5q3-2.5 6.5 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="29" r="1"/><circle cx="26" cy="29" r="1"/><path d="M19.5 35q4.5 2.5 9 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    bird: '<path d="M3 20l11 4-3 8z"/><ellipse cx="23" cy="28" rx="14" ry="10" transform="rotate(-12 23 28)"/><circle cx="35" cy="16" r="8"/><path d="M42 12l5 4-5 4z"/><circle cx="37" cy="14.5" r="1.7" ' + D('') + '/><path d="M16 27q8 7 16 0q-8-3-16 0z" ' + D('') + '/><path d="M20 37v6M27 37v6M16 44h6M23 44h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>',
    bigbird: '<path d="M33 25C31 15 28 12 34 8" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="36" cy="7.5" r="4.2"/><path d="M39 6l7 2-7 3z"/><ellipse cx="22" cy="31" rx="15" ry="10"/><path d="M5 28l-3-5 8 2zM22 41v6M30 41v6M20 47h5M28 47h5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="37.2" cy="6.8" r="1.1" ' + D('') + '/><path d="M12 30q10 7 20 0" fill="none" stroke="#fbf8f1" stroke-width="2.2" stroke-linecap="round"/>',
    snake: '<path d="M8 38c0-8 12-4 16-10s-8-8-2-13 12 0 14-3" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="10" r="5"/><circle cx="39.2" cy="8.8" r="1.2" ' + D('') + '/><path d="M42 12l5 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'
  };
  function animal(ic) { return '<svg class="wl-ic" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="currentColor">' + (IC[ic] || IC.spot) + '</svg>'; }

  /* ---------- helpers ---------- */
  function esc2(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tr(s, v) { return typeof t === 'function' ? t(s, v) : s; }
  var RARE = ['', 'Common', 'Uncommon', 'Lucky find'];
  var BIG5 = ['lion', 'leopard', 'elephant', 'buffalo', ['black-rhino', 'white-rhino']];
  var BADGES = [
    { id: 'big5', name: 'Big Five', hint: 'Lion, leopard, elephant, buffalo and a rhino', n: 5, done: function (seen) { return BIG5.filter(function (b) { return Array.isArray(b) ? b.some(function (x) { return seen[x]; }) : seen[b]; }).length; } },
    { id: 'cats', name: 'Big cats', hint: 'Lion, leopard and cheetah', n: 3, done: function (seen) { return ['lion', 'leopard', 'cheetah'].filter(function (x) { return seen[x]; }).length; } },
    { id: 'primates', name: 'Primates', hint: 'Any 5 monkeys or apes', n: 5, done: function (seen) { return Math.min(5, count(seen, 'primates')); } },
    { id: 'birds', name: 'Birdwatcher', hint: 'Any 8 birds', n: 8, done: function (seen) { return Math.min(8, count(seen, 'birds')); } }
  ];
  function count(seen, grp) { return Object.keys(seen).filter(function (k) { return S[k] && S[k].grp === grp; }).length; }

  // for the admin page (animals-admin.js): the park list, so parks can be ticked for an animal
  window.wildlifeInfo = function () { return { parks: P.filter(function (p) { return !p.pseudo; }).map(function (p) { return { id: p.id, name: p.name, country: p.country }; }) }; };

  /* ---------- the checklist for one trip ---------- */
  window.initWildlife = function (trip, state, save) {
    var root = document.getElementById('wild-root'); if (!root) return;
    var W = state.wild = state.wild || {}; W.seen = W.seen || {}; W.extra = W.extra || []; W.custom = W.custom || {};
    var days = trip.days || [];

    // parks from the itinerary: which days mention each park
    var fromTrip = {}, order = [];
    function detect() {
      fromTrip = {}; order = [];
      days.forEach(function (d, i) {
        var txt = ' ' + [d.place, d.title, d.desc, d.stay].join(' ').toLowerCase() + ' ';
        P.forEach(function (p) {
          if (p.words.some(function (w) { return txt.indexOf(w.toLowerCase()) >= 0; })) {
            if (!fromTrip[p.id]) { fromTrip[p.id] = []; order.push(p.id); }
            if (fromTrip[p.id].indexOf(i + 1) < 0) fromTrip[p.id].push(i + 1);
          }
        });
      });
    }
    detect();
    function parkIds() { var ids = order.slice(); W.extra.forEach(function (x) { if (ids.indexOf(x) < 0 && PID[x]) ids.push(x); }); return ids; }
    function countries() { var out = []; parkIds().forEach(function (id) { var c = PID[id].country; if (out.indexOf(c) < 0) out.push(c); }); return out; }
    var cur = { country: '', park: '', filter: 'all', closed: {} };
    function start() { var ids = parkIds(); if (ids.length) { cur.park = cur.park && ids.indexOf(cur.park) >= 0 ? cur.park : ids[0]; cur.country = PID[cur.park].country; } else { cur.park = ''; cur.country = ''; } }
    start();

    function listFor(pid) {
      var p = PID[pid]; var base = p.list.map(function (id) { return S[id]; }).filter(Boolean);
      var cu = (W.custom[pid] || []).map(function (c) { return { id: c.id, name: c.name, ic: 'spot', grp: 'other', rare: 0, custom: true }; });
      return base.concat(cu);
    }
    // the photo for a card: from the park's country first, then from any country of the trip, then the first one (an animal is one species wherever it is seen)
    function photoPick(a, pid) {
      var ph = a.photos; if (!ph || !ph.length) return null;
      var here = PID[pid].country, cs = countries(), pick = null;
      ph.forEach(function (x) { if (!pick && x.country === here) pick = x; });
      ph.forEach(function (x) { if (!pick && cs.indexOf(x.country) >= 0) pick = x; });
      return pick || ph[0];
    }
    function photoOf(a, pid) {
      var pick = photoPick(a, pid); if (!pick) return '';
      var pos = pick.fx != null ? ' style="object-position:' + Math.round(pick.fx * 100) + '% ' + Math.round(pick.fy * 100) + '%"' : '';
      return '<img class="wl-photo" src="' + esc2(pick.file) + '"' + pos + ' alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.remove(\'has-photo\');this.remove()">';
    }
    // "see the photos larger": a small button on the card (beside the tick button, never inside it) opens the photo viewer
    var ZOOM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
    function zoomBtn(a) {
      if (!a.photos || !a.photos.length) return '';
      return '<button type="button" class="wl-zoom" data-act="zoom" data-sp="' + esc2(a.id) + '" aria-label="' + esc2(tr('See photos of {name} larger', { name: a.name })) + '">' + ZOOM + '</button>';
    }
    // photos that are not ours need the author named (licence CC BY): one short list under the animals of the park
    function creditsFor(pid, list) {
      var seenC = {}, rows = [];
      list.forEach(function (a) { var p = photoPick(a, pid); if (p && p.credit && p.credit !== 'Kabani Safaris' && !seenC[p.file]) { seenC[p.file] = 1;
        rows.push('<li>' + esc2(a.name) + ': ' + (p.url ? '<a href="' + esc2(p.url) + '" target="_blank" rel="noopener">' + esc2(p.credit) + '</a>' : esc2(p.credit)) + '</li>'); } });
      return rows.length ? '<details class="wl-credits"><summary>' + esc2(tr('Photo credits')) + '</summary><ul>' + rows.join('') + '</ul></details>' : '';
    }
    function seenOf(pid) { return W.seen[pid] || (W.seen[pid] = {}); }
    function totals() {
      var all = {}, seenU = {}, tot = 0, got = 0;
      parkIds().forEach(function (pid) { listFor(pid).forEach(function (a) { tot++; if (seenOf(pid)[a.id] !== undefined) got++; });
        Object.keys(seenOf(pid)).forEach(function (k) { seenU[k] = 1; }); });
      return { tot: tot, got: got, kinds: Object.keys(seenU).length, seenU: seenU };
    }
    function dayChips(pid, a) {
      var ds = fromTrip[pid] || []; if (ds.length < 2) return '';
      var v = seenOf(pid)[a.id];
      return '<span class="wl-days" role="group" aria-label="' + esc2(tr('Which day?')) + '">' + ds.map(function (n) {
        return '<button type="button" class="wl-day' + (v === n ? ' on' : '') + '" data-act="day" data-park="' + pid + '" data-sp="' + esc2(a.id) + '" data-n="' + n + '" aria-pressed="' + (v === n) + '">' + esc2(tr('Day {n}', { n: n })) + '</button>'; }).join('') + '</span>';
    }

    function card(a, pid, seen) {
          var s = seen[a.id] !== undefined, ph = photoOf(a, pid);
          return '<li class="wl-card' + (s ? ' seen' : '') + '" data-grp="' + a.grp + '"><button type="button" class="wl-btn" data-act="tick" data-park="' + pid + '" data-sp="' + esc2(a.id) + '" aria-pressed="' + s + '">' +
            '<span class="wl-med' + (ph ? ' has-photo' : '') + '">' + animal(a.ic) + ph + '<span class="wl-stamp" aria-hidden="true">' + esc2(tr('Seen')) + '</span></span><b>' + esc2(a.name) + '</b>' +
            (a.rare ? '<small class="wl-r r' + a.rare + '"><i></i><i></i><i></i><span class="sr">' + esc2(tr(RARE[a.rare])) + '</span><em aria-hidden="true">' + esc2(tr(RARE[a.rare])) + '</em></small>' : '<small class="wl-r"><em>' + esc2(tr('Your find')) + '</em></small>') + '</button>' +
            zoomBtn(a) + (s ? dayChips(pid, a) : '') + '</li>';
    }
    function catGrid(list, pid, seen) {
      var by = {}; list.forEach(function (a) { var c = catOf(a); (by[c] = by[c] || []).push(a); });
      return Object.keys(by).sort().map(function (c) {
        var items = by[c].sort(function (x, y) { return x.name.localeCompare(y.name); }), open = !cur.closed[c], got = items.filter(function (a) { return seen[a.id] !== undefined; }).length;
        return '<section class="wl-cat"><h4><button type="button" class="wl-cat-h" data-act="cat" data-cat="' + c + '" aria-expanded="' + open + '"><span class="wl-chev" aria-hidden="true"></span><span>' + esc2(tr(CATS[c])) + '</span><small>' + got + '/' + items.length + '</small></button></h4>' +
          (open ? '<ul class="wl-grid">' + items.map(function (a) { return card(a, pid, seen); }).join('') + '</ul>' : '') + '</section>';
      }).join('');
    }

    function paint() {
      var ids = parkIds(), T = totals();
      var html = '';
      // scoreboard
      var pct = T.tot ? Math.round(T.got / T.tot * 100) : 0;
      html += '<div class="card wl-score"><div class="wl-ring" style="--p:' + pct + '"><b>' + T.got + '</b><span>' + esc2(tr('of {n}', { n: T.tot })) + '</span></div>' +
        '<div class="wl-sc-text"><h3>' + (T.got ? esc2(tr('{n} animals spotted', { n: T.got })) : esc2(tr('Your safari list is empty'))) + '</h3><p>' +
        esc2(T.got ? tr('{k} different kinds so far, in {p} ' + (ids.length === 1 ? 'park' : 'parks') + '. Keep your eyes open.', { k: T.kinds, p: ids.length }) : tr('Tick an animal the moment you see it. The parks come from your itinerary.')) + '</p></div>' +
        '<ul class="wl-badges">' + BADGES.map(function (b) { var d = b.done(T.seenU), full = d >= b.n;
          return '<li class="wl-badge' + (full ? ' full' : '') + '" title="' + esc2(tr(b.hint)) + '"><b>' + esc2(tr(b.name)) + '</b><span>' + (full ? esc2(tr('Earned')) : d + ' / ' + b.n) + '</span></li>'; }).join('') + '</ul></div>';

      if (!ids.length) {
        html += '<div class="card wl-empty"><h3>' + esc2(tr('Which park are you in?')) + '</h3><p>' + esc2(tr('Your itinerary does not name a park we know yet. Pick one and start ticking.')) + '</p>' + addMenu() + '</div>';
        root.innerHTML = html; return;
      }
      // country + park pickers
      var cs = countries();
      html += '<div class="wl-pick"><div class="wl-chips" role="tablist" aria-label="' + esc2(tr('Country')) + '">' + cs.map(function (c) {
        var first = parkIds().filter(function (id) { return PID[id].country === c; })[0];
        return '<button type="button" role="tab" class="wl-chip c' + (c === cur.country ? ' on' : '') + '" data-act="country" data-park="' + first + '" aria-selected="' + (c === cur.country) + '">' + esc2(c) + '</button>'; }).join('') + '</div>' +
        '<div class="wl-chips wl-parks" role="tablist" aria-label="' + esc2(tr('Park')) + '">' + parkIds().filter(function (id) { return PID[id].country === cur.country; }).map(function (id) {
          var l = listFor(id), g = l.filter(function (a) { return seenOf(id)[a.id] !== undefined; }).length, ds = fromTrip[id];
          return '<button type="button" role="tab" class="wl-chip p' + (id === cur.park ? ' on' : '') + '" data-act="park" data-park="' + id + '" aria-selected="' + (id === cur.park) + '"><span>' + esc2(PID[id].name) + '</span><small>' +
            (ds ? esc2(ds.length > 1 ? tr('Days {a} to {b}', { a: ds[0], b: ds[ds.length - 1] }) : tr('Day {n}', { n: ds[0] })) + ' · ' : '') + g + '/' + l.length + '</small></button>'; }).join('') +
        '<span class="wl-addwrap">' + addMenu() + '</span></div></div>';

      // the animals of the chosen park
      var pid = cur.park, list = listFor(pid), seen = seenOf(pid);
      var shown = list.filter(function (a) { var s = seen[a.id] !== undefined; return cur.filter === 'all' || (cur.filter === 'seen' ? s : !s); });
      html += '<div class="card wl-park"><div class="wl-park-head"><div><h3>' + esc2(PID[pid].name) + '</h3><p>' + esc2(tr('{n} animals you might see here.', { n: list.length })) +
        (fromTrip[pid] ? ' ' + esc2(tr('From your itinerary.')) : ' ' + esc2(tr('Added by you.')) + ' <button type="button" class="linkish" data-act="drop" data-park="' + pid + '">' + esc2(tr('Remove this park')) + '</button>') + '</p></div>' +
        '<div class="seg wl-seg" role="group" aria-label="' + esc2(tr('Show')) + '">' + [['all', 'All'], ['seen', 'Seen'], ['todo', 'To find']].map(function (f) {
          return '<button type="button" data-act="filter" data-f="' + f[0] + '" aria-selected="' + (cur.filter === f[0]) + '">' + esc2(tr(f[1])) + '</button>'; }).join('') + '</div></div>' +
        '<div class="wl-cats">' + (shown.length ? catGrid(shown, pid, seen) : '<ul class="wl-grid"><li class="wl-none">' + esc2(cur.filter === 'seen' ? tr('Nothing ticked here yet.') : tr('You have seen every animal on this list. Well done!')) + '</li></ul>') + '</div>' +
        creditsFor(pid, shown) +
        '<form class="wl-custom" data-act="custom" autocomplete="off"><label for="wl-cn">' + esc2(tr('Spotted something that is not on the list?')) + '</label><div class="row"><input id="wl-cn" name="n" type="text" maxlength="40" placeholder="' + esc2(tr('e.g. Servaline genet')) + '"><button class="btn small" type="submit">' + esc2(tr('Add it')) + '</button></div></form></div>';
      root.innerHTML = html;
    }

    // "Add another park": one custom menu, parks by country
    function addMenu() {
      var have = parkIds();
      return '<span class="wl-add"><button type="button" class="btn small ghost" data-act="addopen" aria-expanded="false" aria-haspopup="true">' + esc2(tr('Add another park')) + '</button>' +
        '<span class="wl-addpop" hidden>' + CO.map(function (c) {
          var rest = P.filter(function (p) { return p.country === c && have.indexOf(p.id) < 0; }); if (!rest.length) return '';
          return '<b>' + esc2(c) + '</b>' + rest.map(function (p) { return '<button type="button" data-act="add" data-park="' + p.id + '">' + esc2(p.name) + '</button>'; }).join(''); }).join('') + '</span></span>';
    }

    var celebrated = {};
    function burst(btn, name, parkName) {
      var med = btn.querySelector('.wl-med'); if (!med || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (var i = 0; i < 8; i++) { var d = document.createElement('i'); d.className = 'wl-conf'; d.style.setProperty('--a', (i * 45 + 20) + 'deg'); d.style.setProperty('--c', ['#ffb520', '#b4c653', '#57bdb4', '#d8953a'][i % 4]); med.appendChild(d); setTimeout(function (x) { x.remove(); }, 800, d); }
    }
    function persist() { var p = save(); if (p && p.then) p.then(function (ok) { if (ok === false && typeof toast === 'function') toast(tr('Could not save your tick. Check your connection and try again.')); }); }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); var pop = root.querySelector('.wl-addpop');
      if (!b) { return; }
      var a = b.getAttribute('data-act'), pid = b.getAttribute('data-park'), id = b.getAttribute('data-sp');
      if (a === 'tick') {
        var s = seenOf(pid);
        if (s[id] !== undefined) delete s[id]; else {
          var ds = fromTrip[pid] || []; s[id] = ds.length === 1 ? ds[0] : 0;
          persist(); var before = totals(); paint();
          var nb = root.querySelector('.wl-btn[data-sp="' + id.replace(/"/g, '') + '"]'); if (nb) { burst(nb); nb.focus(); }
          badgeToast(); return;
        }
        persist(); paint(); var nb2 = root.querySelector('.wl-btn[data-sp="' + id.replace(/"/g, '') + '"]'); if (nb2) nb2.focus();
      } else if (a === 'zoom') {
        var an = S[id]; if (an && an.photos && window.photoViewer) { var pk = photoPick(an, cur.park), ix = Math.max(0, an.photos.indexOf(pk)); window.photoViewer.open(an.photos, ix, an.name, b); }
      } else if (a === 'cat') {
        var cc = b.getAttribute('data-cat'); cur.closed[cc] = !cur.closed[cc]; paint(); var nc = root.querySelector('[data-cat="' + cc + '"]'); if (nc) nc.focus();
      } else if (a === 'day') {
        var n = +b.getAttribute('data-n'); var s2 = seenOf(pid); s2[id] = s2[id] === n ? 0 : n; persist(); paint();
        var nd = root.querySelector('.wl-day[data-sp="' + id + '"][data-n="' + n + '"]'); if (nd) nd.focus();
      } else if (a === 'park' || a === 'country') { cur.park = pid; cur.country = PID[pid].country; paint(); }
      else if (a === 'filter') { cur.filter = b.getAttribute('data-f'); paint(); }
      else if (a === 'addopen') { var p2 = root.querySelector('.wl-addpop'); var open = p2.hidden; p2.hidden = !open; b.setAttribute('aria-expanded', open); }
      else if (a === 'add') { if (W.extra.indexOf(pid) < 0) W.extra.push(pid); cur.park = pid; cur.country = PID[pid].country; persist(); paint(); }
      else if (a === 'drop') { W.extra = W.extra.filter(function (x) { return x !== pid; }); persist(); start(); paint(); }
    });
    root.addEventListener('submit', function (e) {
      var f = e.target.closest('[data-act=custom]'); if (!f) return; e.preventDefault();
      var name = f.n.value.trim(); if (!name) return; var pid = cur.park;
      var c = W.custom[pid] = W.custom[pid] || []; var cid = 'c:' + name.toLowerCase().replace(/\s+/g, '-');
      if (!c.some(function (x) { return x.id === cid; })) c.push({ id: cid, name: name });
      seenOf(pid)[cid] = (fromTrip[pid] || []).length === 1 ? fromTrip[pid][0] : 0; persist(); paint();
    });
    document.addEventListener('click', function (e) { var p = root.querySelector('.wl-addpop'); if (p && !p.hidden && !e.target.closest('.wl-add')) { p.hidden = true; var ob = root.querySelector('[data-act=addopen]'); if (ob) ob.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var p = root.querySelector('.wl-addpop'); if (p && !p.hidden) { p.hidden = true; var ob = root.querySelector('[data-act=addopen]'); if (ob) { ob.setAttribute('aria-expanded', 'false'); ob.focus(); } } } });

    var shownBadge = {};
    BADGES.forEach(function (b) { shownBadge[b.id] = b.done(totals().seenU) >= b.n; });
    function badgeToast() {
      var T = totals();
      BADGES.forEach(function (b) { var full = b.done(T.seenU) >= b.n; if (full && !shownBadge[b.id] && typeof toast === 'function') toast(tr('New stamp earned: {name}!', { name: tr(b.name) })); shownBadge[b.id] = full; });
    }
    paint();
    loadDb().then(function (n) { if (n) { detect(); start(); paint(); } });
  };
})();
