# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Computer garages in a new career can no longer fly a flag that does not exist yet, such as Catalonia or England.

### Changed

- Running the game from source now needs Node.js 26, and it is type-checked and built with TypeScript 7.1.
- If you have accepted telemetry on the web build, it now also counts which kinds of cars and parts you buy, executive hires, companies leaving the series, more panel tabs, conversations and race settings. Still categories, counts and amounts only.

### Added

- You can now hire executives from the job market: people let go or out of contract, listed beside the newcomers for each role.
- Many more part makers and parts. Each year your garage is offered three makers in each category, including premium makers once your prestige is high enough, and makers can leave the series for a while.
- Every new career has its own car makers and model names, and car makers can leave the series for a while.
- Every new career has its own part figures: a gain is paid for by a drawback or a higher price.
- Car makers lean toward power, low weight or a lower price, and model years differ a little.
- The dealer shows each new car's power and weight.

### Fixed

- The Registry no longer gives away the skill of another garage's executives, mechanics and scouts through their pay. Their salary or wage is now a range that narrows with what you know, as their skill does. Your own people stay exact.
- The Registry no longer gives away another garage's driver through their salary. Unless your own garage paid it, or you know the driver's rating exactly, a contract now shows what the driver is worth as a range that narrows with what you know.

## [0.3.2] - 2027-01-01

**Saves from 0.3.0 and 0.3.1 load and carry on, with the car models renamed. Once saved in 0.3.2 they cannot be opened in an earlier version.**

### Added

- The page now shows a heading, a short description of the game and links back to Nexxus Drako Multimedia while the game loads (and to visitors and search crawlers without JavaScript). It also carries a canonical address, structured data for the game and Nexxus Drako Multimedia, and its own `robots.txt` and `sitemap.xml`.

### Changed

- The libraries and fonts the game is built with are updated. The fonts now come only as WOFF2, which every current browser supports; a very old browser falls back to its own fonts.
- **Choose your cookies on the first visit.** The Cookie settings popup now lets you tick Google Analytics, GameAnalytics and Better Stack one by one the first time you see it, and Save My Choices keeps exactly what you ticked. Accept All and Reject Non-Essential are now equally prominent. If you have already chosen, your choice stands and you are not asked again.

### Fixed

- **Car models have new names.** Many names in earlier versions were real, or close to real. Every affected model now has a fictional one, and your saves are renamed to match when you open them, including the ledger lines for cars you bought. Numbers, plates and records are unchanged. A save opened in this version can no longer be opened in an earlier one.
- The Google Analytics cookies now last up to 13 months, as the Cookie settings popup says (they lasted two years), and stay on the game's own address, with Google's advertising features off. Turning Google Analytics off now removes the cookies completely, including those set by earlier versions, which used to be left behind.
- The page's structured data now describes Nexxus Drako Multimedia in full (logo, description, founder and profiles), matching nexxusdrako.au, so search tools no longer report it as incomplete.
- The About screen now carries Nexxus Drako Multimedia's AI usage disclosure (0RWX level EXECUTE, AI:X) as a third column beside its other statements, and the two flags have a thin edge so their dark stripes show on the dark panel.
- GameAnalytics now starts when you accept it in the Cookie settings popup. Before, it never ran, even if you had accepted it, so if you did, it starts the next time you open the game. Turning it off stops it at once, and the popup now lists everything it sends and keeps.

## [0.3.1] - 2026-12-01

### Fixed

- The About screen now carries Nexxus Drako Multimedia's Acknowledgement of Country and Queer by design statement, with the Australian Aboriginal flag and the Intersex-Inclusive Progress Pride flag, which were missing from 0.3.0.

## [0.3.0] - 2026-11-22

Milestone M7, story and fog of war: rivalries and stories, scouting and what you know about others, racing by the day, a new calendar from Tasmania to Healesville, and cookie settings you opt in to.

**Breaking: saves from 0.2.x and earlier do not load.** The season calendar changed, so a career from before 0.3.0 cannot carry on. The start screen says so and offers a download of your old saves as a backup. Start a new career to play 0.3.0.

### Changed

