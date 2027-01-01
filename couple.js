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
