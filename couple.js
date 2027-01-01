/* Everything that changes from one couple to the next lives in this file. */
const COUPLE = {
  page: location.origin + location.pathname,   // this site's own address, used for guest links
  one: 'Aaron', two: 'Bushlar',
  place: 'By the lake, Entebbe',
  vows: '2027-08-14T15:30:00+03:00',
  vowsInWords: 'Half past three',
  ends: '2027-08-14T23:30:00+03:00',
  timezone: 'Africa/Kampala', utcOffset: 3,
  venue: 'Entebbe, Uganda (venue to be confirmed)',
  whatsapp: '',                   // the couple's number in full, such as 2567XXXXXXXX. Empty lets the guest choose
  // the Google Form that feeds the hosts' private list. Leave form empty and replies go by WhatsApp only.
  // yes and no must match the form's own options, letter for letter
  replies: { form: 'https://docs.google.com/forms/d/e/1FAIpQLSfjQpVnYC3txy6MAfb1iBmFUJmB-BZ7PXB5N1c9QsZV2UALyg', name: 'entry.369323189', coming: 'entry.1125509260', count: 'entry.1902192914', song: 'entry.1380418301', yes: 'Yes', no: 'No' },
  // 6.58 pm is when the sun sets over Entebbe on 14 August
  day: [
    [15, 'Come and find a seat', 'There will be cold drinks and, we hope, a breeze.'],
    [15.5, 'The vows', 'Facing the water. Phones away for twenty minutes, please.'],
    [16.5, 'Photographs', 'The couple first, then the families, then whoever shouts loudest.'],
    [18.97, 'The sun goes into the lake', 'We stop whatever we are doing and watch.'],
    [19.25, 'Dinner', 'Served once it is dark enough for the lamps.'],
    [21, 'First dance, then all the others', 'Aaron and Bushlar start. You finish.'],
    [23.5, 'Last dance', 'Take your shoes with you. Somebody always forgets.']
  ]
};