- **The cap table behind the fog.** The owners of a garage you do not own are now read through the fog. At first you know only who holds the majority (or who holds the most, when nobody has a majority) and who the major owners are; as you come to know the garage you see every owner by name and type, then each owner's stake, votes, asking premium and price as a band that narrows (plus or minus 10%, 5%, 1% and 0.1%), and at last the exact share counts. What you own stays exact. A takeover bid is shown as an estimate of its cost, the votes that would accept, whether it would carry and whether the board would back it, and the real numbers decide only when you launch it. The Registry lists only the holdings you can see yet.
- **Knowing a garage through dealing with it.** A garage you have bought a car from or sold one to (privately or at auction), shared a driver with, or hold shares in is now clearer to read: its prestige and following narrow sooner, the closer in time the dealing was.
- **Road affinity behind the fog.** A driver you do not own now shows how well they read each kind of road (forest, coast, mountain, night) as a word, a range or the exact value, on the Drivers panel and the Registry. The Drivers panel can order free agents by rating, potential or a road's affinity, by what you can read, never by the true number.
- **Hiring through the fog.** The skill of an executive or mechanic on offer is now a reading (a word, a range or the exact value), narrowed by your scouts, and so is their asking pay, which is worked from the reading so it never gives the skill away. A mechanic you employed before is still exact.
- **Old saves no longer load.** The start screen says "Due to breaking changes, your previous saves are incompatible." and offers a download of the old saves as a backup.
- **A new calendar, and every course a real circuit.** The season now starts in Tasmania (the Huon and Channel Loop), then South Australia, Western Australia (at night), tropical Far North Queensland (the Tablelands Crater Lakes Loop, at night), New South Wales and Victoria, ending at Healesville. Mount Nebo and the Black Spur are gone. Four courses used to run out and back along a side road to reach a waypoint, or drive the start and finish lane twice; each is now a closed circuit with under 1% of its length driven twice.
- **Cookie settings are opt-in.** The web build now asks on your first visit, with a Cookie settings popup that lists what is required and what is optional (Google Analytics, GameAnalytics and Better Stack), ticks only the required item, and offers Accept All or Reject Non-Essential. Nothing optional runs until you accept it. The Cookie settings button reopens it with a tick box for each tool and Accept or Cancel. Before, everything ran until you opted out.
- **Places.** Hometowns and headquarters now come from over 5,500 places: every Australian town or locality of 100 people or more outside the capital cities' suburbs, and many more cities abroad (GeoNames, CC BY 4.0). Australian places are written with their state in capitals, such as "Hobart, TAS".

### Fixed

- **Nations that do not exist yet in the Almanac.** The "Nations with the most fans" ranking listed England, Scotland, Wales, Northern Ireland, Catalonia, the Basque Country, Galicia and the Canary Islands as nations, with a raw code for Northern Ireland, and listed most of the world's nations with the minimum of 5 fans. It now lists a nation only while people race or work under its flag (drivers, garages and the paddock) and it has more than the minimum of fans. A region appears on the day it becomes a nation.
- **Flagless scouts, and the garages that had none.** Scouts now have a nationality, so they show a flag in the Registry's Paddock and on their own page, with a hometown and residence. Computer garages now employ scouts too, under the same rules as yours: as many as their prestige can afford (up to four), the same wages from their books, the same retirement age, and their skill is read through the fog.
- **Graphics.** The Ownership table no longer runs the Paid and Since columns together, and a share worth less than a dollar shows its cents. The range bars on a car's kerb weight and tyre width no longer draw red marks over their own label.
- **Personal cash from nowhere.** At the end of the first season your personal cash jumped by millions, because every computer garage's owner dividend was also paid to you. You are now paid only from a garage you hold shares in.

### Added

