// Project notebooks: each card gets a button that opens a two-page spread.
// Left page: real problems from the raw file and how they were fixed.
// Right page: the sum behind the headline number, the answer, and its limits.
//
// To edit a notebook, change its entry below. `id` must match the card's id in index.html.
//   mess: [where it was, what the file said, what it became, why]
//         Add `true` as a fifth value when the original was kept, so it isn't crossed out.
//   sums: [label, working, result]
(function () {
  var EMPTY = '(empty)';
  var BOOKS = [
    {
      id: 'p-f1', repo: 'f1-performance-analysis-mysql',
      mess: [
        ['Leclerc, 2023 Bahrain GP, position', '\\N', 'blank, retired', 'This file writes “nothing” as \\N. It does so 10,953 times in this column alone.'],
        ['Pérez, 2021 Bahrain GP, grid', '0', 'pit lane start', 'There is no slot 0. Left as a number, it would rank ahead of pole.'],
        ['Blundell, 1995 Japanese GP, q1', '16:42.640', 'blank', 'Pole that day was 1:38.023. It is probably a typo, but I didn’t guess the real time.'],
        ['Colapinto, nationality', '“Argentinian ”', 'Argentine', 'A hidden space at the end, and every other driver from Argentina is “Argentine”.']
      ],
      code: ['SQL', "CAST(NULLIF(NULLIF(grid, '\\\\N'), '0') AS UNSIGNED)"],
      ask: 'How often does the car on pole win the race?',
      sums: [
        ['1980 to 1999', '113 wins ÷ 318 races', '36%'],
        ['2014 to today', '146 wins ÷ 267 races', '55%']
      ],
      answer: '55 in 100',
      means: 'Since 2014, the car that starts first wins more than half the time. In the 1980s and 1990s it was just over a third.',
      limit: '“Pole” here means starting from slot 1. After grid penalties, that can differ from the official pole sitter.'
    },
    {
      id: 'p-comics', repo: 'marvel-dc-sql-analysis',
      mess: [
        ['Marcia King, eye colour', 'Auburn Hair', 'blank', 'Someone typed a hair colour into the eye column. It happened in 7 rows.'],
        ['Venom (Mania), universe', 'Earh-616', 'Earth-616', 'One missing letter would have created a new universe.'],
        ['Spider-Man, first appearance', 'Aug-62', 'August 1962', 'DC writes the same thing as “1939, May”, so I split both into a year and a month.'],
        ['Armando Muñoz, name', 'Mu\\u00f1oz', 'Muñoz', '54 names had broken letters like this one.']
      ],
      code: ['SQL', "WHEN eye = 'Auburn Hair' THEN NULL"],
      ask: 'Are more of the new characters female?',
      sums: [
        ['1940s', '181 female ÷ 1,664 new', '11%'],
        ['1980s', '1,147 female ÷ 3,891 new', '29%'],
        ['2010s', '446 female ÷ 1,419 new', '31%']
      ],
      answer: 'About 30%',
      means: 'The share climbed until the 1980s, then barely moved for 30 years. Marvel and DC look almost the same.',
      limit: 'This is a 2014 snapshot of fan-made wikis, and DC has only 6 characters dated 2012 or 2013. Only characters marked male or female are counted.'
    },
    {
      id: 'p-history', repo: 'historical-events-excel-analysis',
      mess: [
        ['Row 175, name', 'SinoUnknownJapanese War', 'Sino-Japanese War', 'Every hyphen in the file had turned into the word “Unknown”. That broke 234 rows.'],
        ['Row 150, Buddhism reaches China, year', '0', '68', 'There is no year 0. I looked up the date and wrote down the source.'],
        ['Row 1, Indus Valley Civilization, year', '2600 BC', '−2600', 'Excel can’t put “BC” years in order. It can sort negative numbers.'],
        ['Rows 305 and 649, Fukushima, 2011', 'entered twice', 'kept once', '8 events were in the list twice.']
      ],
      code: ['Power Query', 'if Text.Contains([Year], "BC")\nthen -Number.From(Text.Trim(Text.Replace([Year], "BC", "")))\nelse Number.From([Year])'],
      ask: 'When did most of the recorded events happen?',
      sums: [
        ['Before 1800', '178 ÷ 1,088 events', '16%'],
        ['1800 to 1945', '307 ÷ 1,088 events', '28%'],
        ['After 1945', '603 ÷ 1,088 events', '55%']
      ],
      answer: '55%',
      means: 'More than half of a 4,600-year timeline sits in its last 77 years.',
      limit: 'Someone picked these events by hand. The chart shows what people chose to record, not how much really happened.'
    },
    {
      id: 'p-games', repo: 'video-game-sales-analysis',
      mess: [
        ['Grand Theft Auto V on PC, total sales', EMPTY, 'still empty, never 0', 'Empty means nobody counted it, not that it sold nothing. About 45,000 games are like this.', true],
        ['G-Police on PSN', 'entered twice', 'kept once', '21 rows were exact copies of another row.'],
        ['Wordmaster on DS, developer', EMPTY, 'Unknown', 'The file already uses “Unknown” for this, so the empty ones now group with the rest.', true],
        ['Games from 2019 on, total sales', 'mostly empty', 'labelled Incomplete', 'The source stopped counting most sales after 2018. Only 63 newer games have a figure.', true]
      ],
      code: ['Power Query', 'each if [total_sales] = null then "No" else "Yes"'],
      ask: 'Which year sold the most games?',
      sums: [
        ['2007', '1,268 games with sales', '436M'],
        ['2008', '1,625 games with sales', '538M'],
        ['2009', '1,753 games with sales', '495M']
      ],
      answer: '538 million',
      means: '2008 beat every other year in the file.',
      limit: 'Only boxed copies are counted. Downloads are missing, so part of the fall after 2008 may be people buying online instead.'
    },
    {
      id: 'p-movies', repo: 'Movie-Industry-Analysis-PowerBI',
      mess: [
        ['Fame (1980), budget', EMPTY, 'left out of profit', 'Without a budget there is no profit to work out. 2,161 films had none.', true],
        ['The Shining, released', 'June 13, 1980 (United States)', 'a date and a country', 'Two facts were sharing one cell, so I split them.'],
        ['Das Boot, rating', EMPTY, 'Not Rated', 'Empty, “Unrated” and “Not Rated” all meant the same thing.', true],
        ['The year 2020', '25 films', 'removed', 'The file stops partway through the year, which would look like a crash.']
      ],
      code: ['DAX', 'Median ROI % =\nMEDIANX(FILTER(Movies, Movies[Has Financials]),\n  DIVIDE(Movies[gross] - Movies[budget], Movies[budget]))'],
      ask: 'How much does a typical film earn back?',
      sums: [
        ['All 5,428 films added up', '$363B profit ÷ $195B budget', '187%'],
        ['The film in the middle, Burnt (2015)', '$16.6M profit ÷ $20M budget', '83%']
      ],
      answer: '83%',
      means: 'The typical film earns its budget back plus 83%. A few giant hits pull the overall figure up to 187%.',
      limit: 'Budgets leave out marketing, and cinemas keep part of every ticket, so the real profit is lower.'
    },
    {
      id: 'p-cars', repo: 'Automotive-Analysis-PowerBI',
      mess: [
        ['Price', '0', 'removed', 'These are missing prices, not free cars. 240 listings were pulling the average down.'],
        ['Mileage', '0', 'kept', 'Most of these are 2016 models, so they are probably new cars.', true],
        ['Engine size', 'NA', 'blank', 'Two letters turned the whole column into text, so nothing could be averaged.'],
        ['Model name', 'пасс.', '(passenger)', 'Some model names had Cyrillic shorthand in them.']
      ],
      code: ['Power Query', 'Table.SelectRows(#"Removed duplicates", each [price] <> 0)'],
      ask: 'How much more does a full-drive car cost?',
      sums: [
        ['Full drive', 'average price', '32.1K'],
        ['Front drive', 'average price', '8.8K'],
        ['Full ÷ front', '32.1 ÷ 8.8', '3.6×']
      ],
      answer: '3.6 times',
      means: 'Full-drive cars are listed for 3.6 times the price of front-drive cars.',
      limit: '491 listings don’t say which drive they have, so they are left out. These are asking prices, not final sale prices.'
    },
    {
      id: 'p-space', repo: 'nasa-mission-analysis-using-python',
      mess: [
        ['Rows 792 and 793, Long March 2D, 5 Nov 2008', 'entered twice', 'kept once', 'Each copy had its own row number, so a normal duplicate check found nothing.'],
        ['Launch date', 'Thu Aug 29, 2019', '29 August 2019', '126 dates had no time of day and failed to load. I read them in a second pass.'],
        ['Launch cost', '“5,000.0 ”', '5000', 'A comma and a stray space made the number text.'],
        ['Launch cost, whole column', '3,360 of 4,324 empty', 'used with care', 'Most old rockets have no price, so cost only describes recent launches.', true]
      ],
      code: ['Python', "df['Date'] = df['Date'].fillna(\n  pd.to_datetime(df['Datum'], format='%a %b %d, %Y', errors='coerce'))"],
      ask: 'How quickly did SpaceX become reliable?',
      sums: [
        ['After 5 launches', '2 worked ÷ 5', '40%'],
        ['After 20 launches', '16 worked ÷ 20', '80%'],
        ['After 50 launches', '44 worked ÷ 50', '88%']
      ],
      answer: '40% to 88%',
      means: 'The first three SpaceX launches failed. By launch 50, 44 had worked.',
      limit: 'A partial failure counts as a failure here, so these rates are on the strict side.'
    },
    {
      id: 'p-music', repo: 'Music_Trends_Analysis_using_python',
      mess: [
        ['Whole file', '170,653 tracks', '157,685 songs', 'The same song by the same artist was often in the file more than once. I kept the most popular copy.'],
        ['Artists', "['Dennis Day']", 'Dennis Day', 'A Python list had been saved as plain text.'],
        ['Tempo', '0', 'blank', 'No song has 0 beats a minute. Spotify couldn’t detect it for 136 tracks.'],
        ['Longest track', '90 minutes', 'left out of song length', 'Anything under 1 minute or over 15 is mostly speeches, interludes or full concerts.']
      ],
      code: ['Python', 'df.loc[df["tempo"] == 0, "tempo"] = np.nan'],
      ask: 'Has music really become louder?',
      sums: [
        ['1950s', 'average loudness', '−14.7 dB'],
        ['2000s', 'average loudness', '−7.6 dB'],
        ['Difference', '14.7 − 7.6', '7.1 dB']
      ],
      answer: '7 dB louder',
      means: 'Yes. Loudness climbed for decades, fastest between 1990 and 2010, and then levelled off.',
      limit: 'The collection leans towards Western music and includes a few things that aren’t songs, such as audiobook chapters.'
    }
  ];

  if (!window.HTMLDialogElement) return; // very old browser: the cards still link to GitHub

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) parent.appendChild(arguments[i]);
    return parent;
  }

  var dlg = el('dialog', 'nb');
  dlg.setAttribute('aria-labelledby', 'nb-title');
  document.body.appendChild(dlg);
  var current = 0;

  function leftPage(b) {
    var page = el('section', 'nb-page');
    var title = el('h2', 'nb-title', b.title);
    title.id = 'nb-title';
    title.tabIndex = -1;
    var list = el('ol', 'nb-mess');
    b.mess.forEach(function (m, i) {
      var li = el('li');
      li.style.setProperty('--i', i);
      var was = el(m[4] ? 'span' : 's', 'nb-was', m[1]);
      add(list, add(li, el('p', 'nb-where', m[0]), add(el('p', 'nb-fix'), was, document.createTextNode(' '), el('span', 'nb-now', m[2])), el('p', 'nb-why', m[3])));
    });
    var pre = el('pre', 'nb-code');
    add(pre, el('code', '', b.code[1]));
    return add(page, title, el('h3', '', 'What was wrong with the data'), list, el('p', 'nb-cap', 'One of the fixes, in ' + b.code[0]), pre);
  }

  function rightPage(b) {
    var page = el('section', 'nb-page nb-right');
    var sums = el('dl', 'nb-sums');
    b.sums.forEach(function (s) {
      add(sums, add(el('div'), el('dt', '', s[0]), el('dd', 'nb-sum', s[1]), el('dd', 'nb-res', s[2])));
    });
    var answer = el('p', 'nb-answer');
    add(answer, el('span', '', b.answer));
    answer.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M118 7C66 1 12 16 6 48c-5 30 42 46 98 45 54-1 92-19 90-48C192 18 140 4 84 11"/></svg>');
    var link = el('a', 'go', 'See the full project on GitHub');
    link.href = 'https://github.com/Tarun-Sai99/' + b.repo;
    return add(page, el('h3', 'nb-ask', b.ask), sums, answer, el('p', 'nb-means', b.means),
      add(el('div', 'nb-limit'), el('h3', '', 'What this can’t tell you'), el('p', '', b.limit)), add(el('p', 'nb-link'), link));
  }

  function step(label, i) {
    var btn = el('button', 'nb-step');
    btn.type = 'button';
    add(btn, el('small', '', label), el('span', '', BOOKS[i].title));
    btn.addEventListener('click', function () { show(i); dlg.querySelector('.nb-title').focus({ preventScroll: true }); });
    return btn;
  }

  function show(i) {
    current = i;
    var n = BOOKS.length;
    var shut = el('button', 'nb-close', 'Close');
    shut.type = 'button';
    shut.addEventListener('click', function () { dlg.close(); });
    dlg.replaceChildren(add(el('div', 'nb-book'), shut,
      add(el('div', 'nb-spread'), leftPage(BOOKS[i]), rightPage(BOOKS[i])),
      add(el('nav', 'nb-nav'), step('Previous', (i + n - 1) % n), step('Next', (i + 1) % n))));
    dlg.querySelector('.nb-nav').setAttribute('aria-label', 'Other notebooks');
    dlg.scrollTop = 0;
  }

  // Clicking the backdrop closes the notebook
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  // Put focus back on the card of the notebook that was open last
  dlg.addEventListener('close', function () { if (BOOKS[current].btn) BOOKS[current].btn.focus(); });

  BOOKS = BOOKS.filter(function (b) { return document.getElementById(b.id); });
  BOOKS.forEach(function (b, i) {
    var card = document.getElementById(b.id);
    b.title = card.querySelector('h3').textContent.trim();
    b.btn = el('button', 'nb-open', 'Open the notebook');
    b.btn.type = 'button';
    b.btn.setAttribute('aria-label', 'Open the notebook: ' + b.title);
    b.btn.addEventListener('click', function () { show(i); dlg.showModal(); });
    card.querySelector('.card-body').appendChild(b.btn);
  });
})();
