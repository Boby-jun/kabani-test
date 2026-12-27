/* What's new in the portal: shown to clients near the bottom of their trip page, newest first.
   To announce something new, add an entry at the TOP of this list (date as YYYY-MM-DD, then the English text,
   and the French and Spanish if you have them: a missing language falls back to English). */
window.WHATS_NEW = [
  { date: '2026-12-23',
    en: { t: 'Tell your guide about your trip', d: 'Under "Prepare your departure", add your flights, food and allergies, special needs and preferences. Only your tour guide sees them.' },
    fr: { t: 'Dites à votre guide comment préparer votre voyage', d: 'Dans « Préparez votre départ », indiquez vos vols, votre alimentation et vos allergies, vos besoins particuliers et vos préférences. Seul votre guide les voit.' },
    es: { t: 'Cuéntele a su guía sobre su viaje', d: 'En «Prepare su salida», añada sus vuelos, alimentación y alergias, necesidades especiales y preferencias. Solo su guía los ve.' } },
  { date: '2026-12-21',
    en: { t: 'You can now contact your tour guide', d: 'Once Rafael shares them, your guide\'s WhatsApp, email and Instagram appear in the "Your guide" section.' },
    fr: { t: 'Vous pouvez maintenant contacter votre guide', d: 'Dès que Rafael les partage, le WhatsApp, l\'e-mail et l\'Instagram de votre guide apparaissent dans la section « Votre guide ».' },
    es: { t: 'Ya puede contactar a su guía', d: 'Cuando Rafael los comparta, el WhatsApp, el correo y el Instagram de su guía aparecerán en la sección «Su guía».' } },
  { date: '2026-12-21',
    en: { t: 'View last updates', d: 'A dated list of every change to your trip, so you can see what is new since your last visit.' },
    fr: { t: 'Voir les dernières mises à jour', d: 'Une liste datée de chaque changement de votre voyage, pour voir ce qui est nouveau depuis votre dernière visite.' },
    es: { t: 'Ver las últimas novedades', d: 'Una lista con fecha de cada cambio de su viaje, para ver qué hay de nuevo desde su última visita.' } }
];

/* What's new for tour guides: shown in the guide portal (English only for now), newest first, same rules as above. */
window.GUIDE_WHATS_NEW = [
  { date: '2026-12-22', t: 'Sign your agreement here', d: 'Under "Your agreement": download it, sign it and upload the signed copy.' },
  { date: '2026-12-22', t: 'Last updates for each trip', d: 'Open "Last updates" on a trip to see every change since your last visit: itinerary, dates, new tasks, confirmations and when the client updated their details.' },
  { date: '2026-12-22', t: 'Departure details from your clients', d: 'Flights, food, special needs and preferences now appear under "Prepared by the client", and the main ones at the top of each trip.' },
  { date: '2026-12-22', t: 'Your tasks', d: 'Kabani Safaris can give you a to-do list for each trip, with due dates. Tick each task when it is done.' }
];