- **Rivalries.** Drivers who finish a final within three seconds of each other, or who lead the title fight together, build up heat that cools every round. A pair that reaches Spark, Rivalry or Feud is shown on a Rivalries list at the bottom of the Drivers panel with the meetings that built it, and a driver wins up to 50% more fans in a final the rival also races. A driver has at most three live rivalries, and one ends when it cools or a driver retires. Saves from 0.2.x still load and start with none.
- **Series buzz.** The audience of the series grows faster after an exciting season: a title race decided by a small points gap, a different winner in most rounds and live rivalries each add growth, and half of a season's buzz carries into the next as word of mouth. Everyone's fan gains are a share of the audience, so they all get bigger. The Game panel shows the last season's buzz.
- **Stories and event cards.** A rivalry that reaches a Feud becomes a story with a build-up, a showdown the next time both drivers race the same final, and an aftermath. When it involves one of your drivers, a card at the build-up and at the aftermath lets you choose how to answer: your choice moves the driver's fans and reputation and how the two drivers get on. A card you leave passes after the next round, and nothing stops the calendar while it waits. The Drivers panel lists the stories and the cards, and storylines are set in `data/storylines.json`.
- **Around the series and crash highlights.** The press now writes about the whole series after every final: the winner, the big crashes, rivalry meetings and story beats, in the Press tab under Around the series. A crash in a final, or a prelim crash that wrecks an expensive car (a repair bill of 15,000 or more), can make the highlight reel: the two dearest a round give the driver fans, and so fame, and cost 2 reputation points on top of the repair bill.
- **Course map.** The Calendar panel has a map of each course, drawn from its road, with a ring on every overtaking spot and a coloured mark where the crashes, spins, mistakes, wildlife encounters, failures and contact of a played round happened.
- **Ghost record.** From the second season you can pick a ghost for each entry before a round's prelims: an easy ghost two seconds ahead of the run, or a hard one, a top driver's run on the same course last season. The prelims settle it, and the Entries panel says whether the run beat it.
- **Scouting engine (no screens yet).** The rules for how much you know about a driver, car or garage you do not own are built and tested: a knowledge score from scouts, what you have watched, fame, your own standing and past dealings, and how it turns into a word, a range or an exact value. Nothing is hidden on screen yet.
- **Scouts.** A Scouts tab in the Staff panel lets you hire up to four scouts, each with a skill, a focus (drivers, cars or garages) and a yearly wage paid by the round. A scout can be assigned to a driver. What a scout learns is not shown on screen yet.
- **Head of Scouting.** A ninth executive role: their skill makes every scout you employ up to 25% better. Saves from 0.2.x do not load (see the note at the top of this entry).
- **Fog on drivers.** Drivers you do not own are now an estimate: a word (weak, modest, solid, strong or elite) when you know little, then a range that tightens, then the exact number. Scouts (a scout assigned to a driver counts the most), a bigger name, success and watching drivers race all clear the fog, and your own drivers are always exact. The free-agent list and the fair-salary hint follow what you can read, and the Registry driver page shows the same.
- **Fog on cars.** Cars for sale, at the used market, the auction and in the Registry, now show their condition as a word or a range until you know them: scouts, a name and past dealings clear it. An inspection ($1,500) takes one car to exact while its seller still owns it, and a car you own is always exact.
- **Fog on garages.** A garage that is not yours shows its prestige and following as a word or a range in the Registry until you know it well, who its sponsor and supplier are stay hidden until then, and the skill of the executives and mechanics who work for it reads the same way. Your own garage and the people who work for you are exact.
- **Fog on deals.** What a sponsor, an executive or a supplier is worth in a negotiation is now a range rather than a single figure. It narrows as you build a relationship with them, hire scouts and make deals with them again.
- **Fog on the Game panel.** The Game panel no longer shows another garage's cash, and shows the most prestigious garage's prestige as a word or a range. Your own garage is exact.
- **Prelims a day at a time.** The Calendar panel has a switch, **Stop after every prelim day**. With it on, Continue plays one prelim day and stops, and the calendar lists each of the seven days with its date (wet days push them back). With it off, which is how it starts, Continue plays the prelims through as before. Each day is played on its own date, so the days in between happen on the days they belong to.
- **Contact is a Sportsmanship penalty.** Causing contact in a final no longer adds 5 seconds. It earns a Sportsmanship penalty (Minor to Egregious, mostly Minor) taken as places at the flag, shown in the feed and the news.
- **The Easy ghost's target.** With the Easy ghost picked, the Ghost record shows the lap to aim for: what that driver and car should manage on the course, less the two seconds the ghost runs ahead. It is a guide only and changes nobody's lap.
- **Scouts from the Registry, and the Head of Scouting's tips.** The Registry page of a driver, car or garage you do not own has a box to assign one of your scouts to it. A Head of Scouting now tells you of up to three young drivers (21 or younger, not yours) whose potential reads strong, on the Scouts tab. The tip uses the reading you already have, never the true potential.
- **The Head of Scouting hears of drivers on the rise.** The tips on the Scouts tab now name young drivers whose results are improving (the last two finals against the ones before), with the places and a reading of their potential, never the true number. A better Head hears of more of them, up to three.
- **Scouts have an age and retire.** A scout on offer is aged 28 to 58 and retires at 65, when the season starts. Their assignment is freed, their wages stop and the Scouts tab reports it. Scouts now appear in the Registry's Paddock tab with a page of their own, and move to the Ex-Paddock when they leave. Saves from before this give their scouts an age.
- **A salary hint is never blank, and the Game panel's totals are readings.** The fair salary beside a free agent you know little about is the range their word covers, instead of "unknown". The Game panel's total cash and average prestige are now readings too (your own garage counted exactly, the others through the fog), so they can no longer be used to work out another garage's figure.
- **Watch races by default, and settings that stay.** The Calendar panel has a second switch, **Watch races by default**: with it on, Continue opens the Race screen when the prelims or a final are due so you can watch them. It and **Stop after every prelim day** are now kept for next time. Watching the prelims, play stops after one of your runs ends in a crash, and the penalties given in the prelims are listed in the Race panel when they end.
- **Signed drivers no longer disappear.** The Drivers panel shows the best 25 drivers without a seat, so a driver you signed who read lower than the best 25 was signed but could not be found to seat. Drivers you have signed now always show first, however low you read them, then the best 25 free agents.
- **A banned driver's entry is DNS.** When a Palpably Unfair Act bans a driver, their whole entry, car included, sits the banned rounds out and shows as DNS (did not start) in the results.
- **Penalties.** Every sporting penalty is on one scale: Minor, Major, Severe, Flagrant and Egregious, each worth 5% of the fastest lap in the prelims and one place in a final, named for its type (Drone, Technical, Sportsmanship). Ignoring a drone's stop signal after a crash now earns a Drone penalty, and a car over the tyre or road-legality limit takes a Technical penalty at the step its overage falls in instead of being thrown out. A penalty never drops a car below the last finisher. Very rarely, a Palpably Unfair Act (or an obviously illegal car) disqualifies a driver from the race and bans them from up to twelve more.
- **A new career matches a reloaded one.** The computer garages now have their executives, facilities, sponsors and suppliers from the first day of a new career, as they already did when a save was opened, so saving and reloading no longer changes the money a round settles.
- **Live map.** The Race panel shows the course with every running car on it as the final plays, your own cars larger with their numbers, and coloured marks for the crashes, spins, mistakes, contact and failures of the lap, with an orange mark where a drone held a car behind a crash.
- **Plans for prelim runs.** Before each of your runs in the prelims you can tell the driver to **Attack** (a little quicker, more likely to make a mistake or crash), run **Steady**, or **Conserve** (a little slower, safer). The plan is shown under **Your runs** in the Race panel, holds for that run only and is kept in your save.
- **Answering a warning light.** When your car gets a mechanical warning in a final, the race stops and tells you: save the car and it limps on slowly, or it fails in the next sector. The same box shows the call buttons for the cars involved in a contact, a drone stop or the rain.
- **Calls in a final.** On a final you are watching, each of your cars in the timing tower has **Push**, **Balance** and **Save** buttons (and **Auto** to hand the car back to the computer). Pushing gains pace at the cost of tyres and risk; saving does the opposite. A call holds until you change it and is kept in your save. It moves a car a few places over a race and does not decide it.
- **Watch the final.** The new **Race** panel starts the next final and shows it as it happens: a timing tower with each car's position, gap, last sector time, tyres and call, the weather, and a feed of crashes, contacts, spins, passes and failures. Play it a sector at a time at three speeds (it pauses itself at a crash, a contact or rain), or step a sector, a lap, to the next incident or to the flag. The result is the same as letting Continue run it.
- **Watch the prelims.** The **Race** panel now watches the prelims too: each day's runs as they come in, the classification so far with the line under the 15th place, and the crashes and mistakes. Play them a lap at a time at three speeds, or step a run, ten runs, a day or to the end. The results are the same as letting Continue run them.

