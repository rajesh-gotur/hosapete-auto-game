/* Hosapete Auto: all tunable data lives here.
   Map units: traced by hand from the OpenStreetMap view of Hosapete (x = east, y = south).
   Town streets keep their real shape. The runs to the dam and to Hampi are shortened. */
const CFG = {
  origin: [925, 545],                 // Appu Circle is the world centre
  bounds: [-1000, -330, 2330, 1480],

  play: {
    hour: 45,                         // real seconds for one game hour in Free ride
    baseFare: 30, farePerUnit: 0.2,
    fuelPerUnit: 1 / 70, fuelPrice: 1,
    stampBonus: 50,
    maxSpeed: 20, accel: 10, brake: 24, turn: 1.95, reverse: 6.5,
    stop: 8.5                         // how close to a ring counts as stopped there
  },

  upgrades: [
    { id: 'engine', name: 'Engine tuning', info: 'Higher top speed', cost: [400, 900, 1800] },
    { id: 'grip', name: 'Better tyres', info: 'Sharper turning and braking', cost: [300, 700, 1400] },
    { id: 'tank', name: 'Bigger tank', info: 'Go further on one fill', cost: [250, 600, 1200] }
  ],
  paints: [
    { name: 'Black and yellow', body: '#1d1d1f', top: '#ffc400', cost: 0 },
    { name: 'Green and yellow', body: '#0b7a3b', top: '#ffd21f', cost: 200 },
    { name: 'Kumkum red', body: '#b3122a', top: '#ffe2a8', cost: 350 },
    { name: 'Dam blue', body: '#0c5fa8', top: '#f4f7fa', cost: 350 },
    { name: 'Hampi stone', body: '#8a5a3c', top: '#e9c79b', cost: 500 }
  ],

  // t: shop = busy street, home = houses, open = countryside, hampi = stone ruins, bazaar = Hampi Bazaar
  roads: [
    { n: 'Station Road', w: 13, t: 'shop', p: [[855, 78], [858, 130], [885, 185], [885, 260]] },
    { n: 'Bus Stand Road', w: 15, t: 'shop', p: [[885, 260], [935, 400], [985, 535], [1018, 628], [1037, 672], [1030, 760], [1048, 900]] },
    { n: 'College Road', w: 14, t: 'shop', p: [[250, 645], [390, 605], [505, 597], [610, 582], [780, 562], [925, 545], [985, 535]] },
    { n: 'Sardar Patel Road', w: 11, t: 'shop', p: [[885, 260], [872, 340], [905, 440], [925, 545], [930, 650], [930, 715], [930, 758]] },
    { n: 'Ballari Hubballi Road', w: 11, t: 'shop', p: [[635, 445], [700, 498], [780, 562], [865, 660], [930, 715], [1000, 755]] },
    { n: 'Hampi Road', w: 14, t: 'shop', p: [[930, 758], [1000, 755], [1037, 672], [1085, 617], [1200, 545], [1312, 515], [1457, 464]] },
    { n: 'Market Road', w: 11, t: 'shop', p: [[930, 650], [985, 645], [1037, 672]] },
    { n: 'Chittawadgi Road', w: 12, t: 'home', p: [[885, 260], [830, 315], [725, 405], [635, 445], [480, 468], [430, 520], [340, 548], [250, 645]] },
    { n: 'College Road', w: 13, t: 'home', p: [[250, 645], [262, 750], [240, 870], [205, 1000], [197, 1090]] },
    { n: 'Amaravati Road', w: 10, t: 'home', p: [[240, 870], [420, 880], [560, 812], [660, 750], [770, 728], [865, 660]] },
    { n: 'Amaravati Cross', w: 10, t: 'home', p: [[560, 812], [700, 832], [880, 830]] },
    { n: '1st Cross Road', w: 10, t: 'home', p: [[505, 597], [530, 700], [560, 812]] },
    { n: '3rd Cross Road', w: 10, t: 'home', p: [[610, 582], [660, 750]] },
    { n: 'Old RTO Office Road', w: 10, t: 'home', p: [[390, 605], [420, 740], [420, 880]] },
    { n: 'TB Dam Road', w: 13, t: 'shop', p: [[930, 758], [893, 778], [880, 830], [845, 875], [835, 960], [780, 1050]] },
    { n: 'TB Dam Road', w: 13, t: 'home', p: [[780, 1050], [650, 1150], [540, 1230]] },
    { n: 'MJ Nagar Main Road', w: 11, t: 'home', p: [[420, 880], [440, 985], [530, 990], [620, 1002], [650, 1150]] },
    { n: 'Canal Road South', w: 11, t: 'home', p: [[1180, 800], [1262, 868], [1278, 960], [1180, 1000], [1048, 900]] },
    { n: 'South Link', w: 10, t: 'home', p: [[1048, 900], [940, 935], [835, 960]] },
    { n: 'East Ring', w: 10, t: 'home', p: [[1200, 545], [1165, 680], [1180, 800], [1048, 900]] },
    { n: 'Canal Road', w: 13, t: 'home', p: [[885, 260], [935, 250], [1085, 252], [1185, 235], [1300, 290], [1400, 400], [1457, 464]] },
    { n: 'Hubballi Road', w: 13, t: 'home', p: [[197, 1090], [-50, 1060], [-210, 1060], [-335, 1060]] },
    { n: 'TB Dam Colony', w: 10, t: 'home', p: [[-50, 1060], [-55, 960], [-200, 955], [-210, 1060]] },
    { n: 'Dam Approach', w: 12, t: 'open', p: [[-335, 1060], [-450, 1075], [-520, 1130], [-575, 1200]] },
    { n: 'NH 50', w: 17, t: 'open', p: [[-335, 1060], [-420, 900], [-520, 740], [-600, 600]] },
    { n: 'NH 67 Bypass', w: 17, t: 'open', p: [[-335, 1060], [-260, 1200], [-120, 1320], [150, 1330], [400, 1345], [540, 1330], [540, 1230]] },
    { n: 'Jambunatha Road', w: 11, t: 'open', p: [[540, 1230], [350, 1180], [197, 1090]] },
    { n: 'Hampi Road', w: 13, t: 'open', p: [[1457, 464], [1650, 400], [1800, 330], [1880, 230]] },
    { n: 'Hampi Road', w: 11, t: 'hampi', p: [[1880, 230], [1905, 120], [1910, 10]] },
    { n: 'Hampi Bazaar', w: 20, t: 'bazaar', p: [[1806, 5], [1910, 10], [2120, 10]] },
    { n: 'Matanga Path', w: 10, t: 'hampi', p: [[2120, 10], [2250, -20]] },
    { n: 'Kamalapura Road', w: 11, t: 'hampi', p: [[1880, 230], [2020, 265], [2130, 240], [2230, 120], [2250, -20], [2250, -150]] }
  ],

  canals: [
    { w: 14, p: [[200, 60], [330, 90], [560, 190], [740, 226], [885, 222], [1040, 218], [1100, 160], [1125, 60], [1220, -60], [1500, -120]] },
    { w: 9, p: [[60, 860], [250, 822], [390, 850], [545, 783], [650, 716], [760, 694], [842, 662], [890, 684], [960, 684], [1040, 700], [1165, 716], [1320, 650], [1600, 640]] }
  ],
  waters: [
    { n: 'reservoir', p: [[-1060, 947], [-585, 1230], [-560, 1310], [-440, 1500], [-420, 1900], [-2000, 1900], [-2000, 500], [-1300, 700]] },
    { n: 'river', p: [[-1010, 978], [-720, 1150], [-690, 1050], [-660, 960], [-560, 830], [-420, 700], [-300, 500], [-120, 330], [60, 180], [300, -40], [800, -230], [1300, -260], [1700, -150], [2000, -130], [2110, -180], [2170, -290], [2500, -330], [2500, -460], [2050, -420], [1900, -260], [1650, -270], [1300, -400], [700, -370], [200, -190], [-120, 90], [-380, 440], [-520, 600], [-700, 740], [-880, 860]] }
  ],

  // at = centre of the model, stop = where passengers wait (snapped to the nearest road)
  places: [
    { id: 'appu', n: 'Appu Circle', k: 'ಅಪ್ಪು ಸರ್ಕಲ್', at: [925, 545], stop: [898, 548], r: 17, f: 'Dr. Puneeth Rajkumar Circle. The bronze statue here was unveiled by his brother in June 2022.' },
    { id: 'cafe', n: 'Cafe Purva Taranga', k: 'ಕೆಫೆ ಪೂರ್ವ ತರಂಗ', at: [872, 532], stop: [872, 551], r: 6, f: 'Tandoori chai in clay kulhads, right opposite the court.' },
    { id: 'station', n: 'Hosapete Junction', k: 'ಹೊಸಪೇಟೆ ಜಂಕ್ಷನ್', at: [855, 45], stop: [857, 100], r: 48, f: 'The railway station, code HPT. The Hampi Express from Bengaluru stops here.' },
    { id: 'bus', n: 'City Bus Stand', k: 'ಬಸ್ ನಿಲ್ದಾಣ', at: [962, 592], stop: [1001, 580], r: 34, f: 'Buses leave from here for Hampi, Ballari, Koppal and Bengaluru.' },
    { id: 'stadium', n: 'VNC Ground', k: 'ವಿ ಎನ್ ಸಿ ಮೈದಾನ', at: [540, 528], stop: [540, 594], r: 62, f: 'Also called Puneeth Rajkumar Stadium. Its flagpole is 405 feet tall, so you can use it to find your way.' },
    { id: 'pdit', n: 'PDIT College', k: 'ಪಿ ಡಿ ಐ ಟಿ ಕಾಲೇಜು', at: [92, 1028], stop: [92, 1077], r: 40, f: 'Proudhadevaraya Institute of Technology, started in 1997 on a 20 acre campus near TB Dam.' },
    { id: 'dav', n: 'DAV Public School', k: 'ಡಿ ಎ ವಿ ಶಾಲೆ', at: [1326, 930], stop: [1276, 930], r: 40, f: 'The new building stands beside the canal, on the east side of town.' },
    { id: 'pani', n: 'MJ Nagar Pani Puri', k: 'ಎಂ ಜೆ ನಗರ ಪಾನಿಪುರಿ', at: [500, 1020], stop: [500, 990], r: 32, f: 'The carts light up from about 5:30 in the evening. Ask for masala puri too.' },
    { id: 'bala', n: 'Balanjaneya Temple', k: 'ಬಾಲಾಂಜನೇಯ ದೇವಸ್ಥಾನ', at: [566, 968], stop: [566, 995], r: 22, f: 'Sri Bala Anjaneya Swamy Temple in MJ Nagar, known for its Saturday bhajans.' },
    { id: 'jai', n: 'Jai Bheem Circle', k: 'ಜೈ ಭೀಮ್ ವೃತ್ತ', at: [780, 562], stop: [750, 566], r: 18, f: 'College Road meets the old Ballari Hubballi Road here.' },
    { id: 'court', n: 'Court Complex', k: 'ನ್ಯಾಯಾಲಯ', at: [866, 582], stop: [870, 551], r: 24, f: 'The court stands on College Road, close to Appu Circle.' },
    { id: 'market', n: 'Main Bazaar', k: 'ಮುಖ್ಯ ಮಾರುಕಟ್ಟೆ', at: [968, 786], stop: [968, 756], r: 24, f: 'Hosa pete means new market. Krishnadevaraya founded the town around 1520.' },
    { id: 'matha', n: 'Chintamani Matha', k: 'ಚಿಂತಾಮಣಿ ಮಠ', at: [330, 690], stop: [259, 700], r: 42, f: 'A quiet matha just south of College Road.' },
    { id: 'park', n: 'Chakravana Park', k: 'ಚಕ್ರವನ', at: [-272, 1024], stop: [-272, 1060], r: 26, f: 'The green stop before the highway junction at TB Dam.' },
    { id: 'garden', n: 'TB Dam Garden', k: 'ತುಂಗಭದ್ರಾ ಉದ್ಯಾನ', at: [-575, 1046], stop: [-490, 1106], r: 66, f: 'Come after dark. The musical fountain is the reason people stay for the evening.' },
    { id: 'dam', n: 'Tungabhadra Dam', k: 'ತುಂಗಭದ್ರಾ ಅಣೆಕಟ್ಟು', at: [-820, 1090], stop: [-565, 1188], r: 0, f: '33 crest gates and 2,449 metres long. Work finished in 1953.' },
    { id: 'gudda', n: 'Joladarashi Gudda', k: 'ಜೋಳದರಾಶಿ ಗುಡ್ಡ', at: [370, 1262], stop: [350, 1180], r: 58, f: 'Climb it for the best view over the whole town.' },
    { id: 'jamb', n: 'Jambunatha Temple', k: 'ಜಂಬುನಾಥ ದೇವಸ್ಥಾನ', at: [400, 1425], stop: [400, 1345], r: 66, f: 'A hill temple south of town, reached by a long flight of steps.' },
    { id: 'ananta', n: 'Anantashayana Temple', k: 'ಅನಂತಶಯನ ಗುಡಿ', at: [1468, 512], stop: [1440, 470], r: 34, f: 'Its tall domed tower is unlike any other Vijayanagara temple.' },
    { id: 'narasimha', n: 'Lakshmi Narasimha', k: 'ಲಕ್ಷ್ಮೀ ನರಸಿಂಹ', at: [1860, 150], stop: [1897, 155], r: 22, f: 'Carved from a single rock in 1528, about 6.7 metres high.' },
    { id: 'krishna', n: 'Krishna Temple', k: 'ಕೃಷ್ಣ ದೇವಸ್ಥಾನ', at: [1945, 85], stop: [1908, 80], r: 30, f: 'Built by Krishnadevaraya after his win in Udayagiri.' },
    { id: 'viru', n: 'Virupaksha Temple', k: 'ವಿರೂಪಾಕ್ಷ ದೇವಸ್ಥಾನ', at: [1765, 4], stop: [1820, 6], r: 46, f: 'Still a living temple. The eastern gopura is about 50 metres tall.' },
    { id: 'chariot', n: 'Stone Chariot', k: 'ಕಲ್ಲಿನ ರಥ', at: [2250, -205], stop: [2250, -140], r: 50, f: 'It stands in the Vittala temple and appears on the 50 rupee note.' },
    { id: 'lotus', n: 'Lotus Mahal', k: 'ಕಮಲ ಮಹಲ್', at: [2060, 215], stop: [2060, 257], r: 28, f: 'Arches that open like lotus petals, inside the royal enclosure.' },
    { id: 'eleph', n: 'Elephant Stables', k: 'ಆನೆ ಲಾಯ', at: [2232, 214], stop: [2175, 188], r: 40, f: 'Eleven domed rooms in one line, one for each royal elephant.' }
  ],

  bunks: [[1128, 625], [10, 1090], [1660, 425], [715, 1072]],

  signs: [
    'ಶ್ರೀ ಮಂಜುನಾಥ|Kirana Stores', 'ಹೋಟೆಲ್ ತುಂಗಾ|Veg Meals', 'ಬಿರಿಯಾನಿ ಮನೆ|Ballari Biryani', 'ವಿಜಯನಗರ|Medicals',
    'ಕಾವೇರಿ|Silks & Sarees', 'ಪಂಪಾ|Mobile Point', 'ಹಂಪಿ|Tours & Travels', 'ಅನ್ನಪೂರ್ಣ|Tiffin Room',
    'ಲಕ್ಷ್ಮೀ|Jewellers', 'ಬಸವೇಶ್ವರ|Hardware', 'ನಂದಿನಿ|Cool Drinks', 'ಸ್ಟೀಲ್ ಸಿಟಿ|Auto Works',
    'ಗಣೇಶ|Book Stall', 'ಕಿಷ್ಕಿಂಧ|Lodge', 'ಸಂಗಮ|Tailors', 'ಮೈಸೂರು|Bakery & Sweets'
  ],

  /* Customers. kind = 3D person, v = voice (m or f), ready = how much above a fair fare they will pay, calm = how many bumps they accept, time: lower is in a hurry */
  riders: [
    { t: 'Student', n: ['Kiran', 'Ravi', 'Vinay'], kind: 'boy', v: 'm', ready: .10, calm: 6, time: .85 },
    { t: 'Grandmother', n: ['Gangamma', 'Parvathamma'], kind: 'saree', v: 'f', ready: .15, calm: 4, time: 1.4 },
    { t: 'Tourist', n: ['Ananya', 'Riya', 'Meera'], kind: 'kurti', v: 'f', ready: .60, calm: 6, time: 1.2 },
    { t: 'Shopkeeper', n: ['Mallikarjun', 'Basavaraj'], kind: 'man', v: 'm', ready: .20, calm: 6, time: 1 },
    { t: 'Nurse', n: ['Shilpa', 'Kavya'], kind: 'kurti', v: 'f', ready: .25, calm: 6, time: .85 },
    { t: 'Farmer', n: ['Hanumappa', 'Eshwarappa'], kind: 'dhoti', v: 'm', ready: .12, calm: 7, time: 1.2 },
    { t: 'Mother', n: ['Lakshmi', 'Savitha'], kind: 'saree', v: 'f', ready: .25, calm: 5, time: 1.05 },
    { t: 'Businessman', n: ['Prakash', 'Manjunath'], kind: 'man', v: 'm', ready: .50, calm: 5, time: .85 },
    { t: 'Schoolgirl', n: ['Pooja', 'Sneha'], kind: 'girl', v: 'f', ready: .08, calm: 6, time: 1 }
  ],

  /* Levels. Every ride is [pick-up place, drop place, customer type]. h = hour of the day.
     All 25 places are visited. Fares and time are worked out from the real length of the road. */
  chapters: ['First week in town', 'Busy streets', 'To the dam', 'The road to Hampi'],
  levels: [
    { n: 'First Ride', c: 0, h: 7.3, pay: 80, rides: [['station', 'appu', 'Student']] },
    { n: 'Chai After the Match', c: 0, h: 9, pay: 100, rides: [['stadium', 'cafe', 'Student'], ['court', 'bus', 'Shopkeeper']] },
    { n: 'First Trip to Hampi', c: 0, h: 8.2, pay: 160, rides: [['bus', 'viru', 'Tourist']] },
    { n: 'School Bell', c: 0, h: 8.4, pay: 130, rides: [['jai', 'dav', 'Schoolgirl'], ['dav', 'market', 'Mother']] },
    { n: 'Court Hearing', c: 0, h: 9.6, pay: 150, rides: [['ananta', 'court', 'Businessman'], ['cafe', 'station', 'Tourist']] },
    { n: 'Exam Day', c: 1, h: 8.8, pay: 180, rides: [['station', 'pdit', 'Student'], ['pdit', 'pani', 'Student']] },
    { n: 'Temple Morning', c: 1, h: 7, pay: 190, rides: [['matha', 'bala', 'Grandmother'], ['bala', 'market', 'Mother']] },
    { n: 'Pani Puri Evening', c: 1, h: 18.2, pay: 200, rides: [['pdit', 'pani', 'Student'], ['pani', 'stadium', 'Tourist']] },
    { n: 'Rainy Evening', c: 1, h: 17.4, rain: 1, pay: 220, rides: [['station', 'matha', 'Grandmother'], ['jai', 'bala', 'Farmer']] },
    { n: 'Night Shift', c: 1, h: 20.6, pay: 240, rides: [['gudda', 'bus', 'Shopkeeper'], ['bus', 'court', 'Nurse']] },
    { n: 'Dam Picnic', c: 2, h: 10.4, pay: 260, rides: [['appu', 'dam', 'Mother'], ['dam', 'garden', 'Tourist']] },
    { n: 'The Gates Are Open', c: 2, h: 16.4, rain: 1, pay: 280, rides: [['bus', 'dam', 'Businessman']] },
    { n: 'Musical Fountain', c: 2, h: 18.4, pay: 290, rides: [['market', 'park', 'Mother'], ['park', 'garden', 'Schoolgirl']] },
    { n: 'Hilltop View', c: 2, h: 16.8, pay: 300, rides: [['cafe', 'gudda', 'Tourist'], ['gudda', 'jamb', 'Grandmother']] },
    { n: 'The Last Train', c: 2, h: 20.8, pay: 330, rides: [['garden', 'station', 'Businessman']] },
    { n: 'Hampi Darshana', c: 3, h: 7, pay: 380, rides: [['station', 'viru', 'Grandmother'], ['viru', 'krishna', 'Farmer']] },
    { n: 'The Stone Chariot', c: 3, h: 9.5, pay: 420, rides: [['stadium', 'chariot', 'Tourist'], ['chariot', 'lotus', 'Student']] },
    { n: 'Royal Enclosure', c: 3, h: 15, pay: 430, rides: [['viru', 'lotus', 'Tourist'], ['lotus', 'eleph', 'Schoolgirl'], ['eleph', 'ananta', 'Businessman']] },
    { n: 'Sunrise Photo', c: 3, h: 6.1, pay: 460, rides: [['market', 'narasimha', 'Tourist'], ['narasimha', 'chariot', 'Student']] },
    { n: 'Hampi Utsava', c: 3, h: 19.6, fire: 1, pay: 600, rides: [['bus', 'krishna', 'Farmer'], ['krishna', 'viru', 'Mother']] }
  ],
  music: { town: 'sounds/music-town.mp3', hampi: 'sounds/music-hampi.mp3' }
};