## [0.2.0] - 2026-11-10

Milestone M6, depth: the garage as a business, its people and a calendar to run it on. Saves from 0.1.x still load: the game date moves from where the save left it, morale starts at 50, every garage is given its owners and every computer garage its business when the save opens, and years already played are summed into the ledger.

### Added

- **A calendar.** The game has a date. **Continue**, **+1 day**, **+1 week** and **Next event** in the top bar replace the buttons that ran the next prelims or final: Continue runs what is due today or skips to the next day something needs you, and days and weeks stop early at any event. A Calendar panel lists what is coming. The Run next prelims, Run next final, End the season and Start next season buttons appear in place of Continue on the day each is due.
- **Daily life by the day.** Each day that is not a race day, your cars earn delivery pay (about $167 a car), pick up road wear (40 km) and train their drivers on the roads at home, so skipping days and weeks matters. A season comes to about the same as before.
- **Social occasions on real dates.** The season opening on 31 March, the sponsor dinner, press day and paddock party ten days after the finals of rounds 2, 3 and 4, and the closing ceremony from 11 November. Each stays open for a few days, Continue stops at each, and the Social tab says when the next one is.
- **Tiers and a spot market.** Sponsors and suppliers come in five tiers (local, regional, national, continental, global), with three continental title sponsors and a continental supplier for each of electricity, water, race fuel, travel fuel and logistics. A garage can also buy on the spot market.
- **Outages.** A supplier that is not reliable can fail. A power cut idles part of the crew for a round, a fuel shortage halves the practice laps, and late transport costs the cars their first practice day. The Operations panel shows the chance and warns before a round.
- **Facilities.** Build and upgrade seven facilities in the Operations panel, each from level 1 to 5, paid for at once and with a running cost every round: workshop bays, the dyno and data room, the driver simulator, the tyre and parts store, the solar array, water tanks and the transporter fleet.
- **Executives.** They retire (at 60 to 70) and rivals poach them, and a Chief Executive makes your garage's prestige gains count for up to 25% more.
- **Ownership.** Every garage has a cap table, a valuation, a board and a season target. Raise money in funding rounds (a Seed round, then Series A to D), pay dividends, buy shares back, buy stakes in other garages and bid to take a garage over. Over half the votes means control, a quarter blocks the big decisions, and a vote of no confidence is shown after two missed targets (it has no effect yet). The Ownership panel has Mine, Cap table and Investments views.
- **Computer garages are businesses.** Each has executives (as many roles as its prestige allows), facilities, a sponsor and an electricity supplier, shown on its Registry page. A garage with cash to spare pays half of its profit to its holders each year, and your share is paid into your own cash.
- **The ledger.** The Ledger panel keeps a summary of each financial year (closing on 11 November) for every garage, grouped into racing income, commercial income, race running costs, premises, people and assets, with a year picker, the change on the year before, and a Transactions tab that lists every movement of cash and exports it to a CSV file.
- **People.** Mechanics and executives have a morale from 0 to 100 that moves each season with their pay, the garage's results, its facilities and (for mechanics) the workload, changes their work by up to 5%, and may make an unhappy mechanic leave. The Staff panel has a Contacts tab (everyone the garage has dealt with and what they are to you: a friend, an acquaintance, a rival or an enemy), a Social tab (talk to someone you know or meet someone new at each occasion, in a warm, direct, bold or discreet manner) and a Press tab (six journalists and the four commentators write a headline about the garage after every final, in a tone set by how they see you, and a warm view wins fans while a cold one loses them).
- **The Registry.** A Paddock tab groups people by job, an Ex-Paddock tab lists everyone who has left with the years they were active, and every sponsor, manufacturer, parts supplier and utility supplier has a profile (where it is from, how far its reach goes, how it sees your garage and the shares it holds). Every executive, staff member and shareholder has a profile too.
- **Records.** Almanac rankings of the most fans for drivers, cars, garages and nations, and of the most prestigious garages. Attention flags: when a driver's prelim run beats what their car should manage by a wide margin, the ATTN pennant shows in the results and on the driver's and garage's pages, wins fans and grows the series audience.
- **Names.** Many more names and 43 more nations and cultures, 58 in all (Latin America, Europe, East, South-East and South Asia, the Middle East, Africa and the Pacific), with Australia keeping 60% of the weight and a filter for offensive words.
- A work-of-fiction disclaimer in the About screen, the README and the press kit, and the Last Combustion logo as the header of the start page.

### Changed

- **Declared AI:X.** The project declares its AI use on the [0rwx](https://0rwx.com/) scale at level X (AI made, the owner curates), with the logo in the README and the credit in `CREDITS.md`.
- **Ties in a championship** are broken by countback on final places (most wins, then most 2nds, through to most 15th places), then the better average prelim finishing position, then prestige, then valuation, then a draw from the career's seed. This applies to every table.
- **Put your own cash into the garage.** The Ownership panel can move your personal cash into the team as capital (a gift, not shares, so nobody is diluted); it shows on the ledger's finance line. An Australian flag now puts your headquarters at your base, and the nation tables show flags.
- **A Game screen.** A status page like Football Manager's: the facts of your save, counts for the world and the series (fans included), the state of play, your garage's record, and a dated chronicle of every champion, your wins and deaths outside racing.
- **Dividends are paid by themselves.** When the season closes your garage pays the year's dividend (half of the operating profit, within its cash, and nothing after a loss). The Pay button is gone.
- **Missed conversations happen anyway.** When a social occasion ends with talks unspent, they are held at random (a random manner with a random contact, now and then someone new), and the Social tab says you missed them.
- **The press moves your fans whatever it thinks of you.** A journalist who does not know the garage still reports the result: a win wins 60 fans, a podium 30, points 10, and a day with none loses 20.
- **Drake Motorsports, Pyra Drake and her car are not in a new career.** They return with the Founder's career, and as Legends in the Hall of Fame later. A new career still has 96 garages and 313 drivers. Saves made before keep what they have.
- **A garage named for a place is from that place:** its flag and headquarters are there (it still races from an Australian base). A garage with a family name in its name belongs to someone with that name (or, with two, one of them or both, chosen by the seed).
- **People can die outside racing** (a road accident, an illness, a fall, a fire, an accident in the water): drivers, mechanics and executives roll once a year, and each death is in the news. A dead driver's or executive's shares pass to the garage's family, or go back to the garage and are cancelled. Your own owner is exempt until succession is built.
- **The almanac and results screens** are tidier: the used car market is out of every ranking, titles read "Drivers with the most fans" and "Most prestigious garages", results rows have two lines (entry over garage, car over plate) with the weather and dates of the round, and the Registry no longer repeats prelims and races, which live on the Season panel. The number in a black box is centred.
- **More sponsors and suppliers, three on offer.** The game has 36 sponsors (up from 15) and 40 utility suppliers (up from 20). Each season you are offered three sponsors, and three suppliers in each category, at random: the ones whose tier suits your prestige and that you get on well with are likelier, and they are listed by tier, then by name. Sponsors and utility suppliers also leave the series for one to three years and come back, like garages and drivers, but never for good (not while they hold a deal with you).
- **The paddock is more alive.** Every executive, mechanic and shareholder has a flag, a hometown and a residence, and every manufacturer, sponsor and parts supplier a headquarters (82 places in 41 more nations are in the game for them). A shareholder is listed once, with the garage where their stake is worth most (an owner, the garage they own). Computer garages keep a crew of mechanics, one for each car they enter, paid for by their sponsor.
- **A job market.** Mechanics and executives who are let go, quit or whose contract ends go back on the market and stay in the Paddock (listed as looking for work) until they retire: after two full seasons out of work, at retirement age, or by dying. You can hire them again as the same person, and so can the computer garages. Someone poached by a rival has a job, so they are not on the market.
- **Drivers invest.** Drivers who are still racing put half of what they have won into shares of a computer garage. They join the Paddock when they retire, with a profile for their holdings that links back to their racing career.
- The game is fully fictional, with no mapping to real cars or makers. The starting roster is unchanged, at 31 manufacturers and 96 models.
- Generated names are checked for offensive words and infamous people, not against real drivers: a random name may match a real driver's name by chance.
- The Money panel is now the Ledger panel.
- **Better Stack** can now collect usage and errors from the web build, under the same privacy notice as the other tools (it runs unless you opt out, and the script is never in the page itself), reports uncaught errors through the Sentry SDK (the error and where it happened, with no breadcrumbs, page details or user), and the Worker's traces and logs go to Better Stack too. The privacy text names it.
- **Analytics are opt-out.** The web build counts how the game is used from your first visit, with a notice and an Opt out button (before, nothing ran until you accepted). Opting out is kept, and Privacy settings changes it later.
- The release site is served by Cloudflare (Workers & Pages) from `main` instead of GitHub Pages, and builds on Cloudflare drop the telemetry keys unless the branch is `main`, so a preview collects nothing.
- Scouting and fog of war, and the story and feedback layer, are planned for 0.3.0, and the 2036 expansion and the career modes move back one milestone each (0.4.0 and 0.5.0). Ratings stay exact until 0.3.0.

### Removed

- The GitHub Pages deploy workflow and its domain file.

## [0.1.2] - 2026-11-06

### Changed

- About a third of new garages (31%) now fly a foreign flag, up from about one in eight, because the share now counts every garage that is not Australian. One foreign garage in ten flies a flag drawn from every flag in the game, not only from the nations we have name lists for. Saves you already have keep the garages they have.
- The logo and brand art are licensed CC BY-SA 4.0 (see the Credits tab); the name and logo stay trademarks.

## [0.1.1] - 2026-11-06

### Changed

- Points always show one decimal place (145.0, not 145), and the Points, Wins and Prize columns are right-aligned in the standings and on the race results screens.
- Race numbers with a gold or silver border now have a thin black outline outside it, and the champion's black box has black digits inside the gold ring.

## [0.1.0] - 2026-11-06

The first release: a playable first season of The Last Combustion of the Petrol Engine, in your browser.

- Start a Garage owner career. Choose your name, your garage's name, flag, Australian base state and colours, then pick a brand-new starter car and one of five unknown driver prospects.
- A world of 96 garages and 313 drivers racing six rounds a season on closed Australian roads: seven days of prelims, then a final, simulated sector by sector. Finish the season and start the next, for as many seasons as you like. Drivers grow and retire, garages open and fold, and contracts and race numbers roll over.
- Cars: buy new from dealers, from the used market and at the auction house, with proxy bidding. Fit upgrade parts under the road-legality score and the tyre-width Equalizer, service them, and fully restore a worn chassis (each restoration costs more and leaves a higher minimum wear). Cars that grow too old without scoring, or are worn out by restorations, retire.
- People: sign, train and develop drivers, hire mechanics and executives, and negotiate with a title sponsor, part makers, car manufacturers and the suppliers of electricity, water, fuel and freight.
- Money: prize money, sponsor fees, merchandise, delivery driving between rounds and running costs, with a ledger of where it went. The Drivers' and Garage Championships each pay $10,000,000.
- Results: full results for every prelim and race, all five championship tables, and season awards.
- The Registry: a profile for every driver, car, garage, prelim and race, with flags, years active, race numbers with gold and silver borders, trophies and shields. Each list is split into champions, race winners, active, retired and obscure entries. Names, plates, numbers and rounds link to each other. Trophies and shields also show in the driver and car headers, and garages show a star for each Garage Championship.
- The Almanac: the champions and awards of every season, and record leaderboards.
- Australian licence plates in each state's own format, and flags beside every driver and garage.
- Save to a browser slot, load it back and export your career as a file.
- An About screen with the credits and this changelog, a Feedback button that opens the issue form on GitHub, and the Roboto typefaces bundled in the game.
- Made for a computer: on a phone or tablet the game says so once, and lets you carry on anyway. The panels are wide enough to read on a tall 1080 by 1920 screen.
- Runs in the browser with no account. Anonymous usage data is collected only if you accept the privacy prompt.

Not in this release: the Junior Series, ownership and the cap table, facilities and outages, scouting, the story and press layers, race calls and the other career modes. See the [Game Design Document](https://github.com/NexxusDrakoMultimedia/Last-Combustion/blob/main/docs/GAME_DESIGN_DOCUMENT.md) for what is built and what is planned.
