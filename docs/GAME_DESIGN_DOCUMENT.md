# Last Combustion: Game Design Document

Nov 2, 2026 · @Pyra Drake

## Overview

**Last Combustion** is a racing driver management and car upgrading game about a 2031 racing series for road-legal combustion cars, run on closed Australian public roads. It is loosely inspired by the anime/manga *MF Ghost*; all names and branding are original. The short pitch is *Dwarf Fortress meets MF Ghost meets Aussie car culture*: a world that keeps running and remembers everything, a series of road-legal cars on closed roads, and a garage culture that is unmistakably Australian.

The game's full name is **The Last Combustion of the Petrol Engine**, or **Last Combustion** for short. The series it is about has its own full name, **The Last Combustion of the Petrol Engine World Motorsports Championship**, also shortened to *Last Combustion* in everyday use.

The player runs a garage: buying and tuning cars, signing drivers, chasing sponsors, and fighting through a 300+ driver preliminary field to reach the final. It is as much a garage simulation as a racing simulation and a driver manager: the player hires mechanics and executives, negotiates with the companies that supply power, water, fuel and freight, builds facilities, decides who owns shares in the garage, and deals with the people around it, from investors and journalists to their own family.

**Tagline.** "Racing team simulation game based in a post-petrol world, where the last petrolheads ply their craft." It is the official tagline: it appears on the title screen, the store page, the repository and every public page (see "Branding and marketing").

**Design pillars**

- **Driver over horsepower.** The tyre-width Equalizer means smart setup and driver skill beat raw power.
- **Rise from nobody.** Every driver starts in a huge field; a gold border is earned, never bought.
- **Every upgrade is a trade-off.** Parts and weight change your tyre-width limit, your costs and your door sponsors.
- **The car tells the story.** Trophy decals, garage names and supplier logos make a car's history readable at a glance.
- **A garage is a business.** Staff, suppliers, utilities, facilities and ownership matter as much as lap times: the player can win races and still lose the garage (see "Garage operations" and "Ownership and the cap table").
- **People make the paddock.** Everyone is a character with moods, history and relationships, and a career runs from employee to owner to dynasty (see "People and relationships").

## Technical Stack & Architecture

- **Core Technologies:** Coded in TypeScript, Tailwind CSS, React, and Zustand.
- **Database Storage:** Web application using SQLite (via WASM/SQL.js in-browser with persistent local database save states).
- **Desktop Deployment:** Designed for web execution first, with Electron desktop builds for Windows, macOS and Linux. There is no Steam release (see "Licensing and distribution").
- **Licence:** GNU GPL v3 or later.
- **Development Model:** Fully single-player management game.

## Game modes

The game has three career modes (and a fourth planned, the Employed manager), all endless and all starting as an underdog with one cheap road car, a small budget and no prestige.

| Mode | The player is | Controls |
| --- | --- | --- |
| Garage owner | The owner and manager of a garage | Cars, drivers, sponsors, suppliers and race calls for every entry |
| Owner-driver | A garage owner who also races one of its cars | Everything above, plus their own driver's development and career |
| Driver manager | A single driver managing their own career | Their car, contracts with garages, sponsors and their own race calls |
| Employed manager (planned) | A manager or executive on a computer garage's payroll, with options and a path to ownership | The part of the garage the role covers; buys shares and works towards a takeover or a garage of their own (see "People and relationships") |

- **Endless play.** Seasons continue past 2036, with drivers ageing and retiring and new generations arriving.
- **Fictional brands.** All cars and manufacturers are fictional, so no licensing is needed.

## Careers over time

The player's character ages like everyone else, and the career carries on when the character's role changes. The world is never lost.

**Death**

- Characters die only of age or illness. Race deaths are not modelled: drones and rescue crews keep them out of the game, and a serious crash causes injury and time out, not death.
- Annual chance of death (the design): 0.2% under 60, 1% at 60–69, 3% at 70–79, 8% at 80–89 and 20% from 90. Old age is not modelled yet, so these figures are not in the game (see "Planned" below).
- **Deaths outside racing.** Each year, at the rollover, every driver who has not retired, every mechanic with a job and every employed executive rolls once for a death outside racing: a flat 0.15% (`season.deaths.chancePerYear` in `data/balance.json`), from a stream named for the year, the kind of person and their id. The cause is one of a road accident, an illness, a fall, a house fire or an accident in the water, and the day is in the year just gone. The `death` table (schema version 50) records each one. A dead driver retires and their seat goes to a rookie as with any retirement; a mechanic or an executive leaves; the news strip reports each death.
- **Shares of the dead.** A driver or an executive who holds shares in a garage leaves them behind (`passOnShares`, `src/db/deaths.ts`). If the garage has a family holder, half the time (a stream named `inherit:<year>:<kind>:<id>:<holding>`) the family inherit them as ordinary shares; otherwise, and always for options, the shares go back to the garage and are cancelled, so every other holder's stake grows.
- **Who does not roll.** The player's own owner never rolls, because there is no succession yet to take over from them. Computer garages' owners and families are names only, so they do not die yet.
- **Planned (M8, slice 2 of [the M8 plan](M8_PLAN.md)).** Everyone can die, at random and of old age (drivers, staff, executives, owners, family and investors); the player's owner can retire and die, of old age only; shares and roles pass on and legacies are carried on, with heirs as the first piece of family and dynasty.

**Garage owner**

- If the owner dies, or the player retires them (allowed in any off-season), the player creates a **new character** who takes over the same garage in the same world: its cars, drivers, cash, fans and records. The successor can be a relative (sharing the surname) or an unrelated buyer.
- A new owner is created like any other owner (age 18 to 50) with a new name, gender, date of birth and hometown. The garage keeps its name, flag and colours, which the successor may change.
- Handover is not free. Relationships with sponsors, suppliers and drivers each drop by 20 and recover through normal dealings. A headline and a memorial mark the change.

**Owner-driver**

- When the owner-driver retires from racing (any off-season after at least one season, and forced at 50), the same character becomes a **Garage owner**. Their driver record stays in the history, they keep their fans (which fade after retirement as in "Fans"), and the garage's seat is filled by a driver the player hires.
- From then on the character follows the Garage owner rules, including succession.

**Driver manager**

- A driver can **found a garage at any time**, including mid-season, and becomes an **Owner-driver**. The driver's contract with their old garage must be bought out at its release fee or run to its end, and the new garage's entries start from the next round after its entry fees are paid.
- **Founding fee:** $50,000, paid from the driver's cash.
- **Funding that carries over** depends on fame and reputation: `carry % = clamp((fame + reputation) ÷ 200, 20%, 100%)`. The new garage starts with `(cash − fee) × carry %`. The rest stays with the driver as a personal reserve, which they may lend to the garage later at no interest. Personal sponsorship deals transfer at `carry %` of their remaining value if the sponsor agrees (see "Negotiations").
- The garage also starts with 25% of the driver's fans, and prestige of `1 + fame ÷ 10`.
- A Driver manager who retires can either found a garage the same way and continue as a Garage owner, or end the career with a retrospective and Hall of Fame entry if they qualify.

**Each save is a universe**

- A save holds one self-contained universe: its own world, history, Registry, Almanac, records, rivalries and storylines, built from its master seed. Saves never share anything, and nothing carries between them except the player's settings and achievements.
- The universe goes on without the player. The series, the other garages, the drivers and the history do not stop when the player's career does.

**When a career fails**

- **Failure ends the career, not the universe.** A garage can go bankrupt (cash below zero with no way to pay its bills at a season's end, after a sale of its cars and a bank-style bailout that the player may refuse), the owner or driver can die or retire with no one to carry on, or the player can simply walk away from the garage. The garage then ceases to operate (its closing year goes in the Registry, as in "Records and history"), its cars and staff are sold or released into the world's markets, and its history stays.
- **The player then chooses between three paths:**
  - **Reincarnate in the same universe** as a **new character**, who may be a relative of the old one (sharing the surname and some history) or unrelated, in an existing garage or in a **new, unrelated garage** that the new character founds. Rivals, sponsors and records carry on, and the new character starts with their own reputation and, as in "Starting conditions", the usual start for their role.
  - **Take over an existing garage** in the same universe (as a new owner), if one is for sale or has failed and left a vacancy.
  - **Reset the universe**, which deletes the save and starts a new one with a new master seed.
- **The old career is remembered.** The failed career appears in the universe's history and Hall of Shame or Fame as it deserves, the Registry and the Almanac keep its entries, and the commentary and headlines may refer to it.
- **Achievements and the Founder's career.** Achievements are not lost when a career fails, and reincarnating does not count as starting a new game for achievements that need one.
- **Data.** The `character` table's `end_reason` gains a `bankrupt` and an `abandoned` value, and the garage's `closed_year` is set when it stops operating.

## Setting

The year is 2031. Combustion cars are still legal and everyday on Australian roads, and every car in the series is a road-legal car its owner actually drives.

- **Road cars, not race cars.** Entries must be registered, road-legal combustion cars. Most are their drivers' daily transport, and some even do delivery driving in them between rounds.
- **Closed public roads.** Rounds run on real Australian roads closed for the event: mountain passes, coastal highways and forest roads.
- **Drone broadcast.** No roadside spectators are permitted, to reduce the risk of spectator casualties. Instead, drones follow the cars around the course, and every run and race is streamed live worldwide over the internet. Overtakes, near misses and comebacks build each driver's fame.

## Safety drones

The same drones that film the series also act as its marshals, warning drivers and calling in rescues.

- **Faster car approaching.** A drone moves into the driver's view and flashes a yellow signal when a faster car is catching them.
- **Course blocked.** If an accident obstructs the course, a drone stops and shows a stop signal to the following car.
- **Rescue.** The drone sends an image of the crashed driver to the operations centre, which dispatches a rescue team.
- **Capability.** The drones are high-performance and fully autonomous, with a top speed of 180 km/h (about 112 mph).
- **Penalties.** Disobeying a drone's signal is penalised on the penalty scale (see "Penalties and the darker side"): a share of the leader's lap time in the prelims, which is minutes, not seconds, and places in a final.

## Penalties and the darker side

**The penalty scale (built).** Every sporting penalty is on one scale of five levels, in order: **Minor, Major, Severe, Flagrant, Egregious**. Each step is worth 5% of the leader's lap time in the prelims (so 5%, 10%, 15%, 20% and 25%, added to the offender's time; the leader's lap is the fastest run of the round) and one place in a final (1 to 5 places lost at the flag, counted from where the car finished on the road). A penalty never drops a car below the last place of the field (15th, or 20th once the final is bigger) or below a car that retired, and in the prelims a time penalty never drops a runner below one who did not finish (a crash has no time, so it always ranks below every runner who set one). Only a disqualification takes a car out of the order altogether. A penalty is named by its level and its type: **Drone** (ignoring a drone's signal), **Technical** (a car over a limit at scrutineering) and **Sportsmanship** (causing contact in a final), as in Major Drone, Severe Technical or Egregious Sportsmanship. New types are added in `data/penalties.json` as more rules need them (`src/sim/penalties.ts`).

**The Palpably Unfair Act (built).** A sixth penalty, above Egregious and very rare, and not a step on the scale. It disqualifies the offender from the race (no time, no place, no points, no prize) and may keep the driver out of the next races: 0 to 12 of them, mostly few. The ban is on the driver (`driver_ban`, `src/db/bans.ts`): their whole entry, car included, sits each banned round out and is written as **DNS** (did not start) in the results, with no time and no place, and no replacement driver is fielded, and the ban ticks down by one for every round sat out and ends when it reaches nothing.

**Drone (built).** When a crash blocks the road, a runner or car held behind it by the drone's stop signal may run it. The chance is a base chance (8% for a prelim runner, 5% for a car in a final), raised by how hard the driver is pushing (Attack or Push) and lowered by their composure, so a calm driver saving the car almost never does. How bad it was is drawn mostly Minor (weights 50, 28, 14, 6 and 2 for Minor to Egregious) and, in about one case in 330, a Palpably Unfair Act. In the prelims the penalty is added to the run's time; in a final the car skips the hold (so it gains the time) and drops the places at the flag. Each driver draws from a stream of their own, so no other draw in the race moves.

**Sportsmanship (built for contact).** Causing contact in a final is a Sportsmanship penalty, in place of the fixed 5 seconds it used to carry. How bad it was is drawn mostly Minor (weights 70, 22, 6, 2 and 0 for Minor to Egregious, `sportsmanship.contactWeights` in `data/penalties.json`) and it is taken as places at the flag. The car still loses pace to damage and the car in front still loses a few seconds. Blocking and unsporting conduct to rivals or the press are not built.

**Technical (built).** Scrutineering no longer simply refuses a car. How far a car is over its tyre limit, in millimetres, and how far its road-legality score is below zero decide the step: tyres up to 3, 8, 15 and 25 mm over, and a legality shortfall of up to 5, 15, 30 and 50, are Minor, Major, Severe and Flagrant, anything over that is Egregious, and a car 40 mm or more over on tyres, or 80 or more short on legality, is obviously illegal and takes a Palpably Unfair Act (the worse of the two measures counts). The Technical penalty is applied in the prelims (a share of the fastest lap) and again in the final if the car is still over the limit at its start (places lost). The numbers are in `data/penalties.json`.

**The darker side (design direction, not built).** The series has a darker side: cheating, gamesmanship and sabotage. They are the other things that earn penalties, and they all feed the same scale and its Sportsmanship type. The direction, which the owner has settled: cheating is built first (M8 slice 5), then gamesmanship and sabotage after it.

- **Cheating** is breaking the rules on purpose: parts that hide an illegal gain, falsified wear or weight, and tuning past the limits, with a chance of being caught at scrutineering that rises with how far over the car is and with how hard the technical team (Declan Marsh) is looking. Being caught earns a Technical penalty, or a Palpably Unfair Act when it is obvious.
- **Gamesmanship** is bending the spirit of the rules without breaking them: leaning on a rival at the start, slow-rolling the course to block a following runner, feeding the press, and playing with the drones' signals. It costs reputation and relationships before it costs time, and a flagrant case earns a Sportsmanship penalty.
- **Sabotage** is harming a rival: tampering with their car or data, poaching or bribing their people, or leaking their plans. It is rare, risky and expensive if proven, and a proven case is a Palpably Unfair Act with a ban for the people involved and a heavy fine and reputation hit for the garage.
- Computer garages and drivers take part by their profile (a ruthless garage cheats and sabotages more), so the world has a dark side the player can meet, be tempted by and be hurt by. What the player can do, how they are caught, and what it costs are the open questions in `docs/M7_OPEN_QUESTIONS.md`.

## Season calendar & Timeline

The season runs annually from **March to October**. It consists of six rounds on Australian roads, travelling around the country: it starts in Tasmania, crosses to South Australia and then Western Australia, goes up to tropical Queensland, comes back down through New South Wales and finishes in Victoria at the series' home town, Healesville. The calendar is meant to show the whole country: two coastal courses, two mountain courses, two rainforest and hill courses, cool temperate and tropical weather, and two rounds run at night. Every course must be a mountain or road course with a lap of 10 to 80 km on sealed (paved) public roads only, with no dirt or gravel, and every course is a closed loop (no out-and-back or point-to-point courses). Urban street circuits are not allowed.

- **Pyra Drake's Birthday & Season Start:** Pyra was born in 1996, celebrating her 35th birthday in Season 1 (2031) and her 40th birthday in Season 6 (2036). The first day of Round 1 practice and the opening ceremony always takes place on her birthday, **March 31st**.
- **Season Wrap:** The racing season concludes in **mid-October** after Round 6.
- **Closing Ceremony & Festival:** The Closing Ceremony, Awards Gala, and opening day of the week-long **Drake Motorsports International Motoring Festival** in **Healesville, Victoria** (HQ town of Last Combustion and Pyra's hometown) always take place on **November 11th**.

**The game calendar and time controls.** The player moves through a calendar with time controls, like those of Football Manager, instead of pressing a button for each phase. What is in the game and what is not yet is listed after the design below.

- **A date that moves a day at a time.** The game date advances one day per tick. Everything that happens on a day (the daily life of drivers, a negotiation's answer, a contract running out, a part arriving, a supplier outage, the financial year closing on 11 November) is settled by that day's tick, from the career's seed and the date, so skipping a week gives exactly the world that seven single days give.
- **Controls.** The top bar shows the date and four controls: **Continue** (go on until something needs the player), **Next event** (skip to the next scheduled event on the calendar), **Day** and **Week**. A skip always stops early for anything that needs the player: a round beginning, an offer or a negotiation answered, a contract about to run out, a social occasion, an outage, a board message, the end of the financial year.
- **Races are events on the calendar.** A round is a run of dated events: practice from the round's start (31 March for round 1), seven prelim days, and the final. The Run prelims and Run final buttons go. The player skips to the event, and on its day **Continue** runs it (the prelim day's runs, then the final), with the result shown as it is today. Between rounds the days are the player's to use: upgrades, training, hiring, deals and social occasions.
- **A calendar to look at.** A Calendar panel shows the month with the rounds, the prelim days, the occasions, the contract and negotiation dates, the financial year end and the festival, and what is coming in the next fortnight.
- **Dated occasions.** The social occasions move from "after round N" to dates: the season opening on 31 March, the sponsor dinner and press day in the weeks between rounds, the paddock party before the final round, the closing ceremony and the start of the festival on 11 November.
- **How it works in the game.** The game date is `career.game_date`. The top bar's controls are **Continue** (runs what is due today, or skips to the next day something needs the player, past the dates that only mark a day), **+1 day**, **+1 week** and **Next event** (which stops at every event). A skip moves one day at a time, stops early at the next event, and does nothing while a prelims, a final, the end of the season or the next season is due. The events are, for each round, practice (a marker), prelims and the final, then the end of the season on 11 November and the start of the next on 1 February; a final's date follows the prelims, which fix it. **Prelim days (built).** Once a round's prelims are started (`startPrelims`), the weather has settled the dates, so the single prelims event is replaced by a prelim day for each of the seven (`prelim_day`, kept in `race_state.plan`, migration 0063), the final's date is fixed, and the calendar stops on each day in turn. **Continue** plays the prelims through in one go by default; **Stop after every prelim day** in the Calendar panel makes it play one day and stop. A second switch, **Watch races by default**, makes Continue open the Race screen when the prelims or a final are due instead of running them without watching. Both are off by default and kept with the player's saved settings on this device (`src/platform/settings.ts`). Each day is played on its own date, so the days between prelim days (delivery work, training, the press) happen on the days they belong to, and a car's wear when the prelims end is worked out from the car as it stands then. The final is still one event (it is saved between sectors, but has no stops of its own yet). The Run buttons are gone: on the day, Continue says what it will run. The **Calendar** panel in the rail lists what is coming and what has happened, dates in the ledger and other records follow the game date, the social occasions sit on their dates (see "Social occasions") and Continue stops at each. The garage's daily life (delivery pay, road wear, the drivers' training on the roads at home) is settled a day at a time (see "Driver origins: hometown and residence").
- **Not built yet.** Other work done for each day that passes, the contract and negotiation dates as events, prelims run a day at a time, and watching an event. A prelim or a final is one event that runs at once.

| Rd | Course | State | Character |
| --- | --- | --- | --- |
| 1 | Huon Valley and Channel Highway, south of Hobart | Tas | Season opener: cool coast and orchard hills along the Channel Highway, the longest lap of the year |
| 2 | Adelaide Hills, Gorge Road and Lobethal | SA | Fast, flowing hill and gorge roads on the edge of Adelaide |
| 3 | Yallingup and Metricup, Margaret River region | WA | Forest and coast roads on Caves Road; the far-west round, run at night |
| 4 | Atherton Tablelands, Gillies Highway and the Crater Lakes | Qld | Tropical rainforest and volcanic lakes, hot and often wet; run at night |
| 5 | Jamberoo Mountain Road / Macquarie Pass | NSW | Steep escarpment climb and descent; tight and often wet |
| 6 | Healesville, Chum Creek, Toolangi and Dixons Creek | Vic | The finale at the series' home town: hill roads above Healesville |

**Proposed routes**

Every round runs on a closed loop. The six rounds are far apart, so the gaps between them include long-distance travel. A preliminary run is **strictly one lap** of the course, and the lap count takes the final past 300 km. A lap is at most **80 km** and at least 10 km. The final's lap count is the smallest whole number of laps that reaches 300 km, using the measured lap length.

| Rd | Route | Lap (measured) | Final laps |
| --- | --- | --- | --- |
| 1 | Huon and Channel Loop: Margate, the Channel Highway through Kettering and Woodbridge to Cygnet, Cygnet to Huonville, then the Huon Highway and Sandfly Road back to Margate | 76.6 km | 4 (307 km) |
| 2 | Adelaide Hills Gorge Loop: Magill, St Bernards Road and Gorge Road along the Torrens Gorge to Cudlee Creek, Lobethal Road to Lobethal, then Basket Range and Old Norton Summit Road back to Magill | 66.4 km | 5 (332 km) |
| 3 | Yallingup and Metricup Loop: the Caves Road and Harman's Mill Road to Yallingup, then Wildwood Road, Yelverton North Road and Metricup-Yelverton Road back to the Bussell Highway | 44.9 km | 7 (314 km) |
| 4 | Tablelands Crater Lakes Loop: Atherton, the Gillies Highway to Yungaburra, Lake Eacham Road and Lakes Drive to the Crater Lakes, then the Malanda Lake Barrine Road, Malanda and the Malanda Atherton Road back | 51.2 km | 6 (307 km) |
| 5 | Jamberoo Mountain Loop: Jamberoo, Jamberoo Mountain Road up to Robertson, the Illawarra Highway down Macquarie Pass to Albion Park, and Jamberoo Road back | 54.0 km | 6 (324 km) |
| 6 | Healesville Hills Loop: the Healesville–Kinglake Road through Chum Creek to Toolangi, the Melba Highway to Dixons Creek, then Old Healesville Road and the Healesville–Yarra Glen Road back to the start on the Kinglake Road | 46.3 km | 7 (324 km) |

**How these were measured.** `tools/routes/measure_routes.py` routes each course through its waypoints on OpenStreetMap road data (public OSRM server) and records the lap length, the share of the lap driven twice and any motorway. The lengths above are road distances along the chosen roads and will be re-checked in the final sector survey. A course must be a real circuit: no side road driven out and back to reach a waypoint, and no start and finish lane that the lap drives twice. Each route is checked for stretches driven twice (under 1% of the lap, apart from a few hundred metres at junctions), and the start line sits on the loop itself. Several of the original waypoints sat on dead-end side roads, which sent the route out and back, so they were moved onto the through road, and the start line of three rounds moved to the junction where the old start lane met the loop. Several other regions were tried and dropped because they could not close into a loop within 80 km without a motorway, a dirt road or a long retrace: the Oxley Highway, Mount Hotham, the Great Ocean Road, the Royal National Park, the Cethana roads in Tasmania (a loop there is 83.8 km), a Mount Nebo and Mount Glorious loop and a Marysville and Black Spur loop (both replaced to give the calendar a Tasmanian and a tropical round) and a Barossa loop (which retraced 14% of its length).

**Course outlines.** The same script saves each route's outline to `data/courses/outlines.json` for the track map and the timing view. Each outline is a simplified, flattened path (about 80–300 points) with the cumulative distance in kilometres at every point, so sector boundaries, car positions and drone markers can be placed by distance along the lap. See "Course outlines" in the development specification.

## Weekend format & Management Interface

Each round is a 7-day practice week, then 7 days of preliminaries for a field of at least 300 entries, then a final race of at least 300 km for the top 15.

1. **Practice (7 days).** The course opens for practice a week before the prelims, with as many tyre sets as each entry needs. Round 1 Practice Day 1 always opens on **March 31st**.
2. **Preliminaries (7 days).** A prologue-style time attack: each entry gets **exactly one lap**, and that time sets its placing. Entries start one at a time, at set intervals, in a published running order. The order is seeded: drivers with championship points are spread evenly through the order across all seven days, and everyone else is placed by random draw. Seeding uses the current championship standings. In Season 1 (2031) there are no earlier standings and no points yet, so the Round 1 running order is a random draw.
3. **Dry and clear only.** Prelim runs are only held in completely dry, non-overcast conditions. A rainy or overcast day becomes an extra practice day and pushes the prelims back a day, so every round gets seven full prelim days. On these gap days, entries may practise on non-racing tyres to save their racing set.
4. **One racing set.** Once the prelims start, each entry gets one racing set for its single prelim lap. A wet day pauses the running order, which resumes on the next dry, clear day.
5. **Prelim classification.** Positions 16–31 score points from their prelim placing. Everyone below 31st scores nothing.
6. **Final race.** The top 15 start the final on a fresh set of race tyres, gridded in prelim order, over a minimum of 300 km, with no pit stops or tyre changes. The final result sets positions 1–15.

**Implementation note:** AI prelim times come from a formula (driver skill, car power and weight, course fit, track temperature roll, random variance). Only the 15-car final is simulated in full.

**Watching a race (built).** The rail's **Race** panel starts the next final when it is due (**Watch the final**, or Continue runs it without watching) and shows it as a timing screen (`finalView` in `src/db/racewatch.ts`, built from the saved race): the lap and sector, the weather (dry, raining, or the lap rain is forecast from), the **timing tower** with each car's position, number, driver, gap to the leader, interval to the car in front, last sector time, tyre life and call (the player's own cars are marked, and retired cars stay at the bottom with why), and a **feed** of the latest incidents. The controls are **Play** with a speed (1x, 2x or 4x, a sector at a time, pausing itself at an incident the race stops for), **Next sector**, **Next lap**, **To next incident** and **To the flag**. The race is the same however it is watched: when the flag falls the results are written and the round settled exactly as when Continue runs it. **Watching the prelims (built).** The same panel starts the prelims when they are due (**Watch the prelims**) and shows the day under way (`prelimView`): the day and its date, how many of its runs are done, **today's runs** as they come in (number, driver and lap time, newest first), the **classification so far** (the fastest twenty with their gaps, the places that reach the final marked and a line under the last of them, the player's own entries highlighted) and the incidents. The controls are **Play** (a run at a time at 1x, 2x or 4x), **Next run**, **Next 10 runs**, **To the end of the day** and **To the end of the prelims**; each run is played on its prelim day's date, and nothing is written to the results until the last run, when the points, events and wear are written exactly as when Continue runs the prelims (`PrelimRoundRun.playRun`, `stepPrelims`). **Managing a final (built).** On a final being watched, each of the player's cars in the tower has call buttons: **Push** (more pace, faster tyre wear and more risk), **Balance** and **Save** (the reverse), and **Auto**, which hands the car back to the computer. A call holds until it is changed, is saved with the race (`setFinalCall` in `src/db/final.ts`; only the player's own entries can be called) and uses the numbers in `final.calls` in `data/balance.json`. Over a whole race a call moves a car a few places (a mid-field car pushed all race against saved all race ended up to five places apart in the tests) and does not decide the result; the computer garages keep making their own calls. **The live map (built).** Above the tower, the course is drawn from its outline with a dot for every running car (the player's own bigger, with their race number) and a coloured mark where something went wrong on the lap under way (crash, spin, mistake, contact, failure), with an orange mark where a drone held a car behind a crash (`liveMap` in `src/db/racewatch.ts`, drawn by `src/ui/shell/LiveMap.tsx`). Every car has run the same number of sectors, so the picture lines the field up from the leader at the end of the last sector and sets each car back along the road by its gap in the tower at the leader's speed: it shows the gaps in the tower, not a second simulation. The drone markers show what the engine does: a car held behind a crash, or a car that ran the signal and took a Drone penalty (see "Penalties and the darker side"). **Managing a prelim day (built).** On the prelims being watched, a **Your runs** list shows each of the player's entries with the day and place in the running order it runs, and three plans to give it before it is run: **Attack** (about 0.4% quicker, half as likely again to have an incident), **Steady** (as the car allows, the same as no plan) and **Conserve** (about 0.6% slower, 40% less likely to have an incident), from `sim.prelims.plans` in `data/balance.json`. A plan holds for that one run, is saved with the round (`setPrelimPlan`, only for the player's own entries, refused once the run has been run) and draws nothing from the random stream, so a round with no plans, or all steady, is exactly what it always was. A prelim run is one lap on a fresh set of tyres, so there is no tyre choice, and a crash ends the run, so there is nothing to repair or retire from; the computer garages run steady. **Pauses that ask (built).** When the race stops at an incident that involves one of the player's cars (a mechanical warning, a contact, a drone stop, rain), a box above the tower says what happened and shows that car's call buttons. The one that matters is a **mechanical warning**: a car that is saved limps on slowly, and a car that is not fails in the next sector. The other stops only report, because a call holds until it is changed. Playing on after the stop is up to the player. **Race UI & Simulation View:** Races are presented as a **pure management interface** complete with real-time timing screens (sector splits, delta speeds, tyre life) and an interactive **live map** tracking car locations and drone markers.

**Round timeline.** A round takes at least 15 days: 7 practice days, 7 prelim days (longer if wet days push them back) and the final race the day after the prelims. The rounds are spread over the whole country, so there are about three weeks between rounds for repairs and long-distance travel (SA to WA to Queensland). Six 15-day rounds with five three-week gaps run from 31 March to mid-October, followed by an off-season for contracts, numbers and car building.

**Round timeline from 2036.** The Junior round follows the Super Series final at the same venue: Junior practice day 1 is the day after the Super final, then 3 practice days, 5 prelim days and the Junior final the day after, a 9-day block. A round slot becomes 15 + 9 = 24 days. Six slots (144 days) plus about 11 days between rounds finish in mid-October, so the season still ends on schedule. Garages with entries in both series keep their crews, trucks and tyre stores at the venue between the two events.

## Points system (Original Era)

The top 31 score each round, from 10 for the win to 0.1 for 31st. The Vanguard (the 15 finalists) takes 90.5 of the 104.5 points available, about 87%. Decimal points are allowed.

**Points by position** (1–15 from the final, 16–31 from the prelims)

| Pos | Pts | Pos | Pts | Pos | Pts | Pos | Pts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 10 | 9 | 5.5 | 17 | 1.5 | 25 | 0.7 |
| 2 | 9 | 10 | 5 | 18 | 1.4 | 26 | 0.6 |
| 3 | 8.5 | 11 | 4.5 | 19 | 1.3 | 27 | 0.5 |
| 4 | 8 | 12 | 4 | 20 | 1.2 | 28 | 0.4 |
| 5 | 7.5 | 13 | 3.5 | 21 | 1.1 | 29 | 0.3 |
| 6 | 7 | 14 | 3 | 22 | 1.0 | 30 | 0.2 |
| 7 | 6.5 | 15 | 2.5 | 23 | 0.9 | 31 | 0.1 |
| 8 | 6 | 16 | 2 | 24 | 0.8 |  |  |

The win is worth a full point more than 2nd. From 2nd to 17th, each place drops by 0.5; from 17th to 31st, each place drops by 0.1.

- **No bonus points.** There are no podium or fastest-run bonuses.
- **Tiebreak.** Level entries are separated by countback on final places: most wins, then most 2nds, and so on through to most 15th places. Then the better average prelim finishing position, then the higher prestige, then the higher valuation (a driver counts for the garages they raced for, a make or a nation for every garage that ran its cars or drivers, added up), then a random draw from the career's seed, the season and the table. This applies to every table.

**The top 31 is every competitor's target.** A top-31 finish earns:

- driver's points
- free tyres, and large discounts on other parts
- a reserved place in the assistants' booth (the second booth), a space in the broadcast, team comms and telemetry area. Garages working from it get richer live telemetry (sector splits, tyre life, rivals' pace) and clearer radio to their driver, so their race calls are better informed

## Racing flags

Every driver, car and garage races under a flag. Each of the three has its own flag, so a car can carry a different flag from its driver or its garage.

- **Recognised nations only.** A flag is any country or territory recognised by at least one of the FIA (through its member national sporting authorities), the International Olympic Committee (National Olympic Committees) or FIFA (member associations), stored as its code (the two-letter ISO 3166-1 code where there is one, for example `AU`, `JP`, `SE`). This includes territories and home nations that these bodies recognise, such as Hong Kong, Puerto Rico, the Faroe Islands, Gibraltar, Palestine, and the Republic of Taiwan (`TW`, independent in this universe, so it races under its own name). England, Scotland, Wales and Northern Ireland do not race under their own flags at the start (see "The United Kingdom shrinks" below); they race as the United Kingdom (`GB`). The set is available from day one.
- **Defaults.** A new driver's flag matches their nationality, a new garage's matches its home country, and a car's matches its manufacturer's home country. The player may change any of these when creating or registering an entry.
- **Changes.** A flag can be changed in the off-season at entry registration. Each change is logged in the record, and a driver or garage that switches flags loses some fame (similar to a number change).
- **Livery.** Flags sit with the panel they belong to: the garage flag beside the garage name on the front quarter panels, the driver's flag beside their trophies on the right rear (driver's side), and the car's flag beside its trophies on the left rear (passenger's side).
- **Timing screens and broadcast.** The flag appears beside the number and name in timing towers, results and broadcast graphics.
- **Records.** The flag a driver, car or garage raced under is recorded for every entry, so history shows which flag took each win.
- **Standings.** Drivers and garages also compete in national standings by flag (see "Standings"). Car flags have no standings.
- **Short and long names.** Every flag has a short name for the interface and general use (for example "Australia") and a long, formal name for standings, celebrations, the podium ceremony and similar occasions (for example "Commonwealth of Australia"). Where the two are the same (such as Japan) the long name repeats the short one. Both live in `data/flags.json` under `names`, so mods can change them, and the interface chooses which to show by context (short in lists, tooltips and the timing tower; long in the standings headings, trophy and anthem moments, and commentary at celebrations).
- **The United Kingdom shrinks.** At the start of a career, England, Scotland, Wales and Northern Ireland do not compete separately: every driver, car and garage from any of them races under the United Kingdom flag (`GB`, short name "United Kingdom", long name "United Kingdom of Great Britain and Northern Ireland"). Over a career the United Kingdom can shrink in three ways, and none is guaranteed:
  - **Northern Ireland joins Ireland** (reunification). Northern Irish drivers, cars and garages move to the Irish flag (`IE`).
  - **Scotland becomes independent.** Scottish drivers, cars and garages move to the Scottish flag (`gb-sct`). Its long name from then on is "Republic of Scotland" (short name "Scotland").
  - **Wales becomes independent (last).** Wales can leave only after Scotland and Northern Ireland have both gone, so it is always the last step. Welsh drivers, cars and garages move to the Welsh flag (`gb-wls`), and England is all that is left of the union, so the United Kingdom ends: the `GB` flag and name are retired, and English drivers, cars and garages move to the English flag (`gb-eng`). From then on the long names are "Kingdom of England" (short name "England"), "Principality of Wales" (short name "Wales") and "Republic of Scotland" (short name "Scotland", as it has been since its own independence).
  - **The long name follows the union.** While it exists, the short name stays "United Kingdom" and the flag stays `GB`. The long name changes with what is left: "United Kingdom of Great Britain" once Northern Ireland has joined Ireland (England, Scotland and Wales remain); "United Kingdom of England, Wales and Northern Ireland" if Scotland leaves first; and "United Kingdom of England and Wales" once both have left. If neither happens, it stays "United Kingdom of Great Britain and Northern Ireland".
  - **When.** Each event is drawn separately per career (named streams `world:reunification:northern-ireland`, `world:independence:scotland` and `world:independence:wales`; Wales is only drawn once the other two have happened, and can occur in the same off-season or later), within 2034 to 2070 and never in the first three seasons, and each can also never happen in a given career. The political climate makes the United Kingdom's changes more likely than not, with a single roll each and no extra layer (proposed, tunable in `data/flags.json`): Northern Ireland rejoining Ireland 75% (the Good Friday Agreement provides for it), Scotland leaving 60%, and Wales leaving 40% once the other two have gone. Spain is the opposite, with its extra layer that usually means nothing happens. Northern Ireland and Scotland can go in either order or in the same off-season, and Wales always after both. The player is never told the dates in advance.
  - **What changes.** Only people from the region that leaves change flag, taken from a driver's hometown or a garage's headquarters, in the same flag and place fields. Flag standings, fan counts and records follow the move, and old history keeps its original flag with a note. Headlines, commentary and a storyline card mark each event.
- **Spanish regions can become independent.** Until it happens, drivers, cars and garages from the Basque Country, Catalonia, Galicia and the Canary Islands race under the Spain flag (`ES`). Each of the four can become an independent nation at its own random point in the future, drawn separately per career from the named streams `world:independence:basque`, `world:independence:catalonia`, `world:independence:galicia` and `world:independence:canaries` (between 2034 and 2070, never in the first three seasons, and each may also never happen in a given career). There are two layers of chance (proposed numbers, tunable in `data/flags.json`). First, a single roll per career, from the named stream `world:independence:spain`, decides whether Spain breaks up at all, and there is a high chance (75%) it never happens, in which case no region leaves. Second, if it does, each region has its own chance, in this order: Catalonia and the Basque Country the most likely (60% each), Galicia third (40%) and the Canary Islands last (25%). Overall that is about 15% for Catalonia and the Basque Country, 10% for Galicia and 6% for the Canary Islands in any one career. Independence takes effect in an off-season with headlines, commentary and a storyline card. From then on the new flag is available (`es-pv`, `es-ct`, `es-ga`, `ic`) with a short and a long name (long / short: "Basque Country" / "Basque", "Catalonian Republic" / "Catalonia", "Republic of Galicia" / "Galicia" and "Republic of the Canary Islands" / "Canary Islands", the last short name being my assumption), and each driver, car and garage with a hometown and base in that region moves from `ES` to it. Spain keeps its flag and its other drivers.
  - **Same mechanism as the UK changes.** The UK and Spanish events are "world change events" in `data/flags.json` (`splits`): a list of the flag changes, the window of years, the chance it happens at all, and which hometowns move. Mods can change them, turn them off, or add others, and the base game never shows the dates to the player in advance.
- **Vyktory (rare easter egg).** There is a 1 in 31,031,996 chance, rolled once per career at the start of the 2032 season from the named stream `world:easter:vyktory`, that Australia (`AU`) renames itself the "Commonwealth of Vyktory" (short name "Vyktory") and adopts the Vyktory flag (gold and white, with a maroon and black "V"; `assets/flags/vyktory.svg`). It is a nod to a fictional nation of Nexxus Drako Multimedia.
  - **What changes.** The flag, short name and long name change everywhere from then on, in the interface, standings, commentary and celebrations, for the rest of the career. The code stays `AU`, so standings, fans, records and saves are unaffected, and the Australian rounds and roads are still the same. Old history keeps the old name.
  - **How it is shown.** A short headline, a commentary line and the new flag appearing. The commentary line breaks the fourth wall: the team knows they are in a game and blames it on something humorous, picked at random from a small set of templates, such as divine intervention, a cosmic-ray bit flip, a bad random number, a corrupted save file, or the developer having a very good idea at 3 a.m. The team plays it dry (Alistair Thorne reads it straight, Reece Calloway is baffled, Kazumi Aikawa is unbothered, and José Antonio Carrera asks about the paperwork). The game never says it is rare or an easter egg. The lines are in `locales/en.json` and the commentary data, so mods can add more.
  - **Secret achievement.** Seeing it unlocks one secret achievement, "Hail Vyktory", whose text is not shown until it is earned. It follows the normal achievement rules (disabled in the Founder's career and in careers using balance mods) and counts only if the rename actually happens in the player's own career.
  - **Data and mods.** The event is data (`data/flags.json`, `renames`), so mods can change or turn it off. The flag is part of the game's art under the GPL, but the Vyktory name and design are fictional-world material of Nexxus Drako Multimedia and stay under the trademark policy (see `TRADEMARKS.md`).
- **Hidden heritage (dual nationality).** Drivers, cars and garages from a region that can change flag (England, Scotland, Wales and Northern Ireland; the Basque Country, Catalonia, Galicia and the Canary Islands) carry a hidden second flag, their heritage flag, which is the flag of the nation the region could become (`gb-eng`, `gb-sct`, `gb-wls`, `IE` for Northern Ireland, `es-pv`, `es-ct`, `es-ga`, `ic`). It is set from their hometown (or the garage's base) when they are created.
  - **Stats count to both.** Everything a person earns counts for their current flag and for their heritage flag: points and wins in the nation standings, fans, records and awards. The heritage tallies are kept from the first season and are hidden, so on the day a region becomes a nation it already has its history: its champions, its record holders and its fan base. Nation standings count the same person under two flags, so their rows are not added together (like fans, see "Fans").
  - **Hidden until it matters.** The heritage flag is not shown, and the nation standings only list a flag once it exists as a racing flag. After the flag becomes available the person moves to it (see the events above), and the history stays with them.
  - **Which regions.** The base game records heritage for every region it can ever split (so the Welsh and English tallies exist for mods that split the United Kingdom further), and mods can add regions.
  - **Data.** The mapping from hometown region to heritage flag is data (`data/flags.json`, `heritage`), and each person's heritage flag is stored in the `heritage` table (`subject_type`, `subject_id`, `flag`) so history can be recalculated.
- **Excluded flags.** Everything outside the recognised set is excluded, including Antarctica (`AQ`) and the international organisations: the Arab League (`ARAB`), the Association of Southeast Asian Nations (`ASEAN`), the Central European Free Trade Agreement (`CEFTA`), the East African Community (`EAC`) and the United Nations (`UN`). The European Union (`EU`) and flags such as Catalonia, the Basque Country, Galicia, the Canary Islands and Saint Helena are also outside the set at the start, because none of the three bodies has a member for them; the four Spanish regions can join it later (see "Spanish regions can become independent"). (Kosovo is in, because the IOC and FIFA both recognise it.) The explicit exclusions are listed in `data/flags.json` under `excluded`, and the recognised set will be listed there under `recognised`, built from the three bodies' official member lists by a tool in `tools/data`. Excluded flags are left out of the flag picker, flag standings and name generation, and a test checks that no world uses them. Mods can add recognised flags only if they cite the body that recognises them, and they cannot remove the exclusions.
- **Neutral and disputed flags.** All flags are treated equally in the game, with no political commentary. Territories are allowed when the FIA, IOC or FIFA recognises them.
- **Flag icons (built).** A flag icon from the bundled set sits beside every driver's name (after the race number) and every garage's name, in the results and standings tables, the Registry and Almanac lists, the garage floor and the top bar, and in front of the name on a driver's or garage's profile. A driver's flag is theirs, a garage's flag is its headquarters' (see "Garages and Field Size"). Hovering shows the nation's name. The icon follows the world: once Australia has become the Commonwealth of Vyktory the `AU` icon is Vyktory's own flag (`assets/flags/vyktory.svg`, cut down to the same 4:3 box as the rest of the set with no stretching, and positioned so the V stays at 31.3% of the width, where it is in the original; the full 2:1 original is in `assets/flags/source`), and a flag that moves (for example a Scottish driver after Scotland leaves the United Kingdom) shows its new art. `src/ui/Flag.tsx` draws it and a test checks that every flag the game uses has artwork.
- **Artwork and licensing.** Flag emoji do not render on Windows, so the game draws flags from a bundled image set keyed by ISO code (`flag-icons`), not from emoji text. Every flag asset must come from an open licence (for example SIL Open Font License, CC BY-SA, MIT or Apache 2.0). The chosen set is `lipis/flag-icons` (MIT licence). Checked against version 7.6.0 (4x3 set): it has art for all 249 ISO country codes, the extra flag emoji (Ascension, Tristan da Cunha, Clipperton, Diego Garcia, Canary Islands, European Union and United Nations, the last of which is excluded) and England, Scotland and Wales (only Scotland can ever be used, after it leaves the United Kingdom; see "The United Kingdom shrinks"). The only gap is Ceuta & Melilla (`EA`), which commonly shows the Spanish flag in emoji fonts, so it uses the `ES` art. The set also contains extra flags with no emoji (for example Kosovo, Catalonia and Northern Ireland), which stay out of the default flag picker and are available to mods. The licence of each asset set is recorded in `CREDITS.md` and shown in-game, and flag art is kept in its own folder so share-alike terms stay contained. The emoji is used only in text exports.

## Standings

Every series keeps five championship tables, all calculated from the same round results. Each series (Super Series, and from 2036 Junior) has its own set.

| Table | Who competes | How points count |
| --- | --- | --- |
| Driver Championship | Drivers | Each driver's own points. Decides the champion |
| Garage Championship | Garages | Each garage's best two results per round |
| Manufacturer Championship | Car manufacturers | The best two results per round among cars of that make, across all garages |
| Driver nations | Flags (drivers) | The best two driver results per round among drivers racing under that flag |
| Garage nations | Flags (garages) | The best two garage results per round among garages racing under that flag |

- **Flag used.** A driver or garage scores for the flag it raced under in that round, as recorded in its history.
- **How the tables are worked out.** `computeStandings` (`src/db/season.ts`, on `src/sim/standings.ts`) builds all five. The Driver Championship uses the full tiebreak (most wins, then 2nds and so on, then the best prelim time at the final round); the garage, manufacturer and nation tables take each group's best two results per round (a flag's garages each score their best two first).
- **Ties.** Same tiebreak as the driver championship (see "Tiebreak" above), applied to every table.
- **Closing the season.** `endSeason` closes a season once all six rounds are complete. It pays the drivers' champion's garage its share of the prize (split with the driver by contract), pays the Garage Championship winner in full (see "Rewards" below and "Prize money"; the 2036 amounts, `garageChampionPrizeFrom2036` in `data/balance.json`, are not used yet), pays the pole and overtake bonuses that built up through the year, gives a gold border to every driver who reached a final, and saves the final tables as `standing_snapshot` rows. It records the two champions apart, because they are often different garages: `season.champion_garage_id` is the Garage Championship winner and `champion_driver_garage_id` is the garage of the drivers' champion.
- **Rewards.** The Driver and Garage Championships both carry prize money ($10,000,000 each, $15,000,000 for Super from 2036; see "Prize money"). Manufacturer and nations titles carry prestige and fame only: the winning manufacturer's cars sell and sponsor better the next season, and a winning flag gives its drivers and garages a small fame boost. No extra prize money.
- **Records.** Titles in every table go into the history and the Hall of Fame.
- **Display.** One Standings screen with a tab for each table, a current-season view and an all-time view.

## Garages and Field Size

- **Season 1 Baseline:** Starts with exactly **96 garages** and **313 drivers**.
- **Roster & Growth:** Drivers may join, retire, or transfer freely during the off-season. There is no hard upper or lower limit to total entries, though the trend leans toward growth.
- **An entry is one car plus one driver.** The entry qualifies, scores points and carries a number. Each one needs its own car, driver, tyre allocation and entry fee.
- **Garage name on every car.** All of a garage's entries carry its name on the front quarter panels.
- **Every garage is based in Australia; the flag says where it comes from.** To race in the series a garage must be based in an Australian state or territory: that is where it works, runs its workshop, pays its bills and travels to the rounds from, and it decides its licence plates and which suppliers serve it. The garage's flag does not say where it is based. It represents where its main factory, founder, owner or executive office is, so a garage under the Japanese or German flag is still in, say, South Australia or Queensland, with its headquarters abroad. Each garage therefore has two places: its **base** (always in Australia, `garage.base_place_id` and `home_state`) and its **headquarters** (anywhere, `garage.hq_place_id`), and the flag follows the headquarters. A garage that is Australian by flag has its headquarters at its base. Fans from the garage's results go to its flag and, for a flag that can split (the United Kingdom, Spain), to the home nation or region of its headquarters, and a world change that moves a flag moves the garages whose headquarters are in the region that leaves. Drake Motorsports follows the same rule: Pyra Drake lives in Queensland, so her garage is based in Brisbane, Queensland, with its headquarters there too (her hometown is Healesville, Victoria, but her residence and her garage are in Brisbane, and neither moves). The player chooses both when founding a garage: the flag (where their factory, founder or office is) and the Australian state or territory they are based in. **Built:** the first field's garages and every garage that opens later are drawn this way, the player picks a state, and an older save is repaired when it loads (a garage based abroad keeps that place as its headquarters and moves its base to an Australian place picked from its id).
- **Prestige rating.** It rises with the number of entries and the number of gold-bordered drivers, and unlocks better title sponsors and supplier deals.
- **Shared prelim data.** A garage's entries share grip, line and setup data during the 7-day window, so an entry running earlier in the order can scout the road for the garage's later runners.
- **The cost of size.** Each extra entry adds costs and splits mechanics' time, parts and tyres. Five cars on a small budget make five weak entries.

**Garage rules**

- **Garage Championship:** each garage's best two results per round count.
- **Team orders:** with two or more cars in the final, the garage can order them to hold position, swap places or race freely.
- **Driver roles:** a lead driver gets first pick of new parts; development drivers test upgrades in the prelims first.

## Numbers, borders and liveries

Numbers 1–40 follow last season's rankings (and the top 40 must take them) and 41 and up are open to anyone, the champion's number is boxed in black, and a gold border marks anyone who has ever reached a final. The border belongs to the number itself, not the plate.

**Race numbers & Special Numbers**

- **Numbers 1–40: last season's rankings, and mandatory.** From 2032 onwards the driver who finished 1st must take #1, 2nd must take #2, and so on down to #40. A ranked driver cannot turn their number down. If a ranked driver is not racing in the Super Series this season (retired, or moved to the Junior Series), their number is free, and it goes to the best-ranked racing driver after 40 who has no number yet. Everyone else applies for a number from 41 up. The rule is built as `rankingNumbers` in `src/sim/numbers.ts`; the season rollover applies it (`startNextSeason`).
- **Season 1 (2031).** The series has no history, so there is no ranking: every number except #313 is open, and 1–40 are handed out like any other number. There is no black box and nobody has a gold border until the first final is raced.
- **Numbers 41 and up: open to anyone.** Any driver may apply for any free number from 41 upward. Numbers are re-chosen each season, and last season's holder gets first refusal.
- **Number #313 (Reserved):** Permanently retired and reserved for founder Pyra Drake.
- **Clashes** (decided by the series office under Ingrid Halloran): after first refusal, priority goes to gold-bordered drivers first, then more career points, then earliest registration.
- **Black box:** the reigning champion's #1 carries a black box: the numerals sit in a black rectangle on the plate.
- **Fixed widths (built).** Every race number badge is the same width, sized for three digits (numbers stop at 400), and every licence plate badge is the same width, sized for eight characters, the longest any state's format makes (the longest personalised plate is also limited to eight). Lists and tables line up whatever the number or plate (`RaceNumber`, `Plate`; checked by `e2e/widths.spec.ts`).
- **How a number looks (built).** The **number plate** is the garage's main colour, with white or black digits, whichever reads better on it (contrast by WCAG relative luminance, `readableOn` in `src/sim/colour.ts`). The **border is on the number, not the plate**: a gold outline right round the digits for a driver who has reached a final, a silver one for a Junior points scorer without gold, and a thin black outline outside it so the border stands out on any plate colour. The **reigning champion** has all three: the black box round the numerals (black digits), the gold outline on them, and the garage-coloured plate behind. The plate shows the colour of the garage the driver raced for in the season shown, so an old season's number keeps its old colour. A number with no garage (a driver who did not race that season) uses a neutral light plate.
- **Fame:** a number builds recognition over time; changing it resets some of that. Taking a ranked number (1 to 40) does not reset it: the driver keeps the number fame they have built, and the fame of a ranked number they hold carries on in the same way.
- **Preferred number.** Each driver has a preferred number, the one they chose for themselves (stored as `driver.preferred_number`, set when they are created). It stays part of their legacy, shown on their profile and in the records, even while a ranked number has to be worn, and a driver who is no longer ranked can go back to it (with first refusal, see above).

**Gold and Silver borders**

- **Gold Border:** Any driver who has qualified for a final, even once, carries a gold border for the rest of their career. Scoring points in 16th–31st does not earn it. Junior Series points scorers carry a silver border instead; a driver who has earned both carries gold. Gold-bordered drivers command higher salaries and more contract leverage.
- **Silver Border & Junior Rule:** Junior Series points scorers carry a silver border. **Mandatory Rule:** Junior drivers who get a silver border MUST finish their junior season, and MUST enter the Super Series the following season.

**Livery placement (enforced by the series)**

| Panel | Carries |
| --- | --- |
| Rear quarter panels | Right rear (driver's side): the driver's own trophies and shields, which follow the driver to any car. Left rear (passenger's side): the car's trophies and shields, which stay with the car. A trophy decal marks a race win and a shield decal a championship: larger gold trophies and shields for the Super Series, silver ones for the Junior Series |
| Front quarter panels | Garage / team name |
| Doors | Aftermarket parts suppliers |

A supplier's logo can only go on the doors if one of its parts is fitted to the car, and that supplier pays a contingency bonus on results. Door space is limited, so choosing suppliers is a money-versus-performance decision.

## Technical regulations

The Equalizer is the series' only real technical rule: a car's maximum tyre width is set by its kerb weight. The limit always wins over the series' minimum tyre width, so a very light car (such as a 640 kg one, limited to 168 mm) never ends up on tyres wider than it is allowed. There are no power limits, no ballast, no budget cap and no success ballast.

**Season rollover.** `startNextSeason` opens the next year once the last has ended. Drivers from 36 up may retire (8% a year per year over 35, always at 50; a player's own garage is never touched), and a rookie aged 18 to 21 with a lower pace takes the seat on a contract at half the salary. Expiring contracts are renewed for a year on the same terms until negotiation has screens. Numbers 1 to 40 follow last season's final table, drivers keep a free number of 41 or more, and the rest take the lowest free ones. The numbers are in `data/balance.json` (`season`).

**Garages closing and opening (built).** At each rollover every computer garage is first paid a season's sponsorship (`$40,000 + $1,500 × prestige` for each entry, `season.garages` in `data/balance.json`; a computer garage has no other income yet apart from prizes), and then its books are checked: a garage that ends the season with negative cash counts a broke year (back in the black it starts again), and after two broke years in a row it closes (`garage.closed_year`, `broke_years`). The player's garage and Drake Motorsports never close. A closed garage's entries are not carried over, its contracts end (its drivers are free agents), and its cars go on the used market. The year's three to ten new garages (as many as the field has room for) are one-car teams of prestige 6 with a generated name, nation, base and colours, 5 fans, a used starter car and a driver: with 60% chance the best of the free agents (picked among the top five), otherwise a rookie. With these numbers the field stays near 320 entries with a few closures a year. Draws come from `rollover:<year>:garages` and `rollover:<year>:garage-drivers`.

**Driver development (built).** Each rollover, every driver who carries on grows or declines along their own curve. A curve is drawn from the career's seed and the driver's id (stream `curve:<driver id>`, so it is the same every time and is not stored): a growth age of 23 to 30 (raw speed; judgement stats, racecraft, composure and consistency, peak two years later), a decline age of 31 to 37, a growth rate of 0.7 to 1.4 times and a decline rate of 0.7 to 1.4 times, so there are early and late bloomers, quick learners and gentle or harsh fades. Growth runs at full rate until the growth age, fades in a straight line over three years and stops; from the decline age stats slip (`0.5 × years over × decline rate`, judgement stats at half that). Pace closes 20% of the gap to potential each year; other stats gain 1.5 a year. Potential is a soft cap: pace never rises above it without training, and other stats gain less the further they are above it, down to nothing 15 points over. A little noise, from `rollover:<year>:growth`, is added to every stat. Numbers are in `data/balance.json` (`season.progression`).

**Training (built).** A garage can train each driver it has entered, from level 0 (none) to 3: coaching ($20,000 a season, +25% growth, 30% less decline, potential soft cap +2), a programme ($60,000, +50%, 60% less, +4) or an elite programme ($150,000, +80%, 90% less, +6). Training is paid for from the garage's cash at the end of the season (ledger category `training`) and then applies to that rollover's development, so a trained driver improves faster, keeps their peak much longer and can climb a little past their potential. A garage that cannot pay gives none, and the driver's level resets to 0. The player sets levels in the Drivers panel. Computer garages pick a level of one per 20 prestige points, lowered until they hold three times its cost. Drivers whose garage closed are not trained.

**World changes.** The UK and Spanish events are data in `data/flags.json` (`worldChanges`: the window, the Spain gate, each event's chance, prerequisites, regions and target flags, and the union's long names). `planWorldChanges` draws each event's year from its named stream when the career is made, and `applyWorldChanges` runs when a season starts: people whose hometown (or a garage whose base) is in the region move to the new flag, flag names are recorded in the `flag_name` table, and the event goes in `world_event`. When the United Kingdom ends, anyone still carrying `GB` goes to England's flag. Cars keep their flag, which follows the maker. Not built yet: the hidden second flag, headlines and cards, and the Ultimate Vyktory forcing.

**Driver identity (built).** A driver is described as masculine, feminine or non-binary (`driver.identity`; about 4% of drivers are non-binary, `worldgen.driver.nonBinaryShare`, drawn from a separate stream so it never changes the rest of a world). It shows as pronouns (he/him, she/her, they/them, from `locales/en.json`) and as the male sign (♂), female sign (♀) or the combined male and female sign (⚥). `driver.gender` stays as the name pool the name came from and has no other use. Rookies get the same chance each season.

**Dragon-blooded drivers (built).** Twelve fictional driver characters, trademarks of Nexxus Drako Multimedia, take twelve seats in the starting field of every career (`data/easter_drivers.json`, seats chosen from the named stream `worldgen:easter`). They keep their generated pace and other stats, have maximum potential (99), and carry a dragon emoji (🐉) with a deliberately cryptic hint, "The dragon blood flows through this one." Nothing else explains them. They race under their own nations until the Vyktory rename happens in a career, when they take the Vyktory flag (`AU`). **The dragon mark (built).** Wherever a dragon-blooded driver's name is a link (results, standings, the garage floor, the Registry), a dragon emoji (🐉) follows it, with the same cryptic hint on hover, and nothing else explains it. **They found garages when they retire (built).** When a dragon-blooded driver retires, they found a garage in their home nation: its flag is their nation, its headquarters is their hometown, it has a name from that nation's name lists and an Australian base like every garage, and it opens that rollover on top of the usual new garages, whether or not the season has room (`founders` in `openNewGarages`). **Every claimed character is dragon-blooded.** Being a Nexxus Drako Multimedia trademark character and being dragon-blooded are the same thing: Pyra Drake, the series administrators, the four commentators and the twelve drivers. Only the drivers have screens so far; the others carry the same mark wherever they appear as people.

| Driver | Nation | Identity |
| --- | --- | --- |
| Alyx Southgate | England (`GB`, hometown in England) | Non-binary |
| Kalliope Northbridge | Singapore | Non-binary |
| Svetlana Reznikov | Ukraine | Feminine |
| Haruka Nakano | Japan | Feminine |
| Skyla Morrison | Australia | Feminine |
| Violet Trethvick | Ireland | Feminine |
| Alexis North | Australia | Non-binary |
| Dae Blake | New Zealand | Non-binary |
| Samuel Goldsmith | Bahamas | Masculine |
| Jack Monkhouse | Australia | Masculine |
| Aisi Smith | Tuvalu | Non-binary |
| Elli Richter | Liechtenstein | Feminine |

The Vyktory rename itself is in the game: `planWorldChanges` rolls it once per career (1 in 31,031,996, for 2032) and `applyVyktory` renames Australia and moves the dragon-blooded drivers.

**First screens (built, plain).** The title screen is the Garage owner setup: the owner's name, how they are described, date of birth (18 to 50), and the garage's name, flag, base state or territory and two colours. `foundPlayerGarage` makes the smallest starting garage the player's (the field stays at 96 garages and 313 entries), with $250,000, prestige 1, 5 fans and its one entry kept as the starting driver and car; the owner then picks one of three cheap starter cars and one of five unknown driver prospects (`createStarterOffers`, `chooseStarter`, from the named streams `starter:cars` and `starter:drivers`). **A hard start (built).** The offers are deliberately poor, so that a good driver is earned and not handed over: the three cars are **brand-new** Starter-tier cars (this year's model year, no kilometres, no wear: the cheapest class, so they are slow rather than worn), and the five prospects are 18 to 24-year-old rookies with a mean pace of 32 against a field mean of 45 (`economy.starter` in `data/balance.json`: `driverPaceMean` 32, `carAgeYears` 0), so the best of five is usually near the field's median and seldom a front-runner. Better drivers and cars have to be signed, bought and developed over the first seasons; the garage's old car goes on the used market, its old driver becomes a free agent, and the cars and prospects passed over go to the market and free agency too, and nothing can be run until the choice is made. The hub shows the garage, the calendar, buttons to run the next prelims and final, end the season and start the next, and the drivers' table, plus save, load and export. The old debug panel is gone.

**Cars screen (built, plain).** The hub lists the player's cars and the used market. A car can be bought from a listing if the garage can afford it, and a car the garage owns can be put into the entry before the season starts (`setEntryCar`); once a round has run the entry's car is fixed. Upgrades, the dealer, the auction and driver signing still have no screens.

**Game shell.** Taking its feel from management games such as WORKS: Motorsport Factory (a working place rather than menus, dense data panels, a dark slate look with a maroon accent), the screen is a top bar (garage name and year, balance, the next round and one button for the next thing to do), a right-hand rail that opens panels (Season with the calendar, results and standings, Cars, Market, Upgrades, Drivers, Staff, Operations, Sponsors, Almanac, Registry and Money) and a garage floor showing each entry with its number, driver, car and condition bar, above a news strip. Panels are dialogs that close with a button or Escape, and the starter choice is a panel that cannot be dismissed. Colours are theme tokens (`--color-lc-*` in `src/index.css`) so the design-system themes can replace them. The top-down garage map is still to come (the game clock and its time controls are built, see "The game calendar and time controls"); the art and layout are our own, not copied. **First-season polish (built).** The garage floor shows each entry as a card with its race number (with its borders), licence plate, driver and car, and condition bar, the driver and the plate being links to the Registry. Until the first prelims have run, the news strip gives a short four-step guide (sign a title sponsor, hire a mechanic, check the driver and car, then run the prelims). Times past an hour show hours (`4:42:46.780`) and gaps over a minute show minutes (`+1:08.159`). The rail is wide enough for its longest label. A full restoration asks for a second click before it spends the money, because it costs as much as a new car.

**Upgrades panel (built).** The rail's Upgrades panel lists every part for the selected car by category and grade, with its supplier, effects (power, weight, grip, handling, traction and legality cost) and the price this garage pays after any supplier deal. Fitting a part replaces the one already in its category, and a fitted part can be removed (it has no resale value). The panel shows the car's kerb weight, tyre width against the Equalizer limit, the road-legality score out of the budget and whether it would pass scrutineering. Part wear and servicing, and designing your own parts, still have no screens.

**Sponsors and Money panels (built).** The rail's Sponsors panel shows the garage's title sponsor (name, season fee and last year) or, with none, the sponsors its prestige lets it approach; Negotiate opens the existing sponsor negotiation, where the player names a season fee and a length of one to three years, and the sponsor accepts, counters lower or walks away (and will not talk again that year). The Money panel shows the garage's cash, income and expenses so far and the ledger by category (prize money, championship prize, bonuses, sponsors, merchandise, entry fees, tyres, servicing, travel, repairs, release fees, gear, parts, restoration and car purchases and sales). Staff is still to come.

**Entries (built).** The Cars panel lists the garage's entries (number, driver and car) and can add one: choose a spare car the garage owns that is not racing and a driver under contract who is not racing, and the entry takes the lowest free race number from 41 up (never #313). A garage may have up to eight entries and always keeps at least one; entries can be added or withdrawn until the first round starts. Each extra entry adds its own entry fee, tyres, servicing and travel every round (up to about $8,550 in all), and its results score separately for the driver, the garage and the other tables.

**Dealers and auctions (built).** The Market panel has four tabs: the used market, the Dealers, the Auctions and the player's cars. **Dealers** list every model on sale new this year (cheapest first, never the one-off cars) at the list price less any manufacturer deal the garage has, with a Buy button, and let the garage sell a car that has no entry to a dealer for the buy-back share of its value. **Auctions** run between rounds: an auction is open from the start of the career, the start of each season and after each round, with eight lots of used cars from private sellers (each with its plate, year, kilometres and wear, and its opening price, but not its reserve). The player names the most it will pay for a lot (a proxy bid, with the buyer's premium shown), may consign a car with no entry with a reserve of its own, and cannot bid on its own lot. When a round's final is run and settled, the open auction closes (computer garages bid at random, each lot goes to the best bidder over the reserve at one step over the second best bid, and the buyer and seller pay their fees), the player is told what it won, sold, left unsold or lost, and the next auction opens with new lots (drawn from the career seed, the date and how many auctions have been held). Festival auctions, famous chassis, retired-model lots and want-lists are still to come.

**Drivers panel (built).** The rail's Drivers panel lists the drivers who have no seat this season (free agents: unchosen starter prospects, released drivers, and anyone not entered), best first, with their rating, stats and a hint at a fair salary. Negotiate opens the existing contract negotiation: the player names a salary and a length of one to five years, and the driver accepts, counters or walks away (and will not talk again that year). A signed driver can be put in the garage's entry before the season starts (`setEntryDriver`); the driver they replace stays under contract but is not racing. Drivers entered with another garage cannot be signed until their season ends, and a second entry for a second driver is still to come.

**Recognised flags.** `data/flags.json` now names 214 nations and territories, each with a short and a long name (for example "Czechia" and "Czech Republic"), and the garage flag in the new-career screen lists all of them. They were put together from the three bodies' member lists as I know them (the FIA's national authorities, the IOC's National Olympic Committees and FIFA's associations), so the list should be checked against the official lists before release. The 15 nations with fan populations keep them, and any other flag starts with no national fan base. Excluded flags and the home nations that only appear after the splits are not in the list.

**Layout handicap (built).** As in the real series, four-wheel-drive and mid-engine cars are handicapped: their maximum tyre width is 10 mm less than the kerb-weight figure (`data/balance.json`, `upgrades.handicapMm`, so mods can tune it). A car model's listed limit is the base figure; each car's own limit and tyre width apply the handicap, and scrutineering checks against it.

**Awards at the flag (built).** Everything a race earns is given out when it ends: prize money, the gold border for a driver's first final, a win decal on the winning driver and car, and any new titles. Pole and overtaking bonuses add up through the year and are paid at the end of the season with the champion's prize (more bonus kinds can be added to `season_bonus`), and the shield decals for the champions are added then.

**Name generators and nicknames (built).** People, garages, cars and nicknames come from themed, categorised generators (`data/names/`): garages from eleven themes (heritage, engineering, animal, place, myth, speed, vintage, touge, bush, business, colour), car models by category (hypercar, supercar, JDM, sports, domestic, other) with real model names denied, and nicknames such as "The Midnight Ghost" chosen from the road a driver calls home and how they race. About 40% of drivers have one. One nation in twenty is picked with no weighting at all. Drivers also earn titles (`data/titles.json`) for career feats, as in Wangan Midnight and Tokyo Xtreme Racer, and equip one.

**Names from many cultures (built).** `data/names.json` holds first names (male and female) and family names for 58 nations and cultures: the first fifteen (Australia, New Zealand, Britain, the United States, Japan, Germany, Italy, France, Sweden, Brazil, South Korea, South Africa, Canada, Ireland and the Netherlands) are larger than before, and forty-three more are added across Latin America, Europe, East, South-East and South Asia, the Middle East, Africa and the Pacific. Australia keeps 60% of the weight; the established nations share 34%, the new cultures 6%, and the wildcard (5% of draws, any nation with names at random) gives every one of them an occasional driver. A first name never has a space in it (a compound is hyphenated, as in "Seo-yeon"), because the first word of a name is taken to be the given name. **Names that are not allowed.** Generated names are checked against a list of offensive words (each part of a name is compared in lower case) and a list of infamous people, and a name that matches is drawn again. A name that happens to match a real person who is not on the list, including a real driver, is allowed: the work-of-fiction disclaimer says so. Names of well-known real people and rulers are kept out of the lists themselves.

```latex
\text{Max tyre width (mm)} = \frac{\text{Kerb weight (kg)}}{5} + 40
```

| Kerb weight | Max tyre width | Width per tonne |
| --- | --- | --- |
| 900 kg | 220 mm | 244 mm |
| 1,000 kg | 240 mm | 240 mm |
| 1,200 kg | 280 mm | 233 mm |
| 1,500 kg | 340 mm | 227 mm |
| 1,800 kg | 400 mm | 222 mm |

- **The trade-off.** Light cars get more tyre width per kilo, so they corner better; heavy, powerful cars keep their straight-line advantage.
- **A maximum, not a fixed size.** Teams may run narrower tyres than their limit.
- **Road legal; everything else is free.** Any registered, road-legal car powered by an internal combustion engine, with any engine, power level, aero or parts, as long as it stays road legal. Electric cars are not allowed. Hybrids may enter only with their kinetic energy-recovery system removed.
- **Scrutineering.** Kerb weight, tyre width and road legality are checked after each run and race by the series' technical team under Declan Marsh. A car over a limit takes a penalty on the penalty scale (see "Penalties and the darker side"), and a car that is obviously illegal is disqualified.
- **Tyres.** One very resilient all-weather compound for everyone, supplied by Ironbark Tyre Co. and made to the Last Combustion spec. Each set lasts almost exactly one final race distance before it needs replacing. Allocation: unlimited sets in practice, one racing set for the prelim run, and one fresh set for the final race. Non-racing tyres are allowed on wet gap days during the prelims. There are no pit stops or tyre changes, so the race set runs the full final. Hard driving, wheelspin and sliding use up tyre life faster: a driver who overdrives can lose grip in the final kilometres, while a smooth driver keeps it to the flag.
- **Sporting penalties.** Causing contact is a Sportsmanship penalty on the penalty scale (see "Penalties and the darker side"). Cutting the course is not modelled.

**Changing cars.** An entry may switch cars during the season, but only to another car from the same manufacturer it started the season with.

**Design note:** at +40 mm, a 900 kg car gets about 10% more tyre width per tonne than an 1,800 kg car. That is the light car's cornering edge.

## Cars and upgrades

Every upgrade changes some mix of power, weight, handling, cost and road legality, and the Equalizer turns weight into a tyre-width trade-off.

| Category | Main effect | Trade-off |
| --- | --- | --- |
| Engine internals and tuning | More power | Cost; reliability |
| Intake and exhaust | More power | Noise limits can threaten road legality |
| Forced induction | Large power gain | Weight, heat, cost |
| Engine management (ECU) | Power and throttle response | Needs a tune for each change |
| Drivetrain | Traction and gearing for the course | Cost; heavier diffs add weight |
| Suspension | Handling, ride on bumpy roads | Too stiff hurts on rough courses |
| Brakes | Shorter braking, less fade on descents | Weight; cost |
| Weight reduction | Better cornering and braking | Narrower legal tyres under the Equalizer |
| Aero | Grip at speed | Drag; road-legality limits |
| Wheels and tyre width | Grip, up to the Equalizer limit | Wider is heavier and costs straight-line speed |

- **The parts.** Ten categories (engine, intake and exhaust, forced induction, ECU, drivetrain, suspension, brakes, weight reduction, aero, wheels), each in street, sport and race grades. 26 fictional makers serve them, five to a category, each selling its own three grades in every category it serves, priced in the data from $300 to $90,000 (each career then draws its own figures around these) (see `data/parts.json`). Four of a category's makers deal with any garage; the fifth is a premium maker that needs prestige 40 to 50 and sells stronger, dearer parts. No part beats another of its category and grade in every number for the same price or less. A car carries one part per category, and buying a part for a category replaces the old one. Prices are multiplied by the tier's upkeep factor. Parts add power as a percentage of the model's, change weight, and add small bonuses to grip, handling and traction, which the prelim and final simulations use. Weight reduction lowers the Equalizer limit, so the tyres narrow with it, which still nets a grip gain because a lighter car gets more tyre per kilogram.
- **Road legality.** A stock car has a budget of 100 and every part uses some of it (street parts 0 to 5, sport 0 to 18, race 8 to 30). A score below zero is not road legal. Scrutineering checks it, and the tyre width against the Equalizer, before each prelim round: a car that fails is disqualified, does not run, gets no time and is recorded as `disqualified`. A garage can fit too many parts, but the car cannot race until it removes some, and parts have no resale value.
- **Wear, servicing and repairs.** Fitted parts wear: every kilometre raced wears each part twice as fast as the chassis, and the wear of the most worn part adds to the chance of mechanical trouble in the final (a part at 100 wear is as risky as a worn-out chassis). A garage can service a car's parts, which resets their wear for a quarter of each part's price (after any supplier deal) in proportion to how worn it is. The chassis can only be restored, by a full restoration (see "Wear and reliability"): it costs as much as a new car, takes most of the wear away, and leaves a minimum wear that rises with every restoration. A car that crashes in a round (a prelim run or the final) costs a repair bill of 3% of its new price, charged when the round is settled.
- **Course setups.** Gearing, suspension and tyre width can be changed between rounds to suit each course.
- **Road legality.** Every part has a legality rating. A car that stops being road legal fails scrutineering and can't be driven home.
- **Suppliers.** Every part comes from a supplier. Fitting it earns that supplier a door spot and its contingency bonus.
- **Wear.** Parts and the chassis wear with distance and need servicing or replacing. Racing kilometres wear a car ten times as much as everyday and travel kilometres (see "Wear and reliability").
- **Car age limit (built).** Every tier has an oldest age for a car (`cars.maxAgeYears` in `data/balance.json`: Starter 25, Mid 20, Premium 12, Elite 15, Hyper 8; unique cars never age out). At each rollover a car whose age in the new season is past its tier's limit **retires if it never scored a point**: it leaves its garage, is taken off every listing and loses its entry, but keeps its profile in the Registry, where it is greylinked (`car.retired_year`, migration 0036). A car that scored even once never retires for age, but a car worn out by restorations (see "Full restoration") retires whether or not it scored. A computer garage whose entered car retires is given an old starter car in its place; the player's entry is not carried over, because the player chooses their cars, so the driver is free to be seated in another. Cars in a starter offer or an open auction are left alone.
- **Model year.** Every actual chassis has its own model year. A car built before a model's latest refresh is still a car of that model; its age and use set its wear and value.

### Randomised parts and cars

Built in M8 (slice 1 of [the M8 plan](M8_PLAN.md)). Every career should have its own parts and its own cars, without any of them being simply the best. Everything here is drawn from named streams of the career seed, so the same seed always gives the same figures, and the ranges live in `data/`.

- **Parts trade against price.** The data gives each category and grade its base figures. At the start of a career every maker's part draws each of its power, weight, grip, handling, traction, tyre and legality figures around them. Each figure has an exchange rate, and the price follows what was drawn, so a part that comes out better costs more and one that comes out worse costs less. No part is at least as good as another of its category and grade in every figure, and better in one, for the same price or less. Nor does a lower grade ever match a higher one: a street or sport part as good in every figure as a higher grade of its category always costs more than it.
- **Makers have a leaning.** A maker favours something (power, low weight, handling, road legality or price) across all its parts, so a maker is worth knowing.
- **Similar cars differ between manufacturers.** Each manufacturer draws a leaning in the same way (power, kerb weight or price) and applies it to all its models, so two models of the same tier and layout are close but not the same. A lighter car has narrower legal tyres under the Equalizer, so weight stays a trade-off.
- **Model years differ slightly.** Each model and model year draws a small change in power and kerb weight (a few per cent at most). A newer year is not always better. Two cars of the same model and year have the same factory figures.
- **Limits.** The differences between price tiers stay larger than the differences drawn within one, and the driver still matters more than the car (the balance tests hold this). Figures are drawn once and never change during a career, so a fitted part or an owned car stays as it was bought. Car figures are in `data/balance.json` (`carDraw`): a maker leans 3% more power, 2% less weight or 3% off the new price, and a model year moves power and weight by up to 2%. The unique tier is not drawn. Each car keeps its factory figures in the save. A career keeps its drawn parts in its save, the spread, leaning and exchange rates are in `data/balance.json` (`upgrades.draw`), and a last pass raises the price of any part that would otherwise beat another of its category and grade. A career started before this is built keeps its current figures. The figures of a car or part are public, like a spec sheet; wear and condition stay hidden as "Scouting and fog of war" says.

## Founders, Special Vehicles, and Ghost Record

- **Pyra Drake:** Founder and chairwoman of Last Combustion. **She, her car and her garage are not in the game yet.** A new career starts with none of them (the starting field has an ordinary 96th garage where Drake Motorsports used to sit, and the 313 entries are unchanged), and they come back only when the Founder's career is on, and as *Legends* in the Hall of Fame once that is built. Saves made before this change keep the garage they have. Born in **1996**, she celebrates her **35th birthday** in Season 1 (2031) and her **40th birthday** in Season 6 (2036). The opening ceremony and Round 1 practice always take place on her birthday, **March 31st**. She is a self-insert character and one of the best drivers in history, but does not actively race in LC main events. Her role is setting the first-ever course records, and her number **#313** is permanently retired. Her hometown is Healesville, Victoria, and she lives in Brisbane, Queensland.
- **Drake Motorsports:** Pyra Drake's personal team, based in **Brisbane**, Queensland, where she is founder and owner, with her unique vehicle being the fictional **Homura Shinku R-7**, a rotary-powered lightweight sports car.
- **Series management (Declan Marsh and Ingrid Halloran):** two administrators who are not related to Pyra or to each other run the day-to-day operations of Last Combustion from the Healesville headquarters, where they both live. Pyra remains chairwoman.
  - **Declan Marsh**, technical administrator, runs the technical side: the regulations and the Equalizer, scrutineering, telemetry, the drone fleet and the attention-flag AI. In the game he issues technical bulletins, scrutineering rulings and rule-change announcements.
  - **Ingrid Halloran**, interpersonal administrator, runs the interpersonal side: relations with garages, drivers, sponsors, suppliers and the media. In the game she handles number clashes, penalty appeals, entry disputes, ceremonies and the headlines about the series.
  - They appear as senders of messages and in the headlines, and they never race.
  - **Ageing.** They age like everyone else, and a successor takes over when they retire or die: one of their children or an unrelated person in a similar role (see "Commentary team", "Ageing and succession").
  - **Fictional characters.** "Declan Marsh" and "Ingrid Halloran" are fictional people, unrelated to any real person, and their names are placeholders that Nexxus may change.
- **Healesville HQ & Motoring Festival:** Healesville, Victoria is Pyra Drake's hometown and the global headquarters of Last Combustion. Every year on **November 11th**, Healesville hosts the Last Combustion Closing Ceremony and Awards Gala, kicking off the week-long **Drake Motorsports International Motoring Festival**.
- **Ghost Record:** Before every prelim session, a giant version of the series drones hovers over the course to project a ghost car. Each driver picks their ghost from six cars at the start of their own run: one of the top 5 drivers from last year's main series, or Pyra Drake's #313 Homura Shinku R-7 from the course's demo runs. In Season 1 there is no last year, so the ghost is Pyra Drake's #313 demo run only.
  - **Easy.** The ghost runs at the driver's own pace, always staying 2 seconds ahead, giving hints and assistance.
  - **Hard.** The ghost faithfully recreates the original driver's qualifying run.
  - **Built so far (M7).** The prelims are simulated in one batch, so the ghost is a pick made before a round's prelims and settled after them, not a car on a live view. From the second season the Entries panel offers, for each of the garage's entries, no ghost, the Easy ghost, or a Hard ghost from last season's top five drivers by points who set a time on the same course (the six cars of the design are five drivers and Pyra Drake's #313 demo run, which is not in the game yet, so the first season has no ghost at all). With the Easy ghost picked, the screen also shows a lap to aim for (`expectedLapMs`: what that driver and car should manage on the course in still, mistake-free conditions, less the two seconds the ghost runs ahead), a guide only. The live ghost stays a picture, and the ghost never changes a lap. A Hard ghost's time is that driver's prelim time on the course last season; a run that is faster beats it, and an equal or slower one, or one that ended without a time, does not. The Easy ghost's time is the entry's own run less 2 seconds (`ghost` in `data/balance.json`), so it is always ahead and is neither beaten nor lost to; its hints and assistance wait for the live view of slice 3. The picks are for the next round whose prelims have not been run, and the list under them shows how the last round's ghosts went. A ghost changes nothing else: not pace, fans, reputation or rivalries.

## History from 2026 and the wider world (planned)

Not built yet, planned for M8 (slice 6 of [the M8 plan](M8_PLAN.md)). **Where this section and a built rule elsewhere in this document disagree, this section is the new design and the other rule stands until it is built.**

### The series runs from 2026

- **Five seasons of history.** The series' first season is 2026, the year the game was launched. A career still starts in 2031, which is now the sixth season. The seasons of 2026 to 2030 are simulated from the career seed when the career is created, so every career has its own champions, records and rivalries.
- **What the history leaves behind.** Season results and champions in the Almanac, course records, driver and garage reputation, fans, gold and silver borders, rivalries, cars with race kilometres and a results history, and last season's ranking.
- **Rules that change for 2031.** Numbers 1 to 40 follow the 2030 ranking and the Round 1 order is seeded by it. Ghosts are offered from the first season of a career. Rookie of the Year is given in 2031. Chassis can start with race kilometres. A driver can start with a gold border.
- **Fans.** The series has 1,000,000 fans in 2026 and about 3.1 million by 2031: the 25% a year of its first five seasons, with the buzz, attention flags and festival bonuses counted inside that figure. From 2031 the later growth applies (8% a year plus the bonuses), and the Junior launch still adds its 10% in 2036.

  | Season | Series fans |
  | --- | --- |
  | 2026 | 1,000,000 |
  | 2027 | 1,250,000 |
  | 2028 | 1,600,000 |
  | 2029 | 2,000,000 |
  | 2030 | 2,500,000 |
  | 2031 | 3,100,000 |

- **Nations' fans.** A nation's base is the square root of its population, times how well the series is known there, times how far the series has grown since 2026. No named flag has fewer than 5. The square root gives small nations far more than a straight share of their population. Every nation needs a population in `data/flags.json` for it. How well the series is known changes as it ages, moving smoothly between these years: Australia starts far ahead and ends with a slight lead per head, then the rest of the Asia-Pacific, then Europe and North America, then everyone else.

  | Region | 2026 | 2031 | 2036 | 2046 onwards |
  | --- | --- | --- | --- | --- |
  | Australia | 8 | 5 | 3.5 | 2 |
  | Rest of the Asia-Pacific | 1 | 1.1 | 1.2 | 1.25 |
  | Europe and North America | 0.4 | 0.6 | 0.8 | 1 |
  | Africa, South America and the rest of the world | 0.1 | 0.2 | 0.4 | 0.8 |

  Examples, with about 5 million series fans in 2036 and 11 million in 2046. A big country passes Australia in total fans in time, though not for its size.

  | Nation | 2026 | 2031 | 2036 | 2046 |
  | --- | --- | --- | --- | --- |
  | Australia | 40,800 | 79,000 | 89,000 | 110,000 |
  | Japan | 11,100 | 38,000 | 67,000 | 150,000 |
  | United States | 7,300 | 34,000 | 73,000 | 198,000 |
  | Brazil | 1,500 | 9,100 | 29,000 | 127,000 |
  | Nigeria | 1,500 | 9,200 | 30,000 | 128,000 |

- **Drivers and garages.** In 2026 a new driver starts with 50 to 2,000 fans (typically 250), a garage with 250 plus 40% of its drivers' fans, and a car with 30% of its driver's. The history then raises them. A new garage founded by the player in 2031 starts with 50.
- **Results only.** The history simulates entries, results and who moved where, not daily life or money, so creating a career stays quick.

### Pyra Drake and Drake Motorsports

- **Racing years.** Pyra Drake raced the #313 Homura Shinku R-7 from 2026 to 2030, as one of the best drivers in history, and retired at the end of 2030 to manage her garage. Her results are part of every career's history. #313 is retired with her.
- **Her garage in a standard career.** Drake Motorsports is in the 2031 field as one of the 96 garages, managed by her. The field stays at 96 garages and 313 entries.
- **Dragon-blooded drivers.** Drake Motorsports heavily favours signing dragon-blooded drivers: at the start of a career and whenever it fills a seat, a dragon-blooded driver who is free counts many times more than anyone else (a weight in `data/balance.json`, proposed 10). As elsewhere, the game does not explain them.
- **The Founder's career** is unchanged in how it starts. The player takes her place in 2031, with the history above behind her.

### The Junior Series

The Junior Series still launches in 2036. Nothing of it exists in the 2026 to 2030 history.

### Nations and growth

- **Where the series is known.** It starts well marketed in Australia and the Asia-Pacific, with word of mouth in Europe and North America. Proposed shares of drivers and foreign garages: 60% Australia, 28% the rest of the Asia-Pacific (Singapore included), 12% everywhere else.
- **Makers and sponsors from more nations.** Car makers, part makers and sponsors come from more Asia-Pacific nations (among them New Zealand, China, Taiwan, Thailand, Malaysia, Indonesia, India and Singapore) as well as Europe and North America. Sponsors stay mostly Australian.
- **Sponsor names are drawn from the seed**, from word lists per country, like car makers and models.
- **The world grows into the series.** In 2026 most companies are Australian or from the Asia-Pacific. More sponsors, car makers and part makers enter as the series spreads, and some leave. The shares by year are in `data/`. A company that leaves can return, as now.
- **Saves from before** keep their names, nations and history: the new history is for new careers.

## Attention flags

Every car's driving data is streamed by telemetry to the central computer at Last Combustion headquarters. The AI there flags drivers it judges to have superior skill, and alerts both the broadcast and every garage's comms room.

- **Trigger.** The AI compares live sector times against a predicted pace for each car, based on its power, weight, tyre width and the conditions. A driver whose pace beats that prediction by at least 2.5 standard deviations (measured across the field) gets flagged. That should mean a flag only once or twice per round.
- **When.** Flags can fire during prelim runs and during the final race.
- **Broadcast.** Flagged cars get priority on the main broadcast feed, with an on-screen marker and drones switched to follow them. The criteria are strict, so it is rare.
- **Comms rooms.** Every garage is alerted, not just the driver's own.
- **Effects.** A flag boosts fame and draws sponsor and supplier interest. Rival garages notice too, so a flagged driver may get contract offers from them.
- **Scouting.** Flags on other garages' drivers are leads for the player, especially drivers who don't have a gold border yet.

**How flags work in the game.** The prelims raise flags (`attentionFlags`, `src/sim/prelim/attention.ts`; the threshold is `sim.attention.zThreshold` in `data/balance.json`). Each run's time is compared with what its car alone should manage in the day's conditions (power, weight and tyres on that road, with no driver in it, plus any setup gain), and the gain is compared across the whole field: a run at least 2.5 standard deviations above the field's average gain is flagged, and a crash cannot be flagged. The comparison is made over the whole run, with the gains of its sectors added up, and not sector by sector, because a sector-by-sector test at 2.5 standard deviations would flag dozens of runs a round and the design asks for once or twice; measured over many seeds and all six courses it is about 1.6 a round. The sector where the driver gained most is recorded. A flag is an `attention` row in the event log (the sector, the z score and the gain in milliseconds). It gives the driver 0.6% of the series audience (`fans.gains.attention`, shared with the garage, car and flag like any other gain), and the series audience grows by 0.5% for each flag raised in the season that has ended (`fans.series.attentionGrowth`). The ATTN pennant marks a flagged run in the prelim results and in the Registry; a driver's and a garage's profile list their flags, and the Almanac's Records tab ranks drivers and garages by flags.

**Flags, not built yet.** Flags in the final race, the broadcast priority and the drones, the comms-room alert, sponsor, supplier and rival-garage interest, and contract offers after a flag.

**Crash highlights.** The prelim field is a mixed bag, and some viewers tune in to watch less-skilled drivers crash expensive cars spectacularly. Big crashes make the highlight reels: they raise a driver's fame as notoriety but cost reputation, on top of the repair bill. *Built (M7):* after each final the round's crashes are looked at (prelim runs and the final). A crash in a final always counts; a prelim crash counts when its repair bill is 15,000 or more (3% of the car's new price, so a car of 500,000 or more, about the top fifth of models). The dearest two a round make the reel (`news.highlights` in `data/press.json`). A highlight gives the driver 0.15% of the series audience in fans (so their fame, which is their notoriety, follows, and the cap holds) and costs 2 reputation points (never below 0; nothing in the game restores reputation, so the cost lasts). It is written to the event log as a `highlight`, and the press writes it up. Practice crashes and mechanical failures never count, and the reckless-crash loss is not built yet.

## Simulation model

Races are simulated sector by sector from course, car and driver data; the player directs strategy rather than steering.

- **Course data.** Each course is split into sectors, each tagged with a road type (forest, coast, mountain, night), corner density, elevation change, straight length, road width and overtaking spots.
- **Prelim runs.** Each sector time comes from the car's fit to that sector (power, weight, tyre width, setup), the driver's pace and road affinity, track temperature, and random variance that shrinks with consistency.
- **Final race.** Simulated lap by lap and sector by sector. A faster car overtakes when its margin beats the defender's racecraft and the road width allows it.
- **Tyre life.** Each sector uses tyre life based on driving style and tyre management. Near the end of the set, grip drops.
- **Incidents.** Mistakes become more likely when pushing, on worn tyres, in the wet, or with low composure. A crash brings damage, a drone stop signal and possibly retirement.
- **Player calls.** Push, balanced or conserve for each driver; attack or defend; team orders between a garage's cars.
- **Attention flags.** Each sector's gap to predicted pace is compared across the field:

```latex
z = \frac{(t_{predicted} - t_{actual}) - \mu}{\sigma} \qquad \text{flag if } z \geq 2.5
```

Here μ and σ are the mean and standard deviation of that gap across all drivers on the same course.

## Final race engine

The M3 engine plays the final sector by sector for the whole field at once. All numbers are in the `final` block of `data/balance.json`.

- **Grid and traffic.** The 15 qualifiers start in prelim order, 1.5 s apart. Cars keep a minimum gap of 0.25 s, and a car within 3 s of the car ahead is "close" and loses time stuck behind it.
- **Overtakes.** A pass can happen only at an overtake spot, when the attacker is within 0.5 s. The score is 50 x speed advantage + racecraft difference / 100 + a stance bonus, and it must beat 0.25 (0.40 on narrow roads). A close failed pass can end in contact (a Sportsmanship penalty taken as places, damage, a slower defender). Each completed pass pays the garage $10,000 as an overtake bonus.
- **Calls.** Each player entry has a call: push (faster, more tyre wear, more incident risk), balanced, or conserve (slower, less wear and risk). Team orders are free, hold or swap. The computer sets calls for every other entry.
- **Tyres.** Tyre wear depends on the call, the driver's aggression and tyre management, and the car's wheelspin and slide. The base loss is set so a reference driver on a balanced call ends the race with about 8% life. Below 20% life the car loses time (a time multiplier, 0.003 per point), instead of the Fit multiplier used in the prelims.
- **Mechanical trouble.** Each sector has a small chance of a mechanical warning that grows with wear. A warning becomes a limp mode if the driver is conserving, and a retirement otherwise.
- **Crashes and drones.** A crash brings out a drone stop: the field holds for 60 s with 0.5 s between queued cars.
- **Weather.** One race in about eight has rain for 1 or 2 laps part-way through. It pauses the race so the player can change calls, and wet skill matters.
- **Pauses.** Events that need a decision pause the race. Results do not depend on where the player pauses.
- **Classification.** A car is classified if it finishes or completes at least half the distance. Positions 1 to 15 take points and prize money from `data/points.json` and `data/prizes.json`, and the pole-sitter's bonus is paid with the overtake bonuses (table `season_bonus`).
- **Records.** Sector exit times, tyre life and positions are stored in `timing` for the timing screens, prize money in `ledger` and the garage's cash, and racing kilometres and wear on each car.

## Incidents, rivalries and storylines

Things go wrong, people clash and stories build. This system turns the simulation's raw events into incidents the player can react to, rivalries between drivers, garages, manufacturers and nations, and storylines that run across practice, prelims, races, events and whole seasons. All of it is recorded in the event log, feeds the headlines and commentary, and moves fans, reputation and sponsor interest.

### Incidents

Incidents are rolled per sector from the incident formula (see "Formulas"), then given a type. Each has a cost, a way the player can respond, and a record.

| Scope | Incident | What happens | Player response |
| --- | --- | --- | --- |
| Practice | Breakdown | A worn part fails (see "Wear and reliability"); the session ends and the part needs repair or replacing | Order the repair before prelims, or swap the part |
| Practice | Crash | Damage and repair days; may rule the car out of the next session | Repair, or run the spare setup |
| Practice | Setup breakthrough | A run finds time; the garage learns a better setup for that course | Keep it, or keep it secret from rivals who watch the timing |
| Practice | Sandbagging | An entry hides its pace with a slow run; rivals misjudge it | Scout, or bluff |
| Prelims | Run ended | A crash or failure on the single lap means no time and no placing | None in the moment; repairs and apology to sponsors afterwards |
| Prelims | Wildlife on the road | Kangaroos and other animals can cross the road; drones warn, and a late warning costs a mistake | Drone alert; driver composure decides the reaction |
| Prelims | Blocked course | A stopped car brings the drone stop signal; the next runner is held and restarted | Accept the restart or protest |
| Final | Mistake and spin | Time lost (1–4 s and 10–25 s) | Push, balance or conserve calls |
| Final | Contact | Two cars touch; a Sportsmanship penalty (places at the flag), damage, and rivalry heat | Appeal to Ingrid Halloran's office |
| Final | Mechanical failure | Engine, brakes, gearbox or tyre trouble from worn parts | Conserve to reach the flag, or retire |
| Final | Weather change | Rain, or a damp patch, arrives part-way | Wet skill and tyre calls matter |
| Final | Lost grip | An over-driven tyre set loses grip in the last kilometres | Conserve earlier |
| Final | Drone stop | A crash ahead blocks the road; the following cars are held | Hold position, attack or defend on the restart |
| Event | Scrutineering finding | A car found over the Equalizer limit or not road legal takes a Technical penalty, or a Palpably Unfair Act if it is obviously illegal | Appeal; Declan Marsh's team rules on it |

- **Pauses.** The simulation pauses for the player on contact, a mechanical warning, a drone stop, a weather change and an attention flag.
- **Consequences.** Every incident writes an event-log row with its scope, the entries involved and the point on the lap (distance along the outline). Damage and retirement follow the existing rules.
- **No racing deaths.** Incidents cause damage and injury time only (see "Careers over time"). People do die outside racing (see "Death").

### Rivalries

A rivalry grows from repeated meetings between two parties. Drivers are the main case, and garages, manufacturers and flags can also have one.

- **Heat.** Each pair has a heat score that rises with shared moments and decays 10% each round. Typical gains: finishing within 3 s of each other (+8; a final lasts three to five hours, so half a second would almost never happen), contact (+15), an overtake in the final (+6), a head-to-head in the title fight (+10 per round), a driver moving to the other's rival garage (+20), a public jab in the press (+10), taking a rival's race number (+10). Heat is worked out once for each final, for every pair of drivers in the world. For now only a close finish and a head-to-head between the two title leaders (from the second round of a season) add heat; the others join as the incident, press and transfer records they need are built. A pair that has not yet reached Spark is kept while it is still above 10 and ends otherwise, and a pair is held just under Spark if either driver already has three live rivalries, unless it is hotter than that driver's coolest one, which it then replaces.
- **Levels.** Spark (heat 30), Rivalry (60), Feud (90) and, for a pair with at least five seasons of history, Legendary. A rivalry ends when heat falls below 10, a party retires, or a reconciliation event is accepted.
- **Effects.** Rivals who race each other draw extra broadcast attention and fans (a driver's own fan gains ×1.1 at Spark, ×1.25 at Rivalry, ×1.5 at Feud and Legendary, in a final the rival also races, using the level before that round's heat is added). Head-to-head, both lose a little composure and gain racecraft aggression; sponsors and the media pay attention, and the next meeting appears in the headlines.
- **Limits.** A driver has at most three live rivalries. The player's drivers get a rivalry board, at the bottom of the Drivers panel, with the history of meetings. A save from before rivalries starts with none, and they build from the first final played.
- **Other kinds.** Garage rivalries (Garage Championship battles), manufacturer rivalries (Manufacturer Championship battles) and nation rivalries (flag standings) use the same heat rules at a slower pace.

### Storylines

A storyline is a short arc of connected beats, built from the records and shown to the player as a thread. Storylines give the world memory without scripting every season.

- **Templates.** Storylines are data-driven templates: a trigger, up to five beats, and an outcome. Examples:
  - *Rookie on the rise*: an unknown driver scores in a prelim, then a first final, then the gold border.
  - *Comeback*: a driver returns from a bad crash.
  - *The last season*: a veteran announces their final year.
  - *Underdog garage*: a one-car garage reaches its first final.
  - *Hometown hero*: a local driver at the Healesville finale.
  - *Defending champion's slump*: a champion who loses form.
  - *Manufacturer war*: two makes fight for the title.
  - *Flag pride*: a nation's drivers rally.
  - *New model*: a manufacturer launches a successor and a driver is picked to race it.
  - *Rivalry feud*: a rivalry reaches Feud level and goes through a build-up, a showdown and an aftermath.
- **Beats across scopes.** A beat can happen in practice, in the prelims, in the final, at an event or at season level, and a storyline normally spans several. For example, *Rookie on the rise* might begin with a strong practice run, pay off in a prelim, and finish with a gold border at season end.
- **Choices.** Some beats give the player a choice: how to answer the press, whether to accept a sponsor's request, whether to protest. The choice changes the outcome and moves fans, reputation or relationships.
- **Outcomes.** Each storyline pays out in fans, reputation, relationship changes, sponsor interest and headlines, and writes to the history.
- **Pacing.** At most three storylines are highlighted for the player at a time, and the rest play out in the headlines. AI garages and drivers have storylines too.
- **Events.** Between rounds and at the festival, event cards bring stories to the player: press days, charity drives, a visit from Pyra Drake, technical bulletins from Declan Marsh and disputes handled by Ingrid Halloran.
- **Seasons.** Season-level arcs track the title fight, the Garage and Manufacturer Championships, driver retirements and new entrants, and the yearly lineup refreshes.
- **Built so far (M7).** The engine reads templates from `data/storylines.json` and runs once after each final. The first template, *Rivalry feud*, starts when a live rivalry reaches Feud (or Legendary) and has three beats: a build-up when it starts, a showdown the next time both drivers are classified in the same final, and an aftermath the round after that. A feud that cools before the showdown ends the storyline. A storyline that involves one of the player's drivers is highlighted (three at a time, the rest play out in the history) and gives that driver an event card at the build-up (answer the press: fuel the fire, or take the high road) and at the aftermath (shake hands, or keep the grudge). A choice moves the driver's fans (a share of the series audience, within the cap), the driver's reputation (0 to 100) and the relationship between the two drivers; the card does not stop the calendar, and one nobody answers passes after the next round with no effect. Every beat and every answer is written to the event log as a `story` event. The Drivers panel lists the stories and the pending cards. Still to come: the other templates, the cards for press days and the festival, and headlines for beats.
- **Moddable.** Templates, incident tables and rivalry weights are data files, so mods can add or change them.

## Core gameplay loop and progression

Each round, the player prepares in the garage, fights through the prelims, races the final if they make the top 15, and banks the rewards before the next round.

**Progression has two tracks:**

- **Drivers:** unknown with a fresh number → first points (top 31) → gold border (first final) → race wins and trophy decals → champion, with #1 and its black box.
- **Garages:** a single entry → more entries and gold-bordered drivers → higher prestige, better sponsors and suppliers → a multi-car operation contending for the Garage Championship.

## Drivers

Every driver has hidden potential and visible stats that grow with experience, and a career that runs from rookie to retirement.

| Stat | What it does |
| --- | --- |
| Pace | Raw speed over a lap |
| Consistency | How close each run is to the driver's best |
| Racecraft | Overtaking and defending in the final |
| Tyre management | How much grip is left at the end of 300 km |
| Composure | Performance under pressure and on the main feed |
| Wet skill | Pace in rain during the final |
| Road affinity | Separate ratings for forest, coast, mountain and night roads |
| Potential | Hidden ceiling for growth |

- **Profile.** Age, nationality, flag, hometown, residence, number, fans, fame, reputation, contract and salary.
- **Growth and decline.** Stats rise with experience on each kind of road and fall slowly with age.
- **Contracts.** Length, salary, lead or development role, and a release fee. Rival garages can make offers, especially after attention flags.
- **Junior pathway.** Junior drivers who reach a Super Series final earn gold and leave Junior eligibility.

## Personalities and traits

Drivers, cars and garages have traits, in the manner of an RPG. Traits give each one a recognisable character, make choices more than a stat comparison, and feed the incident, rivalry and storyline systems. Traits are data (`data/traits.json`), so mods can add or change them.

**Drivers (full depth).** Each driver has a personality and 2 to 4 traits.

- **Personality.** Five axes from 0 to 100: Temperament (calm to fiery), Ambition, Loyalty, Sociability and Discipline. They are generated with the world, drift slowly with events, and are visible only as descriptive words until the player has worked with the driver.
- **Traits.** Named, with a clear effect and sometimes a drawback. Examples: *Wet-weather Wizard* (wet skill bonus), *Tyre Whisperer* (less tyre loss), *Hot-headed* (higher contact chance, bigger rivalry gain), *Clutch* (composure bonus in the final), *Media Darling* (faster fan growth), *Homebody* (better on home road type, unhappy far from residence), *Loyal* (accepts renewals, rarely listens to rival offers), *Mercenary* (follows the money), *Mentor* (raises a teammate's potential growth), *Glass Jaw* (composure drops after a crash).
- **Earned traits.** Traits can be gained or lost through career events (a first win, a serious crash, a long rivalry), up to a cap of four.
- **Where they act.** Race calls and team orders (a hot-headed driver may ignore "hold"), negotiations (ambition and loyalty shift asking price and willingness to move), incidents and rivalries, and storyline cards.

**Cars (light).** Each chassis has up to 2 traits that come from its model and its history, such as *Balanced*, *Peaky power*, *Heavy front*, *Tyre eater*, *Cooks its brakes*, *Reliable*, *Restored* (a repaired car) or *Provenance* (auction-house history). Traits are small modifiers to the existing car ratings, wear or mechanical risk, and are shown on the car and at auction.

**Garages (light).** Each garage has a culture with 1 or 2 traits, such as *Family outfit*, *Data-driven*, *Penny-pincher*, *Talent factory*, *Old guard* or *Showboat*. They shape AI behaviour (spending, risk, how they treat young drivers, which sponsors they court), what a player garage's staff and drivers expect, and the tone of storylines.

**Rules.**

- Traits never replace stats. A trait is worth about +-1 to 3 rating points or a clear behavioural change, and every strong upside has a cost.
- All trait values and probabilities live in `data/traits.json` and `data/balance.json`, and generation uses the named stream `worldgen:traits`, so the same seed gives the same personalities.
- Trait names and descriptions are in `locales/en.json`.
- Founder's-career characters and the commentary team carry fixed traits written by hand.

**Build order.** M4 (negotiation) adds personality to driver generation and contracts, M5 adds earned traits and driver-development effects, M7 adds trait-driven incidents, rivalries and storylines. Car and garage traits arrive with the auction house and AI garage behaviour in M4.

## Driver gear

Drivers wear gear that adjusts and boosts their attributes: a helmet, a race suit, gloves, boots and up to two trinkets. Gear belongs to the driver, not the car, so it follows them to any garage.

**Slots.** Helmet, suit, gloves and boots (one each) and trinket (up to two). A loadout that breaks the slot limits is not allowed.

**Tiers.** Better tiers give bigger boosts, and every item stays inside the boost budget of its tier (the total points it adds across attributes).

| Tier | Boost budget | Price | How it is obtained |
| --- | --- | --- | --- |
| Basic | 1–2 points | $300–$800 | Gear shop |
| Club | 3–4 points | $2,000–$4,500 | Gear shop |
| Pro | 6–8 points | $13,000–$28,000 | Gear shop |
| Elite | 9–12 points | $70,000–$130,000 | Gear shop, or earned |
| Legendary | 12–16 points | Not for sale | Earned through a storyline, or found at auction |

**What gear changes.** Items boost Pace, Consistency, Racecraft, Tyre management, Composure, Wet skill, or one road affinity (forest, coast, mountain or night).

- **Cap.** Gear raises any single attribute by at most +10 in total, and no attribute goes above 99.
- **Set bonus.** Several pieces from the same supplier give a bonus: 2 pieces +1 Composure; 3 pieces +2 Composure and +1 Consistency; 4 pieces +3 Composure and +2 Consistency.
- **Effective stats.** The simulation uses a driver's stats with gear applied. The driver's own record is never changed, so taking gear off puts the driver back exactly where they were.

**Suppliers.** Gear comes from four fictional suppliers: Brumby Gear (Australia), Vanta Safety (Italy), Kinetic Works (Japan) and Nordlys Racewear (Sweden). Their logos can also appear on the driver's suit and helmet in a sponsorship deal (see "Sponsors and suppliers").

**Trinkets.** Small personal items such as Worn Dice, a Wattle Sprig or a Brass Stopwatch. Two special ones are never sold: the **Border Coin** (an elite trinket earned the first time a driver wins a gold border) and the **Founder's Coin** (legendary, given by Pyra Drake in a storyline).

**Gear wear (built).** Gear wears with racing, like parts do: every racing kilometre adds 0.03 wear to each item a driver wears, times a tier factor (basic 1, club 0.8, pro 0.6, elite 0.45, legendary 0.3), up to 100 (`repairs` in `data/balance.json`, column `driver_gear.wear`). A worn item gives less of its boost, down to 40% at 100 wear, and a piece at 80 wear or more no longer counts towards a supplier set bonus. The driver's own record is still never changed. The Drivers panel lists the gear of the player's entered drivers with its wear, and the garage can have the maker refurbish an item for half its price in proportion to its wear. Earned and found items that are not sold (price 0) cannot be refurbished and simply wear on. Computer garages have their entered drivers' worn gear refurbished at each rollover as far as their cash goes.

**Starting gear.** In Season 1 every AI driver wears a basic kit that matches their garage's budget: well-funded garages kit their drivers out in club and pro gear, small garages in basic gear. A new player's driver starts with basic gear.

**Where it appears.** The gear shop, the driver profile and the contract negotiation (a garage can include gear in a driver's contract). Famous gear, for example a champion's helmet, can come up at the auction house. Gear data lives in `data/gear.json`, so mods can add items, tiers and suppliers.

## Sponsors and suppliers

Sponsors pay for exposure and suppliers pay for results, and both scale with a garage's prestige and its drivers' fame.

- **Title sponsor.** One per garage. Pays a season fee, with bonuses for finals and wins. Bigger sponsors need higher prestige.
- **Door suppliers.** Only suppliers whose parts are fitted. Each pays contingency bonuses on results, and offers discounts on its parts.
- **Deal terms.** Length, payments, performance targets, and penalties for missing targets or dropping a supplier's part.
- **Fame link.** Famous drivers and numbers bring better offers.

## Garage operations

Last Combustion is as much a garage simulation as a racing simulation and a driver manager. A garage is a business with premises, staff, suppliers and bills, and how well the player runs it matters as much as how well the cars lap. This section covers the people on the payroll, the buildings, and the companies that keep the lights on and the cars moving. Money, ownership and the people around the garage are covered in "Career and economy systems", "Ownership and the cap table" and "People and relationships". Everything here is data (`data/executives.json`, `data/suppliers.json`, `data/facilities.json`), so mods can change it. Numbers are proposed and tunable.

**Mechanics (built).** A garage can employ mechanics, who look after its cars. Each has a skill from 0 to 100 and asks a weekly wage from their skill (`$300 + $4 × skill`, so $500 for a middling 50), paid a round at a time (a year's wages shared over the six rounds). Crew cover is the mechanics' skill added up as shares of an expert, per entry, and never more than 1: one expert per entry is a full crew. A full crew saves 25% of part wear and 20% of the bill for crash repairs. Offers come from the career seed, four at a time, and stay the same until someone is hired. Letting someone go costs a round's wages as notice, so hiring a crew for a race and dismissing it after is no cheaper than keeping it. A garage can employ up to twelve. The Staff panel lists the crew, what it saves and costs, and the people looking for work. A garage with no mechanics is looked after by the owner, which is the Owner-driver start.

**Executives.** Above the workshop floor, a garage can appoint executives. Each is a named person (fictional, with a personality, traits and a hometown, like the drivers) with a role, a skill from 0 to 100 and a salary. A role holds one person, and the bonus is `skill ÷ 100 × the role's maximum`. Executives are hired through the contract negotiation (salary, length of one to three years, a bonus on results and, once the garage has shares to give, equity options: see "Ownership and the cap table"), can be poached by rivals, retire at 60 to 70 and are replaced from the same pools as other staff.

| Role | What it does | Maximum at skill 100 |
| --- | --- | --- |
| Chief Executive | Runs the business. Lifts every other executive's bonus, and garage prestige rises faster. | +10% to the other bonuses, +25% prestige gains |
| Commercial Director | Better sponsor offers and more sponsors willing to talk. | +20% title sponsor fee, sponsors' minimum prestige 10 points lower |
| Contracts Director | Negotiation power in every deal the garage makes (drivers, sponsors, manufacturers, suppliers, executives): the garage's leverage rises. | +0.05 leverage (the limit is ±0.2), one more counter of patience from skill 80 |
| Head of Marketing | Faster fan growth for the garage's drivers, cars and the garage, and more merchandise income. | +25% fans gained from results, +30% merchandise income |
| Operations Director | Cheaper utilities, fuel and logistics, and shorter supply outages. | −15% on those bills, outages 30% less likely to run on |
| Finance Director | Cheaper money. Lower auction fees, earlier warning of trouble, and kinder terms when money runs short. | Buyer's premium 10% to 7%, seller's fee 5% to 3%, bailout interest halved |
| Technical Director | Better cars. Parts cost less and wear more slowly (stacking with the crew), and scrutineering problems are flagged before they bite. | −10% part prices, −15% part wear |
| Sporting Director | Better drivers. Training works harder, gear lasts longer and drivers settle in faster. | +25% training effect, −20% gear refurbishment cost |
| Head of Scouting | Sharper scouts. Their skill lifts every scout the garage has (see "Scouting and fog of war"). | +25% to every scout's skill (never past 100) |

A garage's prestige sets how many executive roles it may fill: the first at prestige 10, then one more for every 10 points, so all eight at 80. An executive costs `$40,000 + $1,200 × skill` a year, about $100,000 for a middling 50. That makes them a real decision: an Operations Director saving 15% on utilities, fuel and logistics pays for themself only in a garage with several entries, while a Commercial Director pays for themself as soon as a title sponsor is in play. Executives have the same personality axes and traits as drivers (see "Personalities and traits"): an ambitious executive wants a bigger role and may leave for a rival, a loyal one stays through a bad season, and two executives with a bad history in the relationship table (see "People and relationships") work worse together.

**Executives.** The Staff panel's Executives tab appoints executives to any of the nine roles. A garage's slots follow its prestige (the first at 10, then one more for each 10), and the player's prestige now moves with what the garage does: it starts at 1 and rises by 4 for each entry after the first, 2 for each gold-bordered driver in its entries and 5 for each Drivers' Championship won, up to 100 (`refreshPlayerPrestige`: so a third entry and a gold-bordered driver are about what the first slot takes; computer garages keep the prestige they were drawn with for now). Each role has three people on offer, drawn from the career seed, with a name, an age, a skill from 35 to 90 and an asking salary of `$40,000 + $1,200 × skill`. Up to three people from the job market are also offered for each empty role (see "Job market"), drawn for the year with a good relationship favoured, each by their own stream (`exec-market:<garage>:<role>:<year>`); their skill is a reading unless they have worked for the garage before, and talks that fail leave them on the market. Nobody who is already a person in a role is offered as a newcomer to it: a draw with their name is passed over for the next one from the same stream, so a role always has three newcomers. Hiring is a negotiation like any other (a new `executive_contract` kind: salary and a contract of one to three years, with the executive's walk-away salary from their skill against the garage's prestige and their relationship, and the garage's own Contracts Director helping). Salaries are paid a round at a time (a sixth of the year, ledger category `salaries`), dismissal costs half a year's pay, and a contract that runs out ends when the next season starts, so the player renegotiates or replaces. The bonuses are live: the Contracts Director adds leverage and, from skill 80, a counter of patience to every driver, sponsor and supplier or manufacturer negotiation; the Commercial Director raises the title sponsor fee asked and lets sponsors with a higher minimum prestige talk; the Head of Marketing multiplies the fans the garage's drivers win and its merchandise income; the Finance Director cuts the auction buyer's premium and seller's fee; the Technical Director cuts part prices and part wear (stacking with the crew); the Sporting Director makes training work harder and gear refurbishment cheaper; and the Chief Executive lifts every other bonus. The Operations Director is live now that suppliers are (he or she cuts every supply bill, see "Utilities, fuel and logistics"). **Retirement, poaching and the Chief Executive (built).** Each executive retires at an age from 60 to 70, drawn once for each person from the career's seed (`executive:retire:<id>`), when the next season starts. Each year a rival may also poach an executive: the chance is `4% + 8% × skill ÷ 100`, multiplied by `2 − (their pay ÷ the market pay for their skill)` (kept between 0.25 and 2, so an underpaid star is the likeliest to go), drawn from the seed (`executive:poach:<id>:<year>`). The Executives tab says who left and why, and the reason is kept (a contract that ran out, dismissal, retirement or poaching). A Chief Executive makes the prestige the garage has earned above the base count for up to 25% more, in proportion to skill. Not yet built: personality and traits for executives, a bonus on results, and equity options (the cap table has an option class, but no executive is granted any yet).

**Facilities.** A garage can build and upgrade its premises, much as a stable builds its yards. Each facility has levels from 1 to 5, a build cost, a running cost each round and an effect, and some need others first (the simulator needs the data room).

| Facility | Effect per level | Notes |
| --- | --- | --- |
| Workshop bays | Entries the crew can look after at once; each bay lifts crew cover | The base site starts with two bays |
| Dyno and data room | Better setup information in practice (a small bonus to the garage's shared prelim data) | Needs power from the grid or solar |
| Driver simulator | Trains drivers between rounds, adding to training | Needs the data room |
| Medical room | Injured drivers return sooner | |
| Tyre and parts store | Part and tyre prices fall slightly, fewer parts out of stock | |
| Hospitality suite | Sponsors are happier and more willing to talk; relationships recover faster | |
| Solar array | Lowers electricity bills and softens outages | A hedge against the grid |
| Water tanks | Lowers water bills and softens outages | |
| Fuel store | Buffers race and travel fuel, so a shortage bites later | Needs a licence, rare in the post-petrol world |
| Transporter fleet | Own transport: lower logistics bills, no late deliveries | Running costs rise with the fleet |

**Facilities.** The Operations panel has a Facilities tab where the player builds and upgrades seven facilities (`data/facilities.json`): workshop bays, the dyno and data room, the driver simulator, the tyre and parts store, the solar array, water tanks and the transporter fleet. Each has levels 1 to 5. Level 1 costs the facility's build cost ($8,000 for water tanks up to $60,000 for the simulator) and each next level costs 1.6 times the one before, paid at once; each level held also costs a running amount every round, written to the ledger as `facilities` with the round's other bills (a few hundred dollars a level). Per level: workshop bays lift the crew's cover, and the most it can reach, by 5%; the data room makes a practice setup breakthrough 15% more likely; the driver simulator adds 8% to the effect of driver training and needs the data room first; the parts store takes 1.5% off part prices (on top of a Technical Director); the solar array takes 8% off the electricity bill and 15% off the crew cover a power cut costs; water tanks take 8% off the water bill; and the transporter fleet takes 6% off the logistics bill and makes late transport 20% less likely (none at level 5). The hospitality suite, medical room and fuel store wait for the systems they act on (relationships, injuries and fuel licences) and are not built yet. Computer garages hold no facilities for now.

**Utilities, fuel and logistics.** A garage buys the things it uses from suppliers, and each is a category with its own companies, prices and contracts. The post-petrol setting matters here: petrol is the rarest thing in the world, and the series runs on an allocation.

| Category | What it is | Used for |
| --- | --- | --- |
| Electricity | Grid and green tariffs | The workshop, charging, the dyno and the simulator |
| Water | Mains and bulk | Washing, cooling, the workshop |
| Race fuel | Rationed competition petrol | Practice, prelims and finals, by the kilometre each entry runs |
| Travel fuel | Diesel, petrol or biofuel for the road | Transporters and support vehicles on the way to a round |
| Logistics | Freight, hauliers and shipping | Moving cars, parts and crew to a venue, by distance and entry |
| Tyres | Racing and practice tyre supply | The tyre bill each round |
| Insurance | Crash and liability cover | Lowers the bill for crash repairs, for a premium |
| Hospitality | Catering and event hire | Sponsor days and the paddock |
| Telecoms and data | Connectivity and cloud | The data room and the live feed |
| Waste and recycling | Collection and treatment | Workshop waste, old tyres and fluids |

Each supplier is a fictional company with a category, the states it serves (a garage can only buy from suppliers that reach its base and the venues, and, for now, every supplier serves all of Australia, see "Tiers and reach"), a tier that sets the minimum prestige it will deal with, a price index around the market rate (0.8 to 1.3), a reliability and, for energy, a green rating that some sponsors care about.

*The spot market.* Without a contract, a garage pays the market rate for each category. The market rate moves through the year and from year to year, drawn from the career seed (`market:<category>:<year>`), with shocks that make headlines: a heatwave for electricity, a drought for water, a fuel crisis, a haulage strike. Race fuel trends upward over the years, as the world runs down its last petrol.

*Supply contracts.* A garage can sign a supply contract with any supplier it qualifies for, through the negotiation system (`supply_contract`). The terms are the unit price against the market rate (a fixed rate or a discount), the length (one to three years), a volume commitment (the garage pays for at least 80% of its expected use whether it uses it or not), a reliability guarantee (compensation when the supplier fails to deliver), exclusivity (the supplier's name goes on the garage's trucks and doors, as a door supplier) and the payment terms (prepaying earns a discount). The supplier's hidden reservation value comes from the same formula as every other deal (`F × m`), with leverage from the garage's volume, prestige and fame against the supplier's size, and a Contracts Director adds to the garage's side. A contract fixes the price for its length, which protects against a spike and costs money when the market falls.

*Outages.* A supplier with low reliability can fail: an electricity outage idles the crew for a round (crew cover down 20%), a fuel shortage cuts practice laps, a logistics delay brings a car in late and loses a practice day. Outages come from the career seed, are announced as event cards, and are shorter with an Operations Director and softer with the matching facility.

**Outages.** The player's garage can lose three supplies: electricity, race fuel and logistics (water and travel fuel are not played out yet). Each round, each supply fails with chance `(1 − reliability) × 1`, where reliability is the contracted supplier's, or 0.90 when the garage buys on the spot market (so a local firm at 0.88 to 0.90 fails about one round in ten, and a global one at 0.99 about one in a hundred). An outage that starts can run on into the next round with chance 35%, which an Operations Director cuts by up to 30%. The luck comes from the career seed (`outage:<garage>:<category>:<year>:R<round>`) and does not change with the supplier, so a better supplier only lowers the bar. While electricity is down the crew's cover is 20% lower (part wear and the crash repair bill rise as for a smaller crew); while race fuel is short the garage's entries run half their practice laps; while logistics is late the garage's cars miss the first practice day. The Operations panel shows each supply's chance of an outage and warns when one is down in the next round, and the outage is written to the event log when the round is played. Computer garages do not model their supplies. Facilities that soften outages and event cards for them are still to come.

**Computer garages are businesses too.** Schema version 45 adds a `business` table (a sponsor and an electricity supplier for each computer garage). Every open computer garage now has executives for as many roles as its prestige allows (the same rules as the player's: one role from prestige 10 and one more for every 10, hired on one- to three-year contracts and retiring or poached by the same yearly draws, with a vacancy filled by a new hire at the start of the next season), facilities (one level for every 12 points of prestige, built after what each needs), a sponsor (one of the three strongest that will have a garage of that prestige) and an electricity supplier, all drawn from the career's seed (`business:<garage>:<year>`); garages in older saves are given theirs when the save opens, and a garage's Registry page shows its business, with each executive linking to their profile in the Paddock. *Keeping the economy unchanged:* each year the sponsor covers what the executives and facilities cost to run (ledger lines for salaries, facilities and sponsorship that net to nothing), so a garage's cash is the same as before, and the executives' and facilities' effects are not applied to the computer garages yet. *Dividends:* a computer garage with more than $150,000 of cash pays half of its last closed year's operating profit to its holders each year, never taking it below that cash. The owner's share is paid into their own cash, so holding shares in a garage now pays. Not built yet: supply contracts and outages for them, their effects, computer garages raising money or trading shares among themselves, a board for each, and what the board approves. Design direction as before: every computer garage should have what the player's garage has, not only an owner: a crew of mechanics and managers, executives for the roles its prestige allows (hired, retiring and poached by the same rules), a title sponsor, supply contracts or spot-market supply with their outages, and facilities. They are drawn for the starting world from the career's seed, in line with each garage's prestige and profile, kept up through the seasons by the same rules, and paid for out of their own books. Their effects (a better crew saving wear, a Commercial Director raising a sponsor's fee, a facility cutting a bill) apply to them as they do to the player, and the starting prestige, cash and sponsorship income are rebalanced so that the world's economy is no richer or poorer than it is now. Still to come: supply contracts with outages and the effects of all of it (the crews of mechanics are built, one for each car the garage enters).

**Manufacturers, suppliers and sponsors are businesses too (design direction, to come).** The companies the garage deals with should be run like garages: each has a cap table with shareholders (founders, families, investors, banks, and other companies, garages and the player), can be bought into or taken over by the same rules, pays dividends, raises money and can fail. They also start up and wind down: new fictional manufacturers, suppliers and sponsors appear as the years pass (a founder with a name, a base and a first product), and companies that stay unprofitable close, merge or are bought, their contracts ending by the rules for a closed garage. The starting world stays as it is, with 31 manufacturers and 96 models; changes come only as the seasons run. Today the Registry lists every company with a profile (and the shares a sponsor or manufacturer holds in garages), but companies themselves have no owners, accounts, start-ups or closures.

*How it enters the economy.* The cost baseline is re-split rather than raised, so the economy keeps its balance at a market index of 1.0: race fuel and utilities come out of the entry fee and the servicing bill, and travel is split into fuel, logistics and accommodation (see "Cost baseline"). What changes is that each part now has a price the player can influence by shopping around, signing contracts and employing the right executives. Computer garages do not model each bill; their sponsorship income already covers their costs, and their efficiency stands in for the choices a player makes.

*Screens.* The Staff panel has two tabs (mechanics and executives). A new Operations panel lists each category with the garage's spot and contract prices, the expected cost for the next round, the contract and its terms, and a Negotiate button; and the Money panel breaks the bills down by category with a forecast for the next round. Suppliers' and executives' names appear on the garage's trucks and doors.

**Tiers and reach.** Sponsors and suppliers have five tiers, widening in reach and in the prestige they ask: local, regional, national, continental and global. The continental tier (built) sits between national and global: suppliers in it ask for prestige 40 and carry a strength of 72 (national asks 30 and carries 65, global asks 50 and carries 80), and there is one continental supplier in each category (the power, water, race fuel, travel fuel and logistics companies of the wider region) and three continental sponsors (prestige 58 to 62, strength 80 to 85). Careers started before 0.2.0 gain the three continental sponsors when they load (schema version 37). **Suppliers work across Australia.** Utilities (electricity, water, logistics) and fuels (race and travel fuel) are all national in reach: every supplier serves the whole country, and only prestige (its tier) decides which a garage can deal with, wherever the garage is based. The `states` field stays in the data so a later mod or tier can limit a supplier to some regions. **Built:** the `states` of every supplier in `data/suppliers.json` is `null` (everywhere); the tiers differ in prestige and strength, not in the regions served.

**Supply contracts.** The rail's Operations panel lists the five supplied categories (electricity, water, race fuel, travel fuel and logistics, `data/suppliers.json`). Forty fictional suppliers, eight to a category in tiers from local to global, each with a price index (0.85 to 1.15 of the market), a reliability and the home regions it serves (a tier sets the prestige it asks: 0, 10, 30 and 50, so a new garage deals with local firms only; every supplier serves every region, see "Tiers and reach"). The market rate of each category is drawn from the career seed and moves year to year (race fuel drifts up 3% a year, the others 0 to 1.5%, with a swing of 5 to 7% and now and then a shock of 15 to 50%); it is exactly the base price in the first season. Without a contract the player's garage pays the market rate. A contract is negotiated like a part-supplier deal (kind `supply_contract`): the garage asks for a discount (fair value 4% + 0.1% a point of prestige, capped at 15%, against the supplier's tier strength) and a length of one to three years, and the price locks in as the supplier's index times that year's market less the discount for the whole contract, whatever the market does. A garage has one contract a category, and a supplier that walks away will not deal again that year. Each round the settlement charges `electricity`, `water` and `race_fuel` lines (per entry) and the `travel` line is now road fuel by distance plus logistics; the Operations Director takes his or her saving off all five. The Operations panel shows the market, the price paid and the next round's bill for each category. Computer garages pay the base price (their costs are not modelled bill by bill). In the telemetry the three new ledger lines are reported together as `Utilities`. Not yet built: outages and reliability guarantees, volume commitments, exclusivity and door spots, payment terms, green ratings, accommodation, and the other categories in the table (tyres, insurance and so on).

**Build order.** Mechanics are built (M5), and so is the first version of executives and supply contracts. Outages, the first seven facilities and the retirement, poaching and prestige side of executives are built (first version, M6); the other three facilities (the hospitality suite, the medical room and the fuel store) and the rest of the executive design wait for what they need, as the left-overs in [the M6 plan](M6_PLAN.md) say.

## Ownership and the cap table

Every garage is a company, and who owns it matters. The player starts as the sole owner and decides how much of the garage to keep: selling shares raises money, brings in people with their own agendas, and can cost the player control of their own garage. The same cap table sits behind every computer garage, so the world has owners with motives of their own. All numbers are proposed and tunable, and the share rules are data (`data/equity.json`).

**Shares.** A garage's capital is split into shares (1,000,000 at founding). Each share belongs to a class. *Ordinary* shares carry one vote and the right to a dividend. *Preferred* shares carry no vote, are paid before ordinary shares and are what investors usually ask for. Beside them there is an *option pool*: shares set aside (up to 10% of the garage) to promise to staff, executives and drivers, which vest over three years and are forfeited, if unvested, when the holder leaves. The **cap table** is the list of who holds what: holder, class, number of shares, share of the whole once everything is counted (fully diluted), the price paid and the date.

**Who can hold shares.** The founder and owner; family (see "People and relationships"); individual investors (fictional business people with their own goals and personalities); sponsors and manufacturers taking a strategic stake (a sponsor with a stake pays a bigger fee, and a manufacturer with a stake gives deeper discounts and factory support); executives and drivers who take equity as part of their pay; other garages (cross-holdings); the bank, if it converts a bailout into shares; and, after a listing, the public.

**Valuation.** A garage is worth `cash + the value of its cars + 4 × its average yearly profit over three years (never less than zero) + $20 × its fans + $2,000 × prestige² + $50,000 for each title in its trophy cabinet`. A new garage at prestige 1 with a starter car and 5 fans is worth little more than its cash and car; a champion's garage can be worth tens of millions. The valuation is shown on the garage's page and is where every negotiation about shares starts.

**Raising money.** The player can issue new shares to raise cash in funding rounds (seed, A, B and so on, named by order). It is a negotiation like any other (see "Negotiations"): the player names the amount and how much of the garage to offer, and the investor answers on the *pre-money valuation* it will accept, with the other terms: the share class, a board seat, a liquidation preference (the investor gets its money back first if the garage is sold), a dividend, and a veto on a short list of *reserved matters*. New shares dilute everyone; holders have a right of first refusal on their share of a new issue, so a founder who can afford it can keep their percentage.

**Control.** Votes follow ordinary shares. Over 50% of the votes is control; a block of 25% or more is a *blocking minority* that can veto the reserved matters (selling or merging the garage, issuing shares, taking on large debt, changing the owner, moving the base, selling the garage's founding car). The garage has a **board**: the owner, a director for each investor holding 10% or more and an independent chair. The board approves the budget, executive appointments and the sale of the garage, and sets the target for the season (a finish in the garage table, a number of finals). Meet the target and nothing happens; miss it for two seasons in a row, with the owner under 50%, and the board can call a **vote of no confidence**. If it carries, the owner is replaced as head of the garage and the player continues as an employee: an *employed manager* who runs the garage for the new board and can work, buy shares back and earn the garage again (the "road to owner" in reverse). With 50% or more the owner cannot be removed.

**Dividends and buy-backs.** After the season the board proposes a dividend from profit that the player can raise or cut: shareholders like a regular payment (relationships improve), the owner is also paid, and a cash-strapped garage that pays out anyway risks bankruptcy. The garage can buy back its own shares at the current valuation, and the owner can buy them with personal cash (from their dividends, salary and sale of other holdings), which is how control is won back.

**Employee and driver equity.** Contracts can include options from the pool in place of salary. A star driver or executive asks for equity more insistently as their fame and ambition rise; the cash-equivalent value of the options goes into the negotiation like any other term.

**Holding other companies.** The player's own wealth (personal cash and holdings) is tracked beside the garage's. The player can buy stakes in other garages, in manufacturers and in suppliers when their holders will sell, hold them for dividends and influence, and build up to a **takeover**: a bid for a controlling stake that the target's board must support or fight. A successful takeover merges the target into the player's garage (its cars, staff and drivers move across, its entries count towards the eight-entry limit, its name and fans pass to the new owner and its record stays in the almanac under its old name). Manufacturers and suppliers owned by the player give the owner's garage the strategic benefits above.

**Holdings and takeovers.** Schema version 44 adds `garage.acquired_by`, marks the owner's own shares (holder id 1 in `shareholding`) and widens the share history to stakes and takeovers. *Wealth.* The owner's wealth is their personal cash (from dividends and selling shares) and the worth of the shares they hold in other garages; the Ownership panel's **Investments** tab shows both, and the Registry's shareholder profile lists the holdings. *Buying a stake.* Any computer garage that is still open can be looked at: each holding shows what its holder asks, which is its share of the garage's worth plus a premium drawn once for that holding from the career's seed (`reserve:<holding id>`): founders ask 20% to 80% over, family and investors 0% to 40%, sponsors and manufacturers 10% to 60%. The owner buys a whole holding with their personal cash at that price and the shares become theirs. The owner can sell all their shares in a garage back to it at their worth, if the garage has the cash. *Takeovers.* A bid offers every holder a premium over the garage's worth (up to 100%). Every holder whose asking premium is at or below the bid accepts. The bid carries when the acceptors and the owner's own shares hold over half the votes (only ordinary shares vote); then the holders who did not accept are bought out at the same price per share, and everyone else's shares cost the owner's garage `valuation × (1 + premium) ÷ issued shares` each, paid from the garage's cash (the owner's own shares cost nothing). The quote also says whether the board (the founder and any holder of a tenth of the issued shares) supports the bid or would fight it; for a garage the player does not know well this is an estimate (see "The cap table behind the fog"). When it carries, the target's cars, its driver contracts that run on, its fans and its cash pass to the owner's garage (the cash, even if it is negative, as an `acquisitions` line in the ledger), the target closes, its holdings are cleared and its record stays in the Registry under its old name. A takeover can only be launched **between seasons**, after the season has ended and before the next begins, so no entry is left half-way; the new cars and drivers are entered next season like any other (the limit of eight entries still holds). Drake Motorsports is not for sale. Not built yet: stakes in manufacturers and suppliers and the benefits they give, a target's staff, executives, facilities and contracts moving across (computer garages now have executives and facilities, but a takeover does not move them), the bid being a negotiation, and the name and brand being used by the new owner.

**The cap table behind the fog (built in M7).** The cap table of a garage the player does not own is not read off the database: it opens in four tiers as the player's knowledge of that garage grows (the score of "Scouting and fog of war", read by `readCapTable` in `src/db/captable.ts`, with the pure rules in `src/sim/capfog.ts` and the numbers in `capTable` in `data/scouting.json`). The tiers open evenly, at knowledge 0, 25, 50 and 75. (1) *Majors.* From the start the player knows who holds the majority of the votes and who the major owners are. A major owner holds at least 10% of the votes or of the issued shares (`majorFrom`; the shares count too, so an investor on non-voting preferred shares with a tenth of the garage is major). When nobody holds more than half the votes the screen names the largest holder and says there is no majority. Minor holders are not listed at all. (2) *Owners.* From 25 every owner is listed by name and type (family, investor, bank, driver, company, and so on), with no figures; the option pool is not an owner and is left out. (3) *Bands.* From 50 each owner's stake, share of the votes and asking premium is a band of plus or minus 10 points, narrowing to 5 points from 57, 1 point from 64 and 0.1 of a point from 71. The price a holder asks and the garage's valuation follow the same bands, as a share of the amount (so plus or minus 10% of it at first). A band always holds the truth, a higher knowledge always reads inside the band before it (where the truth sits in the band is drawn once for each figure of each garage and year, from the career's seed, `cap:<holding id>:<figure>`), the share class shows with the figures, and the list is sorted by the midpoint of the band, never by the true figure. (4) *Exact.* From 75 the share counts, the issued shares and every figure are exact. Everything the player owns stays exact at every tier: their own stake in any garage (shares and share of the garage) is always listed, first, and in full; only what it is worth follows the valuation band, because an exact worth beside an exact stake would give the valuation away. The same readings reach every list of who holds what: a shareholder or a company in the Registry lists only the holdings the player can see yet, and reads them through the garage's tier. *Bids and purchases.* What a bid would do is worked out in the data layer and the screen only receives an estimate (`readTakeover`): the cost of the rest of the garage as a band, the share of the votes that would accept as a band, and whether the bid would carry and the board would back it, each *sure* only when the whole band is on one side (a holder surely accepts when the top of their premium band is under the bid, and surely refuses when the bottom is over it, so changing the premium never shows a holder's true premium), otherwise *might*, and *not known* below tier 3. When a bid or a stake purchase is launched the true numbers decide: `buyStake` charges the true asking price, and `launchTakeover` re-checks the real votes and cost, and refuses a bid that would not carry or that the garage cannot afford. The owner decided this in M7, overruling the earlier decision to leave the cap table exact. A listed garage that publishes its accounts (M9) shows those exactly, as before.

**Listing (M9, part of the feature set 1.0.0 needs).** A garage can become an *open* (publicly traded) company: it lists on the Last Combustion Exchange (a fictional market), selling a block of shares to the public. A garage needs enough value and prestige to list. From then on its share price moves with results, news and its quarterly reports (one per round), analysts comment, a public company has stricter disclosure and a harder time ignoring its shareholders, and anyone, the player included, can buy and sell its shares on the exchange without the board's say, up to a takeover. A listing can be reversed by a buy-out and delisting. Computer garages list, trade and delist under the same rules, so the exchange has listed garages from the start of a long game. Listing is a late-game feature that ships in 1.0.0 (M9).

**Succession and failure.** When an owner dies or retires (see "Careers over time"), their shares pass by will to the surviving family, split as the owner arranged, and the successor the player takes over as may hold a minority. Each heir who inherits becomes a shareholder with their own personality and wishes, so a dynasty's garage can end up with a family dispute (relatives who want a dividend or a sale), which is a storyline. In a bankruptcy the shareholders lose their holdings, a bailout that the player accepts is paid for in shares for the bank (about 30%), and the bank's holding is sold on as the garage recovers.

**Computer garages.** Every garage in the world has a full cap table, modelled by the same rules as the player's: the same classes, option pool, valuation, board, dividends and votes. The starting world draws them from the seed: most (about 70%) belong to their founder and family, a fifth have an outside investor with a board seat, and a few are held by a sponsor or a manufacturer. Computer garages raise money, pay dividends, buy and sell shares, are taken over, list and are delisted by the same rules, so ownership changes in the world while the player plays, and a headline marks the big moves. A garage's cap table shapes its AI profile and behaviour (a family garage is loyal and cautious, an investor-backed one chases growth, a manufacturer-backed one runs that manufacturer's cars, and a garage near a no-confidence vote may sack its driver), and the player can read any garage's cap table in the almanac, through the fog (see "The cap table behind the fog"), because ownership is part of the story.

**Ownership.** Schema version 41 adds `shareholding` (garage, holder type, holder, class, shares, what was paid and since when) and a `valuation` history; the share classes and the valuation numbers are data (`data/equity.json`), so there is no `share_class` table, and `share_event` and `board_member` arrive with the pieces that need them. Every racing garage has a cap table. The player's garage belongs to its owner, who holds all 1,000,000 ordinary shares from the day it is founded. A computer garage's owners are drawn from the career's seed (`cap:<garage id>`) when a save loads or a new garage opens: seven in ten belong to a founder (with a 55% to 100% stake) and one or two relatives who share the surname, a fifth have an outside investor with 20% to 40% on preferred shares, and the rest have a sponsor or a manufacturer holding 15% to 35% of the ordinary shares; the founder holds the rest, so the shares always add up to the founding capital. Saves from before 0.2.0 are given their owners when they load. A garage's worth is the formula above, read from the cash, the cars' values, the closed years' operating results in the ledger, and the fans, prestige and titles; it is written for every garage when a season ends (`valuation`). The Ownership panel (rail: Ownership) shows the player's valuation and the price of a share (the valuation over the issued shares), the holders with their stake in the issued shares, the fully diluted stake and their share of the votes, what they paid and since when, how the valuation is made up, and its history. The board, control, holdings and takeovers are the next pieces; the option pool is in the schema but unused.

**Rounds, dividends and buy-backs.** Schema version 42 adds `share_event` (a history of rounds, dividends and buy-backs) and personal cash for the owner (`owner.personal_cash`). *Funding rounds.* The Ownership panel offers the next round (Seed, then Series A to D), with three investors drawn from the career's seed (`investors:<garage>:<round>`; they stay the same until a round is done), each valuing the garage at 80% to 115% of its valuation. The player names an amount (at least $50,000); the investor gets newly issued **preferred** shares worth the share of the garage that the money is of its value to them, `amount ÷ (valuation × their appetite + amount)`, which dilutes every holder; a round may not give away more than 30% of the garage, and there is one round a financial year. The first version is a quote that the player accepts or leaves: haggling over the terms, a board seat, a liquidation preference and reserved-matter vetoes (the `equity_round` negotiation) come later. The money goes into the garage's cash (ledger category `share_issue`). *Dividends.* The player's garage pays a dividend by itself when the season closes, once a financial year and not optional: half of the year's operating profit, within the cash it holds, and nothing after a loss (the ledger is struck again so the year's summary has it in). It is split between the holders of ordinary and preferred shares in proportion to their shares (the option pool gets nothing; the parts add up to the dollar), the garage pays all of it (`dividends` in the ledger), and the owner's part goes to their personal cash. *Buy-backs.* The garage can buy an outside holder's shares at the garage's valuation (`valuation × shares ÷ issued shares`) and cancel them, so every other holder owns a bigger share (`buyback` in the ledger), or the owner can buy them with their personal cash and hold them, which is how control is won back; either way the holding can be bought in part or whole, and the owner's own shares cannot be bought. These three ledger categories are the Ledger's Finance group, outside the operating result. Not built yet: relationships improving with a regular dividend, the right of first refusal on a new issue, and the option pool.

**Control and the board.** Schema version 43 adds the board's season target (`board_target`: garage, year, target, finish, whether it was met, and whether a vote was called). *Control.* Only ordinary shares vote (`data/equity.json`, `control`). The owner controls the garage with over half the votes; a holder with a quarter or more can block the reserved matters, and the Ownership panel says which, and who (the holders' votes are added up by name, so someone with two holdings counts once). Investors now differ in what they take: about four in ten insist on **ordinary shares**, with votes, and value the garage 10% higher for them; the rest take non-voting preferred shares. A voting investor therefore costs the owner votes, and a holder with a blocking minority **vetoes the issue of new shares** (a funding round is refused, the first reserved matter built); selling the garage, large debt, changing the owner, moving the base and selling the founding car are the others, to be enforced as those matters arrive. *The board* is the owner, a director for each outside holder of a tenth of the issued shares or more, and an independent chair (a fictional business person, drawn from the seed, the same all game). *The season target.* The first time the board looks at a season it sets the finish in the Garage table it expects: no worse than last season's (from the board's own record, or the saved standings for a save from before), or, for a garage that has not raced, its place among the garages by prestige. When the season ends the finish is written beside it and the target is met or missed. If it is missed twice running while the owner holds no more than half the votes, the board calls a **vote of no confidence**, and the panel says so. Losing the garage to the board (the player continuing as an employed manager) is not played yet, so the vote is recorded and shown but has no effect for now. Not built yet: the board approving budgets and executive appointments, and the board for computer garages.

**Screens.** A Cap table panel (rail: Ownership) shows the holders, their percentages (current and fully diluted), the valuation and its history, the board and the pending matters. A funding-round screen sets the terms. A portfolio view shows the owner's other holdings and net worth.

**Data.** Tables: `share_class`, `shareholding` (garage, holder type and id, class, shares, price per share, date and vesting), `share_event` (issues, transfers, buy-backs, dividends and listings), `valuation` (garage, date, value) and `board_member`. Negotiation kinds `equity_round`, `share_purchase` and `takeover` join the existing list. All telemetry about this stays categories and amounts (see "Telemetry").

**Build order.** Ownership was built in M6 (depth) after executives and supply contracts: first the cap table and valuation (for the player and every computer garage), then rounds and dividends, then control and the board, then holdings and takeovers. Listing on the exchange is M9, part of the feature set that must be complete before 1.0.0.

## The financial ledger

Every garage keeps books. The **Ledger** is the garage's financial record: every dollar that comes in or goes out, summed up for each year by category, with a list of what the garage owns and owes. It is separate from the **Registry** (the profiles of drivers, cars, garages and races, see "Records and history"). The Ledger answers "where did the money go, and what is the garage worth?", and it is what the ownership and listing systems stand on: the valuation, dividends, funding rounds, takeovers and, in M9, the listed garages' published accounts all read from it.

**What exists today (built).** Every movement of cash is one line in the database's `ledger` table (garage, round, date, category, amount, note), written by the same code that moves the cash, so the lines always add up to the change in cash. The categories are the prize money lines (race prize, championship prize, pole and overtake bonuses), sponsors, merchandise and delivery driving as income, and entry fees, tyres, servicing, travel, electricity, water, race fuel, crash repairs, restorations, driver release fees, gear, training, mechanics' wages, executives' salaries, driver moves, parts and the buying and selling of cars as spending. The Money panel shows the garage's cash, its income and spending so far and the totals by category. It has no years, no assets and no history, which is what this section adds.

**Yearly summary.** Schema version 40 adds `ledger_year` (garage, year, category, income, spending) and `data/ledger.json`, which says which group each category belongs to and that a financial year closes on 11 November. When a season ends, every garage's year is summed from its ledger lines and kept for good; a year that closed before 0.2.0 is summed from the lines when the save loads, and the year still running is summed from the lines as they stand. Lines dated after 11 November (for example the off-season training bill) belong to the next year. `ledgerSummary` gives a garage's categories, the groups, the operating result, the asset result, the net cash movement and the same figures for the year before. **The Ledger panel (built, Summary tab).** The Money panel is now the Ledger panel (rail: Ledger). It opens with the garage's cash, and its all-time income and expenses, then a year picker (every year with books, newest first) and the chosen year's summary: the operating result, the asset spending and the net cash movement, and a table with each group (income, spending and net) and its categories, each with the change in its net on the year before and its share of the group. A running year says so; a closed year says it has closed. **Transactions (built).** The Ledger panel's second tab lists every ledger line, newest first, with the date, round, category, amount, the garage's cash after the line and the note. It can be filtered by financial year, category, round, a date range and text in the note. The running balance is worked back from the cash the garage holds now (every movement of cash is a ledger line, so it ends on the cash and begins at the garage's founding cash), and each line keeps its balance when the list is filtered. The newest 200 matching lines are shown, and "Export as CSV" saves every matching line (date, round, category, amount, balance and note, oldest first) as `ledger.csv`; a note that starts like a formula is quoted so a spreadsheet does not run it. The Balance sheet tab and the chart over the seasons are not built yet.

**Yearly summary per category.** Each financial year runs with the season and closes on the day the season ends (the closing ceremony, 11 November). The Ledger keeps one summary for each garage and year (`ledger_year`: garage, year, category, income, spending), written when the season ends from the lines of that year, and keeps it for ever, so old years never change when prices or rules do. The summary groups the categories so the year reads at a glance:

| Group | What is in it |
| --- | --- |
| Racing income | Race prize money, championship prize, pole and overtake bonuses |
| Commercial income | Sponsors, merchandise, delivery driving, and later facility hire and licensing |
| Race running costs | Entry fees, tyres, servicing, travel, race fuel, crash repairs |
| Premises and utilities | Electricity, water, logistics and, later, facilities and insurance |
| People | Mechanics' wages, executives' salaries, training, release fees, driver moves |
| Assets | Cars bought and sold, parts, gear, restorations (money turned into things the garage keeps) |
| Finance | Share issues, dividends and buy-backs (built); later interest and loan repayments |

Each line shows the year's income, spending and net, the change from the year before, and its share of the group. The summary ends in the year's **operating result** (racing and commercial income less running costs, premises and people), the **asset spending** (cars, parts, gear and restorations, kept apart because they are investments and not running costs), and the **net cash movement**. The Ledger can show any year, or compare two.

**Assets held.** At the close of each year the Ledger also records what the garage owns and owes, as a **balance sheet** (`ledger_asset`: garage, year, kind, reference, book value, and `ledger_liability` for debts). It is computed with the same formulas as the valuation (see "Ownership and the cap table"), so the two never disagree, and saved so history survives later repricing:

- **Cash**, at its face value (negative cash is a liability, an overdraft).
- **Cars**, each at its value (new price, age, wear and provenance, see "Auction house and car trading"), so a champion chassis shows as a real asset. A restored car is carried at its value after restoration.
- **Fitted parts and gear**, at their price less wear (book value, not resale value, since removed parts cannot be sold).
- **Facilities and vehicles**, at cost less depreciation (the facilities are built; the balance sheet itself is left for later, see the M6 plan).
- **Stakes in other companies** (garages are built; manufacturers and suppliers come later), at the holder's share of their valuation.
- **Money owed to the garage**: the unpaid part of a sponsor's season fee and prizes still to come.
- **Liabilities**: loans and their interest, the bank's emergency bailout, unpaid wages and bills, and dividends declared but not yet paid. Signed contracts are commitments, shown in a note, not debts.

**Net worth** is assets less liabilities. The Ledger keeps it year by year, which is the series the valuation, the board and the bankruptcy test read: a garage that is out of cash can still be solvent on its balance sheet, and one with cash can be insolvent under its debts. (From M6 the closing-year bankruptcy rule uses net worth and the bailout, not only cash.)

**Screens.** The Money panel becomes the **Ledger** panel (rail: Ledger), opening with a one-line cash summary and four tabs:

- **Summary**: the yearly summary above, with a year picker and a compare-with-last-year column, and a small chart of income, spending and net worth over the seasons.
- **Balance sheet**: assets and liabilities for the chosen year, each with its book value, and the change in net worth.
- **Transactions**: every ledger line, filterable by category, round, date and note, with the running cash balance, and an export of the lines to a CSV file (the data is the player's own).
- **Forecast**: the next round's bills by category (from the Operations panel's suppliers and the Staff panel) and the cash left after them.

Garage owners also keep a **personal ledger** for their own wealth (their share of dividends, salary if any, and the value of their holdings), shown beside the garage's. The Registry's garage profile shows a garage's headline figures (income, spending, net result and net worth) for any year it has closed, as estimates rounded to the nearest $10,000 for private garages, and exactly for the player's own garage and for listed ones.

**Computer garages.** They have ledger lines too (prizes, sponsorship, entry fees and the running costs the model covers), so their year-end summaries and balance sheets are built the same way. The model for a computer garage is simpler than the player's (its bills are not shopped around), but its figures come from the same rules, which makes valuations, takeovers and listings compare like with like.

**Financialisation (M9).** The Last Combustion Exchange (see "Ownership and the cap table", "Listing") runs on the Ledger. A listed garage **publishes its accounts** after each season: the yearly summary and the balance sheet, which the whole world can read. Its share price follows its valuation: the earnings multiple on its average yearly profit, its net asset value from the balance sheet, and a sentiment term from results, headlines and the accounts' direction (record profit, a loss, rising debt). Investors, analysts and rival garages read the same numbers: a **credit rating** from profit cover and the debt-to-assets ratio sets what loans and bonds cost (interest becomes a ledger category), covenants in a loan can force a dividend to be cut or a sale of assets, takeover bids are priced from net asset value and earnings, and the dividend per share comes from distributable profit in the year's summary. An insolvency test on the balance sheet, not only on cash, decides when a listed garage is put into administration, with a headline. Later: bonds, short-term credit lines, and the exchange's index of listed garages.

**Data.** The existing `ledger` table is the source and does not change. New tables, written when a season ends: `ledger_year` (garage_id, year, category, income, spending), `ledger_asset` (garage_id, year, kind, reference, book_value, note) and `ledger_liability` (garage_id, year, kind, principal, interest_rate, due_year, note), plus `loan` and `dividend` when they are built. The category groups and the asset valuation rules are data (`data/ledger.json`), so mods can add categories.

**Build order.** The yearly summary per category, the year picker and the transaction list with CSV export come first, with the ownership work in M6 (the valuation already needs three years of profit). The balance sheet, assets held and net worth follow in M6 once cars, facilities and holdings can be valued together. Published accounts, credit ratings, loans, bonds and the exchange are M9.

## People and relationships

A garage is run by people, and the player's dealings with them are a game of their own, in the spirit of the staff and social systems of management games such as Horse Racing Manager: a career that begins as an employee and ends as an owner, staff whose quality shows in the results, and a social life of contacts, friendships, rivalries and family that shapes contracts, reputation and the long run. In Last Combustion this runs through the existing relationship scores (see "Negotiations"), the personality axes and traits (see "Personalities and traits") and succession (see "Careers over time"). Everything here is data and proposed.

**Everyone is a person.** Drivers, mechanics, executives, investors, sponsors' representatives, rivals, officials and journalists are all characters with a name, age, hometown, personality, traits and relationships, not rows in a table. They age, change jobs, retire and die by the same rules, so the paddock has a past.

**Morale.** Staff, executives and drivers each have a morale from 0 to 100, moved by pay against the market, results against their hopes, workload (a mechanic covering three entries is stretched), the facilities, how the player treats them and who they work beside. High morale lifts performance by a few points, low morale makes people ask for more, work worse, talk to rivals and leave. Morale is read from the person's page, not hidden.

**Morale.** Schema version 46 gives every mechanic and executive a morale, starting at 50 (no effect). At the end of each season it moves 40% of the way to a target of 50 plus: pay against the market (up to 20 points either way; a mechanic hired at the going wage and an executive paid the market rate for their skill sit at 0), the garage's results (up to 10 points either way, from last place to champion), its facilities (1.5 a level, up to 10) and, for a mechanic, the workload (up to 20 off when the garage has fewer mechanics than entries). Morale changes a person's work by up to 5% either way (a mechanic's skill in the crew, an executive's skill in their bonuses), and a mechanic below 25 may leave at the start of a year, with a chance of 1.2% for every point below (30% at zero). It shows in the Staff and Executives panels and on the person's page in the Paddock, as a number and a word (low, poor, fair, good, high). Numbers are in `data/balance.json`. Not built yet: morale from how the player treats people, who they work beside, and workload for executives; low morale making people ask for more or talk to rivals; drivers' morale; and the hospitality suite.

**Relationships.** The score between two people (−100 to +100, kept now per pair) gains a *kind*: acquaintance, friend, mentor, partner, family, rival or enemy. A kind brings its own effects: friends give honest tips and cheaper deals, a mentor passes traits to a protégé, a rival works against the player in a negotiation, and a feud between two staff lowers both. Kinds form from shared moments (a win together, a crash, a dismissal, a favour) and the personality axes: a loyal person is slow to make an enemy and slow to forgive.

**Relationship kinds and the contacts book.** The Staff panel has a Contacts tab, the start of the contacts book: every sponsor, utility supplier, parts supplier, manufacturer and executive the garage has dealt with, the best relationship first, with the score (−100 to +100) and the kind it earns: a *friend* from 50 up, an *acquaintance* in between, a *rival* at −20 or below and an *enemy* at −60 or below (`relationshipKinds` in `data/balance.json`). The effects are the ones scores already have in negotiation (patience, and the walk-away value moving by up to 10%). Executives link to their pages in the Paddock. Not built yet: the other kinds (mentor, partner, family), kinds formed from shared moments and personality, a feud between two staff, introductions and tips from friends, the contacts of drivers and journalists, and a contact's page.

**Contacts and social events.** Every person the player has worked with or met goes in a **contacts book**, with what they do and what they could do for the garage (an introduction to a driver, a tip about a free agent, a candidate executive, a possible investor). The calendar has social occasions: the season opening on 31 March, sponsor dinners, paddock parties, press days, the closing ceremony and the festival in Healesville from 11 November. At each, the player has a few *conversations* to spend (time is limited), choosing who to talk to and how (warm, direct, bold, discreet). Conversations move relationships, create introductions and sometimes cause trouble.

**Social occasions.** Schema version 47 adds `conversation`, and `data/social.json` holds the calendar. The Staff panel's Social tab shows the occasion that is open and the conversations left at it (three). Occasions are on dates, and are open for a few days: the *season opening* on 31 March (three days), the *sponsor dinner*, *press day* and *paddock party* ten days after the finals of rounds 2, 3 and 4 (three days each, in the gap before the next round) and the *closing ceremony* from 11 November (seven days, the opening of the festival). They are on the calendar, and Continue stops at each, but time is not held up by them: the player can let one pass. A conversation left unspent when an occasion ends is held by itself: schema version 49 marks it `auto`, and it is a random manner with a random contact (one time in three, someone new), dated the occasion's last day, and the Social tab says the player missed it. A conversation is with someone in the contacts book, or with someone new (a sponsor that would have the garage, or a manufacturer), in a manner. *Warm* moves the relationship by 3 to 6 points; *direct* by −2 to 9; *bold* by 10 to 14, but goes wrong half the time (−6 to −10); *discreet* by 1 to 3, and one time in five the person introduces someone else, who joins the book at 5 points. Meeting someone new starts the relationship at the points earned plus 5. How a conversation goes comes from the career's seed, the occasion and the conversations before it, so it is the same for the same seed. Not built yet: the Healesville festival from 11 November, conversations changing with the person's personality, tips and introductions to drivers and candidates, troubles that spill into the story (needs the storyline engine, slice 7) and the garage's own parties.

**Journalists and the press.** A few fictional journalists, each with an outlet, a taste (technical, gossip, results, human interest) and a view of the garage, write the headlines. Their view comes from the player's relationship with them: a warm one leans stories the garage's way and helps fan growth, a cold one finds the scandal. In an interview the player can be bold, humble or silent, with a risk and a reward in each, and a controversy (a rumoured sale, a driver spat) is a storyline for the press to run with.

**Owners, boards and sponsors as people.** The investors on the cap table, a sponsor's marketing head, a manufacturer's racing director: each is a person with a personality and a stake, so a negotiation is also a conversation with someone with moods and a history with the player. Their patience, their pride and what they want from the garage (profit, glory, a legacy, a return of favours) decide what they ask for.

**The press.** Schema version 48 adds `headline`, and `data/press.json` holds six fictional journalists, each with an outlet and a taste (results, technical, gossip or human interest), and the four commentators write for the press as well (their role stands for their outlet and their first focus decides their taste: the driving analyst is technical, the lead commentator results, the road specialist human interest and the business analyst gossip). After every final one journalist writes a headline about the player's garage, from its best finish: a win, a podium, points or none. A taste for the result makes a journalist likelier to write it (results for wins and podiums, technical for points, gossip for a bad day), and the choice comes from the career's seed and the round. The journalist's *view* of the garage comes from the relationship score (warm at 30 or more, cold at −30 or less, fair between) and sets the tone of the headline; a warm headline wins the garage 120 fans and a cold one loses 80, and a fair one reports the result as it is (a win wins 60, a podium 30, points 10 and a day with none loses 20), so the press moves the fans whatever the relationship (fans are worth $20 each in the valuation). Being written about makes the journalist an acquaintance, and the journalists are among the people the garage can meet at the paddock occasions, so a warm view is won there. The Staff panel's Press tab lists the headlines (with byline and fans) and how each journalist sees the garage. Not built yet: interviews (bold, humble or silent), journalists' own tastes shaping the wording, controversies as storylines (M7), headlines about other garages and drivers, and the press feeding the news strip.

**Around the series.** The press writes about the whole world, not only the player's garage (schema version 57 adds `news`; numbers in the `news` block of `data/press.json`). After each final it writes up to one item about the winner, two about the crash highlights, two about rivalry meetings (the hottest live rivalries first) and two about storyline beats, each by a journalist whose taste makes the kind likelier (gossip for crashes and rivalries, results for winners, human interest for stories), drawn from the stream `news:<round>`. An item has no tone and moves no fans: it is the paddock talking, and the garage's own result headline stays as it is. The Press tab lists the latest items under Around the series. Still to come: items about transfers, titles, retirements and the festival, and press jabs that heat a rivalry.

**More sponsors and suppliers, three on offer, and companies that come and go.** The data has 36 sponsors and 40 utility suppliers (eight in each category). Each season a garage is offered three sponsors (of those its prestige reaches) and three suppliers in each category (of those it can deal with and that are in the series), drawn without repeats from a stream named for the career, the garage and the year, so the same three wait all season. A company's weight is its tier (`companies.tierWeight`, from 1 for local and regional down to 0.7 for global), times 1 over 1 plus the gap between its minimum prestige and the garage's prestige over 20, times 1 plus the relationship above zero over 50 (a dislike does not lower it). They are listed by tier, local first, and by name within a tier; a supplier the garage has a contract with is always listed. Schema version 53 adds `company_break`: when a season starts, each sponsor and utility supplier that is in the series and holds no deal with the player withdraws with chance 8% for one to three years, then returns, so none leaves for good. A save from before gets the new sponsors written in when it opens.

**Three part makers on offer (built).** Each year a garage is offered three makers in each part category, drawn like sponsors from a stream named for the career, the garage, the category and the year, from those its prestige reaches and that are in the series. A maker it has a deal with, or has a part of that category fitted from, is always listed too. The draw is kept, so the same three stay all year even if its prestige changes. The Upgrades panel lists them by tier, local first. Schema version 68 lets part makers take breaks like the other companies, except while the player has a deal with one, or when fewer than three makers open to any garage would be left in one of its categories. A maker on a break takes no new business, but a car that already runs its part keeps it and can change grade. A save from before gets the new makers and parts when it needs them.

**Car names and car makers' breaks (built).** A new career names its car makers and models from the seed, in the sound of each maker's home country (streams `names:manufacturer:<id>` and `names:model:<id>`; word lists under `countries` in `data/names/cars.json`). A model's name is its maker's, then its own. The words are invented and checked against the deny list, and no two makers or models share a name. The unique tier's model and its maker keep the names in the data, and saves from before keep theirs. Car makers take breaks like the other companies, except while the player has a deal with one, or when no other maker would have a starter car on sale. A maker on a break sells no new cars and makes no new deals, in old talks or new; its cars stay on the road, in entries and on the used market.

**Origins, the job market and drivers who invest.** Schema version 51 gives executives, mechanics and shareholders a nationality (their flag), a hometown and a residence, and manufacturers, sponsors and parts suppliers a headquarters. They are filled in from the seed the first time they are read (`ensureOrigins`, so a save from before has them): a name that one nation's lists have gives that nation, otherwise one is drawn; executives and mechanics live in their garage's state, an owner or a family member at the garage's headquarters, an investor in their own nation, and a company's headquarters is in the country it is from. The data has 82 more places, two for each of 41 more nations, so every nation with names has somewhere to be from. *The job market* (schema 52 gives a mechanic an age and a reason for leaving). Someone who leaves a garage without retiring (let go, quit, a contract that ran out) is on the market: still in the Paddock, listed as looking for work, offered to the player (up to three ex-mechanics beside the new faces, best first) and to computer garages (half of a garage's vacancies, best first), and hired again as the same person. They retire after two full seasons out of work (someone who left in 2031 is retired when 2034 begins), at a retirement age (65 for a mechanic, 70 for an executive) or by dying; someone poached has a job with a rival, so they are not on the market (`data/balance.json`, `jobs`; `src/sim/jobs.ts`). Executives on the market are offered to computer garages and to the player (see "Executives (built)"), and keep their morale when they are taken on again. *Computer garages* keep a crew of mechanics, one for each car they enter, as good as the garage's prestige, paid by the sponsor with the executives and facilities. *Drivers who are racing* put half of their winnings, once they have $150,000 or more (`season.driverInvesting`), into ordinary shares of one computer garage, bought from its biggest family or investor holder at the garage's valuation. A driver joins the Paddock as a shareholder when they retire, and their profile shows their holdings, with a link from the shareholder page back to their racing career (one person, two linked profiles).

**Family and dynasty.** The owner and the people around them can have families. A character can form a *partnership* (and marry, if both wish) with another character, and have children, who appear in the game as characters from the age of 18 and are not shown before that. Children inherit a mix of their parents' traits and aptitudes, plus a share of upbringing (a mechanic's child grows up good with engines) and some chance, and can become drivers (their pace and potential follow the parents and the training they get), mechanics, executives, journalists or garage owners in their own right. The family name stays on the livery across generations; the almanac keeps a family tree and records dynasties ("third-generation champion"). When the owner dies or retires, an heir is the natural successor (see "Careers over time"), takes their shares (see "Ownership and the cap table") and inherits their relationships at a discount, and a family with several heirs may fight over the garage. Relationships can also end, and where they do, shares each partner holds stay with them.

**Career paths.** The three modes (Garage owner, Owner-driver, Driver manager) are joined by a fourth, planned mode, the **Employed manager**: the character starts as a manager or executive on a computer garage's payroll, earns reputation and contacts on a salary, takes options and buys shares, and in time takes the garage over (a management buy-out), buys into another or leaves to found their own. It uses the executive roles, the cap table and the board, and the way back from a lost vote of confidence runs the same road in reverse (an owner who loses control becomes an employed manager of their own old garage). The mode is planned for M9 with the other modes and is not part of the first playable season.

**Screens.** A People panel lists the garage's staff and executives with morale, a Contacts panel holds the book and what each person can do, a Social screen runs the events and conversations, a Press screen shows the journalists and how they see the garage, and a Family page holds the tree. Each person's page shows their personality words, traits, morale, relationships and history.

**Data and build order.** Tables `person` (a unified record linking to the character, driver, staff or executive rows), `relationship_kind`, `contact`, `social_event`, `conversation`, `journalist` and `family_link`; text and balance in `data/people.json`. The layer is split between milestones. **M6 (depth)** gets the parts that change how the garage plays: morale, relationship kinds, contacts, social events and the press. **M8 (the living world)** adds mortality and heirs, the first piece of family and dynasty. **M9 (modes and release)** gets the parts that depend on all the modes and on the polished succession rules: the rest of family and dynasty (partners, children, the family tree) and the Employed manager mode. Within M6 the order is relationship kinds and morale, then contacts and events, then the press.

## Negotiations

Drivers, garages, sponsors, manufacturers and suppliers all negotiate with each other, and the same system handles every deal. The player negotiates for their garage, or for their driver in Driver manager mode. AI parties negotiate between themselves with the same rules.

**Who negotiates what**

| Between | Terms |
| --- | --- |
| Driver and garage | Salary, length, lead or development role, release fee, bonuses, right to match rival offers |
| Garage and sponsor | Season fee, length, performance targets, bonuses, penalties, exclusivity, title-sponsor status |
| Garage and manufacturer | Car prices, discounts, factory parts and engineer support, loyalty bonus, which models the garage may switch to |
| Garage and supplier | Part discounts, contingency bonuses, door spot, exclusivity per part category, supply priority |
| Driver and sponsor | Personal sponsorship pay and length (important in Driver manager mode) |
| Driver and manufacturer | Factory-driver and brand-ambassador deals: pay and car use |
| Manufacturer and supplier | AI-only partnerships that decide which suppliers a manufacturer's cars use and which door logos suit them |
| Garage and executive | Salary, length, results bonus, equity options, role (see "Garage operations") |
| Garage and operating supplier | Unit price against the market rate, length, volume commitment, reliability guarantee, exclusivity, payment terms (electricity, water, race fuel, travel fuel, logistics and more) |
| Garage and investor | Amount, pre-money valuation, share class, board seat, liquidation preference, dividend, vetoes (see "Ownership and the cap table") |
| Owner and rival board | A takeover bid: price per share, the board's recommendation, what the old owner and staff keep |

**How a negotiation works**

1. **Opening.** One side makes an offer on a set of terms. The player sets terms with sliders and toggles, and a value meter shows how the other side is likely to react.
2. **Response.** The other side accepts, counters, or walks away.
3. **Counters.** Each party has a patience of 3 counters. A lowball offer costs patience, and a party that runs out of patience walks away and will not negotiate again for the rest of the window.
4. **Valuation.** Each party has a hidden reservation value, the least it will accept, worked out from its needs and its leverage. An offer is accepted when its total value is at least that reservation. Every term has a cash-equivalent value, so a party can accept a lower salary for a longer contract or higher bonuses.
5. **Leverage.**
   - Drivers: reputation, fame, gold border, results and flag.
   - Garages: prestige, results, budget and the quality of their cars.
   - Sponsors: the exposure they want, shown by fame and broadcast time.
   - Manufacturers: standing in the Manufacturer Championship and how many of their cars race.
   - Suppliers: how many cars on the grid use their parts.
6. **Relationship.** Each pair has a score from -100 to +100, built up by kept deals, paid bonuses, loyalty and broken contracts. It changes patience and moves reservations by up to ±10%.
7. **Competing offers.** Rival interest, for example after an attention flag, raises a party's reservation by up to 20%. The current partner may have a right to match a rival's offer, which the player can pay for as a term.
8. **Information.** Reservations are hidden. The player sees a range that narrows with relationship, scouting and past deals.
9. **Fixed limits.** Negotiation cannot override the rules: the reserved #313, the Equalizer, door-space limits, the same-manufacturer car-switching rule and legality ratings.

**Negotiation and driver contracts.** The core rules and driver contracts are in the game. Every party has a hidden walk-away value `F × m` (or `F ÷ m` for a payer), with leverage capped at ±0.2, a relationship effect of ±10% and a rival effect of up to +20%. A party accepts at or past that value; otherwise it counters (asking 15%, then 7%, then 2% better) and loses a point of patience, or two or three for a lowball under 80% or 60% of its value, and it walks away when its patience runs out. A driver that has walked away will not negotiate with that garage again that year. A driver's contract is valued at the salary plus 5% for each extra year (they like security), so a longer deal can be cheaper per season, and the garage pays a release fee of half the salary per year left to the driver's old garage. Relationships are stored per pair (+5 for a kept deal, +10 for a renewal). In this part a driver can only be signed when they have no entry this season with another garage (the off-season move). Sponsors, suppliers and manufacturers use the same rules (below); bonuses and rival interest are not built yet.

**Title sponsors.** Title sponsors use the same negotiation rules. Thirty-six fictional sponsors in five tiers (local, regional, national, continental and global, in `data/sponsors.json`) each need a minimum garage prestige and carry their own weight. A garage asks a sponsor for a season fee and a length of 1 to 3 years; the sponsor's hidden walk-away fee is `F ÷ m`, where `F = $25,000 + $700 × prestige + $400 × the best driver's fame`, and a sponsor that is stronger than the garage pays less. It accepts an ask at or under its walk-away fee, counters with a lower fee, or walks away (and will not deal again that year). A garage can have one title sponsor at a time. Each round the sponsor pays a sixth of the season fee when the round is settled. Bonus terms are not built yet.

**Supplier and manufacturer deals.** A garage can negotiate a discount from a part supplier (on its parts) or a manufacturer (on new cars) with the same rules as sponsors. The fair discount is 5% + 0.1% per prestige point for a supplier and 3% + 0.12% per point for a manufacturer, both capped at 15%. The party's hidden walk-away discount is `F ÷ m`, the garage asks for a discount and a length of 1 to 3 years, and the party accepts up to its walk-away discount, counters with a smaller one, or walks away (and will not deal again that year). A garage can have one deal at a time with each party. The discount is applied automatically: fitting a part from a supplier with a deal, and buying a new car from a manufacturer with a deal, cost less, and an explicit price given to the dealer still wins. Contingency bonuses, door spots, exclusivity, factory support and the right to match are not built yet.

**Starting values (v1, tunable)**

- **Fair value.** Each term has a fair value `F` in AUD per season.
  - Driver salary: `F = 40 × (rating − 20)²`, where `rating` is the driver's overall stat (20–85), multiplied by 1.8 for a gold border and a further 1.3 for the reigning champion. This gives an unknown rating-30 driver $4,000, a rating-70 gold-border driver about $180,000 and a rating-85 champion about $395,000.
  - Title sponsor fee: `F = 25,000 + 700 × garage prestige + 400 × best driver's fame` (fame 0–100). A new garage gets about $30,000 and an established one about $55,000 or more.
  - Supplier: door discount `5% + 0.1% × garage prestige` (max 15%), and a contingency of $800 per championship point.
  - Manufacturer: new-car discount `3% + 0.12% × garage prestige` (max 15%), plus factory support at higher prestige.
  - Release fee: `0.5 × salary × years left on the contract`.
- **Walk-away value.** A party that wants more (a driver, supplier, manufacturer) walks away below `F × m`. A party that pays (a sponsor) walks away above `F ÷ m`, where `m = 1 + L − 0.10 × (relationship ÷ 100) + 0.20 × rival interest`, and leverage `L` runs from -0.2 to +0.2 depending on whose results, fame and standing are stronger.
- **Counters.** A party starts at 15% above its walk-away value and concedes to +7%, then +2%, across its three counters. An offer below 80% of walk-away value costs one extra patience, and one below 60% costs two.
- **Patience.** 3 counters. +1 with a relationship of 50 or more, -1 at -50 or less (minimum 1).
- **Relationship changes.** +5 for a kept deal, +3 for a paid bonus, +10 for renewing, -10 for a broken contract, -20 for walking out mid-deal, and decay toward 0 by 1 per season.
- **Rival interest.** 0 to 1: an attention flag raises it by 0.5, a final by 0.3, a win by 0.4, and it decays by 0.25 per round.

**When deals happen**

- **Off-season (Nov 11 to Feb 28).** The main window. Contracts and deals expire at season end and every party negotiates.
- **During the season.** Sponsors, suppliers and manufacturer supply can be negotiated at any time. A driver can be moved only by paying the release fee. Leaving a deal early triggers its penalties.
- **AI deals.** Between AI parties, deals are resolved in batches with the same valuation, in descending order of prestige, and they produce headlines.

**Screen.** The Negotiation screen shows the term list, the value meter, the other side's mood and patience, the history of offers and the relationship score, with one-click acceptance of a counter.

## Scouting and fog of war

**Status: built in M7 (story and fog of war).** The knowledge engine, the scouts and the Head of Scouting are built, and the fog covers drivers the player does not own (the Drivers panel's free agents, the negotiation hint and the Registry driver page), cars for sale (the used market, the auction and the Registry car page), garages (the Registry garage page, the people who work for them and the Game panel's figures) and the hint at what a deal is worth. The Head of Scouting hears first of rising drivers (`risingDrivers`, `tips` in `data/scouting.json`): on the Scouts tab, drivers aged 21 or younger, not the garage's own, whose results are rising (the average of their last two finals is at least three places better than the finals before, which is public and so exact) and whose potential reads 65 or more by the midpoint of the reading the player has, never the truth. Each tip shows the age, the two averages and the potential as a reading. A better Head hears of more: up to three once their lift reaches 25%, one for a small lift, none without a Head. A driver with fewer than four finals is not heard of. A scout can also be assigned from the Registry page of a driver, car or garage. The skill of an executive or mechanic on offer is behind the fog too (see "Candidates on offer" below). A driver's road affinity is behind the fog too (see "Road affinity and ordering" below). The experience a garage earns by dealing with another (cars, drivers, shares) now counts towards how well the player knows it. The cap table of a garage the player does not own opens in four tiers as knowledge grows (see "Ownership and the cap table"). Still to come: a driver's mood has nothing to hide yet, as drivers have no mood number in the game. This section is the design for hiding ratings behind a fog that the player clears by scouting.

**Candidates on offer (built).** The skill of an executive or a mechanic the player could hire is a reading (`readCandidateSkill`, `candidateKnowledge` in `src/db/knowledge.ts`). A stranger has no fame, no finals and no history with the player, so their knowledge is only the scouts that cover people in general (at the kind rate, so a Head of Scouting helps) and the standing of the player's garage: with no scouts that is a word, and each scout narrows it. Someone who worked for the player's garage before (a mechanic let go and on offer again) is known exactly. The asking salary or weekly wage is worked from the skill reading, not from the truth (`askFromSkill`): a range, or a word's band, run through the pay formula, because pay that rises with skill would give the skill away. The roles' effect on the Executives tab reads "Roughly" at the midpoint of the reading until the skill is exact. After hiring, the person is the player's own and exact. The same holds for the pay the Registry shows of another garage's executive, mechanic or scout: it is worked from that person's skill reading, because each is paid by their formula, and it is exact only when the skill is.

**Road affinity and ordering (built).** A driver the player does not own has a reading for each of the four road types (forest, coast, mountain, night), drawn like the six skills (`DriverReading.affinities`, stat key `affinity:<road>`, so it is the same on every refresh and tightens with knowledge); it shows on the free agents list and on the Registry driver page, and it is exact for a driver the player owns. The Drivers panel can order the free agents by the rating, the potential or the affinity for one road (`sortAgents` in `src/db/freeagents.ts`): the order follows the midpoint of the reading (a word counts as the middle of its band), never the true number, and drivers the player has signed stay first. A driver's mood is not a number in the game yet, so there is nothing to hide; when drivers get one it reads the same way.

**The idea.** What the player knows about anything outside their own garage is an estimate. With almost no information it is a plain description in words. As the player learns more it becomes a range of values, and the range gets tighter and tighter until it is exact. Better scouts, more scouts, a bigger name, more fans and more success all clear the fog faster, and so does simply watching someone race season after season. Things the player owns are always exact, and so is everything public: results, points, numbers, plates, titles and records (the Registry's facts). The fog covers the hidden numbers behind them.

**What it covers.**

| Subject | What is hidden behind the fog |
| --- | --- |
| Drivers | Pace, Consistency, Racecraft, Tyre management, Composure, Wet skill, road affinity, and Potential (which stays the foggiest of all), their fair salary and their mood |
| Cars | Power, weight, tyre width, grip, handling, reliability, the wear of the chassis and of each fitted part, how many restorations it has had, and its legality score |
| Garages | Prestige, cash and finances, fans, staff and executive skill, sponsors and suppliers, ownership and the cap table (a listed garage publishes its accounts, so those are exact) |
| Deals | The other side's hidden walk-away value in a negotiation ("Negotiations", rule 8: "the player sees a range that narrows with relationship, scouting and past deals") |

**Three levels of detail.** For each hidden number the player sees one of three things:

1. **A basic description.** A word from a band, never a number: the stat's band is *weak* (0–24), *modest* (25–44), *solid* (45–64), *strong* (65–84) or *elite* (85–100), and a driver or car also gets a one-line sketch such as "A young, quick driver, still raw" or "A light, rear-driven sports car with a tired chassis".
2. **A range.** A low and a high in whole numbers, such as `Pace 48 to 62`, drawn as a bar. The true value is always inside it, though not at its middle, and a range never runs past 0 or 100.
3. **An exact value,** marked as confirmed.

**Knowledge.** Each thing the player looks at has a knowledge score from 0 to 100, worked out for that player. It is the sum of five parts, capped at 100:

| Part | Up to | Where it comes from |
| --- | --- | --- |
| Scouts | 50 | `50 × (1 − Π(1 − skill ÷ 100))` over the scouts that cover the subject. Each scout counts at full skill when assigned to it, half when covering its kind (drivers, cars or garages) in general, and a quarter otherwise. The product means every extra scout helps but with diminishing returns, and a great scout beats a crowd of poor ones |
| Evidence | 25 | What the player has watched: 2.5 for each scored final of that driver, car or garage in the last three seasons. A driver who never reaches a final stays hard to read |
| Visibility | 15 | `15 × fame ÷ 100` of the subject (a driver's fame, a garage's fame from its fans, a car's fans). A star is easy to read and an unknown is not |
| Standing | 10 | The player's own name: `5 × prestige ÷ 100 + 5 × fame ÷ 100`. People tell a famous, successful garage more |
| Experience | 30 | 30 for anyone signed or owned now (they are exact anyway), 20 within a year of working together, 10 within three years. For a garage, working together means a car sold between the two (privately or at auction), a driver who raced for both, or shares the owner holds in it (counted as this year): `garageWorked` in `src/db/knowledge.ts`. Deals with a sponsor, a supplier or an executive count in the deal's own knowledge |

**From knowledge to what is shown.** Ranges are always whole numbers. The first range, at knowledge 15, is the widest: the true value is somewhere within 20 points either side (a range up to 40 points across). Each step of knowledge tightens it, one whole point at a time, down to 2 points either side (a range 4 points across) at knowledge 94, and from knowledge 95 the value is exact. The half-width is `20 − floor((knowledge − 15) × 19 ÷ 80)` for knowledge 15 to 94. Below 15 only the basic description is shown. Potential reads as if knowledge were 10 lower, so it stays the foggiest number of all, and it is exact only for the player's own drivers.

| Knowledge | Shown | Half-width of the range |
| --- | --- | --- |
| 0–14 | Basic description only | none |
| 15 | The widest range | 20 |
| 30 | A wide range | 17 |
| 50 | A useful range | 12 |
| 70 | A tight range | 7 |
| 85 | A very tight range | 4 |
| 94 | The tightest range | 2 |
| 95–100 | Exact | none |

**The range is stable and honest.** Where the true value sits inside the range is drawn once for each player, subject, season and stat from a named stream (`scout:<subject>:<year>:<stat>`, one for each stat so that a screen showing only some of them agrees with every other), so a range never jumps about between screens or on a reload, and more knowledge always gives a range inside the narrower-knowledge one (it only tightens, one whole point at a time). A range never excludes the truth.

**Scouts.** A scout is hired in the Scouts tab of the Staff panel, as a mechanic is. **Built:** each has a skill from 0 to 100 (offers range from 30 to 90), a yearly wage of $20,000 plus $600 a point of skill (paid by the round like a mechanic's, one sixth each), notice that costs one round's wages, and a focus (drivers, cars or garages) chosen when hired. A garage employs at most four. A scout has an **age** (offers are aged 28 to 58, `staff.age`) and **retires** when the season starts in the year they reach 65 (`staff.retireAge`, both in `data/scouting.json`): they leave on 1 February, the assignment they held is freed, their wages stop and the Scouts tab says so (migration 0065 gave the `scout` table a birth year, and a scout hired before it gets an age from their number, 30 to 49 on the day they were hired). Scouts are their own table (`scout`), not a staff role, so the mechanics' crew cover is untouched. The player can assign a scout to a particular subject, which is how to chase a prospect or size up a rival (built: the Scouts tab assigns to a free-agent driver, and the same call is ready for cars and garages when the fog reaches those screens). A **Head of Scouting** is a ninth executive (built, with migration 0060): their skill, times the Chief Executive's lift as for any other role, adds up to 25% to every scout's skill (`executiveBonuses(...).scouts`, read as `scoutLift` by the knowledge engine). The Head of Scouting also hears first of rising drivers (see the status above). Computer garages do not scout for now; they decide as if they knew the true values. **Every scout is from somewhere, and every garage hires them.** Schema version 66 gives a scout a nationality (their flag), a hometown and a residence, like an executive or a mechanic, so a scout has a flag in the Registry and an origin on their page; the scouts on offer are drawn with a nationality and a name from that nation's lists. **Computer garages are held to the same rules** (`computerScoutSlots` in `src/sim/scouting.ts`, `data/scouting.json`): a garage employs none below prestige 15, one at 15 and one more for every 20 prestige above that, up to the four a garage may have, drawn when its business is set up and refilled each season when a scout retires at 65 or leaves. Their wages are paid from the garage's books with the executive salaries, so the sponsor covers them and no garage's books go out of balance. A scout of a garage the player does not own has their skill read through the fog, like an executive's.

**Other ways to learn.**

- **Attention flags** (see "Attention flags") add 25 knowledge about the flagged driver for that season.
- **Watching a rival race** every round adds to Evidence automatically; a driver who beats the field adds to it faster.
- **An inspection** (planned fee) takes one car to exact for that sale, as at the used market and the auction house, where a car's wear and parts are ranges until it is inspected or bought.
- **A trial or a former contract** gives Experience for the following years.

**Built for drivers.** `src/db/knowledge.ts` gathers what the garage knows once (its scouts and their lift, its prestige and fame, scored finals in the last three seasons, attention flags this season and past contracts) and reads a driver's rating, six skills and potential into a word, a range or an exact value (`readDriver`); the player's own drivers, signed or entered, read exact. The shared `FogValue` component draws all three, with the knowledge score and a note on hover. The free-agent list is ordered by the midpoint of each rating reading, never the true rating, and the fair-salary hint is a range that follows the rating's range (while only a word is known it is the range of ratings that word covers, `bandRange`, so it is never blank). The Drivers panel carries a standing note about the fog instead of a one-time note when an older save first opens. A driver's mood, road affinity and the walk-away value of a negotiation are not yet behind the fog. Before the player has a garage (the starter screen) nothing is hidden.

**Driver salaries in the Registry (built).** What a driver is paid follows their rating, so the Registry driver page does not print another garage's salary. A contract shows the amount paid only where the player's own garage was the one paying it, or once the driver's rating is exact. Any other shows what the driver is worth, as the same range the free agents list draws from the rating reading, and says that the pay is not known: it is never worked from the amount paid, which can fall outside it. The years and the garage stay public.

**Built for cars.** A car's knowledge score reads the same five parts as a driver's (a car's fans for its visibility, scored finals of the car, attention flags on it, and the years since the garage owned it). What is hidden, as a reading of its **condition** (100 minus chassis wear, so a word such as weak reads as a tired chassis): the condition, the best condition a restoration could still reach, how many restorations it has had (known only when exact), and its kerb weight and tyre width (a range laid over the 400 to 2,500 kg and 120 to 460 mm scales, rounded outward so it never excludes the truth, and not shown while only a word is known). Kilometres, plate, year, model and price are public and stay exact. Cars the garage owns are exact. **A paid inspection** (`inspectionFee`, `inspection.fee` in `data/scouting.json`, $1,500) takes one car for sale to exact for this garage for as long as its seller still owns it (the `car_inspection` table, migration 0061, keeps the seller it was inspected under); it is a ledger line in the category `inspection` and is reported as `Action:InspectCar`. Computer garages still decide from true values. The wear of each fitted part, power, grip, handling, reliability and the legality score are not shown for cars the player does not own yet, so they are not behind the fog yet.

**Built for garages.** A garage's knowledge score reads the same five parts (its fame from its fans for visibility, the scored finals of its entries, attention flags on its drivers this season; the player's own name and scouts as ever). The experience part for a garage, which is about past dealings, is not read yet and arrives with deals. What is read: its **prestige**, and its **following** (its fame, 0 to 100, in place of an exact fan count), as a word, a range or exact. Who its sponsor and supplier are and what facilities it runs are shown only once at least the first range is known (knowledge 15), and read "not known" before that. The skill of an executive or mechanic who works for a garage is read at that garage's knowledge, and exact at the player's own. People, results, points and titles are public and stay exact. A garage's cash is not shown for any garage but the player's (as before), and the cap table opens in tiers, from who the major owners are to exact share counts (see "Ownership and the cap table"). `readGarageById` and `readStaffSkill` in `src/db/knowledge.ts` do the reading.

**Built for deals.** The hint the Sponsors, Executives and Supply negotiation screens give of a fair fee, salary or discount is a range on the amount itself (`negotiationHint` and `readAmount`: `half` points either side means that many percent of the fair value, rounded outward so it never excludes it, and always nested inside the range before). The knowledge behind it (`dealKnowledge`) reads the relationship with the other side (in place of visibility, a friend and an enemy alike), the garage's own standing, scouts that cover garages in general (an assignment to a particular garage does not help a deal) and past accepted deals with the same party (20 within a year, 10 within three). A negotiation always opens with at least the widest range, because the other side's counters say something. The walk-away value itself was never shown and stays hidden. A driver negotiation follows the same rule (the range of the rating's word while little is known). The skill of an executive candidate on offer is not behind the fog yet.

**Where it shows.** The Drivers panel (free agents), the Market and auction listings (cars), the Sponsors, Operations and Executives panels (the other side of a deal), the Registry (any profile of something the player does not own) and the Negotiations screen all show the same three levels, with the knowledge score on hover and a short note on what would clear the fog (a scout, a season of watching, an inspection).

**Data and rules.** The `scout` and `scout_assignment` tables are built (migration 0059), and the weights and bands above live in `data/scouting.json`, so mods can tune them. The calculation is pure (`src/sim/scouting.ts`, built, with `data/scouting.json`; the screens that show the fog are still to come) and its draws use named streams, so a save replays identically. Telemetry reports counts and amounts only (scouts hired, assignments made), never names.

## Career and economy systems

Prize money and sponsors fund the garage, while fame, reputation, rivalries and the media turn results into stories.

- **Prize money.** Each round pays prize money to the 15 finalists, weighted heavily to the win (table below). Placings outside the final earn no prize money. The season champion, decided on points, wins a $10,000,000 championship prize, and performance bonuses build up through the year. Prize money and sponsors are a garage's main income.
- **The driver's share (built).** Prize money a driver wins (the final's prize, the champion's prize and the pole and overtake bonuses) is not all the garage's. Each contract sets the share the garage keeps, from 30% to 100%, 80% by default; the driver keeps the rest as personal earnings (`driver.earnings`). The share is a term of the contract negotiation: a driver values each point of share they take above the fair 20% at `valuePerSeason` (`data/balance.json`, `negotiation.prizeShare`), so asking for a bigger share cuts the salary they will accept and a driver who counters keeps the garage's share as offered and moves the salary (or, if the salary would fall below zero, the share). The sponsor's title fee and the sale of cars stay the garage's.
- **Fame and reputation.** Two separate ratings. Fame is the 0–100 rating derived from fan count (see "Fans"), built from broadcast moments, attention flags and overtakes. Reputation is respect in the paddock, built from consistent results and clean racing. Sponsors chase fame; top garages hire on reputation.
- **Driver development.** Drivers have stats that grow with experience on each kind of road: forest, coast, mountain and night. A driver can be brilliant on mountain roads and weak on coastal ones.
- **Rivalries.** Repeated close finishes or contact between two drivers create a rivalry. Rivals racing each other draw extra broadcast attention and fame.
- **Awards.** Season awards are given out when a season ends (the list is in `data/awards.json`, and see "Season awards" in "Records and history"): Fan Favourite, Rookie of the Year, Hard Charger, Most Improved, Pole Sitter, Overtaker of the Year and Most Improved Garage. Still to come: most attention flags in a season and a Hall of Fame for retired champions.
- **Damage and repairs.** Crashes cost money and time. Entries are road cars, so a car that can't be repaired can't be driven on the road either.
- **Daily life.** Road distance between rounds adds wear to the car. Delivery driving gives a small income, which helps drivers early in their careers. Built for the player's garage; see "Driver origins: hometown and residence".
- **Commentary and media.** The commentary team (see "Commentary team") and news headlines between rounds, generated from the records (for example, "#247 reaches their first final").

**Final race prize money (AUD)**

| Pos | Prize | Pos | Prize | Pos | Prize |
| --- | --- | --- | --- | --- | --- |
| 1 | $1,000,000 | 6 | $150,000 | 11 | $60,000 |
| 2 | $500,000 | 7 | $100,000 | 12 | $50,000 |
| 3 | $300,000 | 8 | $90,000 | 13 | $40,000 |
| 4 | $250,000 | 9 | $80,000 | 14 | $30,000 |
| 5 | $200,000 | 10 | $70,000 | 15 | $20,000 |

**Season prizes and bonuses (AUD)**

| Award | Amount |
| --- | --- |
| Season champion (Drivers' Championship) | $10,000,000 |
| Garage Championship winner | $10,000,000 |
| Pole position (fastest prelim run) | $10,000 each time |
| Overtake in the final race | $10,000 each |

Bonuses add up through the year and are paid at the end of the season.

## Commentary team

Every run and race has a commentary team. The four commentators are fictional characters with their own backgrounds, home towns and areas of expertise, and the commentary system picks who speaks about which moment.

| Commentator | From | Background | Role | Speaks about |
| --- | --- | --- | --- | --- |
| Reece Calloway | Brisbane, Australia | Former professional driver | Driving analyst | Driving, incidents, tyres and attention flags |
| Alistair Thorne | Newcastle upon Tyne, United Kingdom | Multisport commentator | Lead commentator | The live action, storylines, rivalries and milestones |
| Kazumi Aikawa | Hakone, Japan | Former touge prodigy | Road and line specialist | The road and the line, mountain and night stages, and the underdogs |
| José Antonio Carrera | Sabadell, Spain | Business magnate | Business and garages analyst | Money, sponsors, auctions and garages |

- **Voices.** Reece is calm and technical, Alistair is warm and quick, Kazumi is quiet and precise, and José Antonio is confident and blunt.
- **Who speaks.** Each moment (an incident, a rivalry, a storyline beat, a fan milestone, an auction) is tagged with a topic, and the commentator whose areas match speaks first, with another adding a comment. Alistair carries the live action.
- **Text.** Lines are templates with keys, so they are translatable and can be changed by mods (see "Localisation" and "Incidents, rivalries and storylines").
- **Fictional characters.** The four commentators are fictional characters, separate from any real person or existing game character, and Nexxus Drako Multimedia claims them as its own, along with the series administrators Declan Marsh and Ingrid Halloran, Pyra Drake and the dragon-blooded driver characters (see `TRADEMARKS.md`); it claims no other character. Kazumi Aikawa is Nexxus's own creation. The names of every character except Pyra Drake, Kazumi Aikawa and José Antonio Carrera (that is, Declan Marsh, Ingrid Halloran, Reece Calloway and Alistair Thorne) are placeholders that Nexxus may change at any time, and so are the names of the characters' children and successors. The names live only in data (`data/commentators.json` and the series-staff data in world generation), never in the rules, so renaming one is a data change. Everything about the characters' in-game lives is invented, and no real surnames or personal details of real people appear anywhere in the project.
- **Data.** The team lives in `data/commentators.json`, with each commentator's flag and home town as places in the places list.

**Ageing and succession.** Declan Marsh, Ingrid Halloran and the four commentators are fictional people who age in real game time, like every other character. They have invented birth dates (stored with the rest of their data and never taken from real people).

- **Retirement and death.** Each has a retirement age (around 65 to 72, drawn once from the named stream `worldgen:staff`) and the same death model as other characters. When they retire or die, a headline and a farewell event card mark the moment, and the role passes on.
- **Successors.** The role passes to either one of their fictional children or an unrelated person of a similar role, chosen when the vacancy opens from the named stream `worldgen:staff` (about 60% a child, if there is an adult one; otherwise an outsider). A child keeps the family surname, the parent's expertise and home town. An outsider is generated to fit the role: a similar background, expertise and voice type, a different name, and their own flag and home town. Either way the successor gets their own personality and traits (see "Personalities and traits"), and a new commentator keeps the "speaks about" areas of the role with a small shift in emphasis. A new technical or interpersonal administrator inherits the technical or interpersonal duties and message style.
- **Parents may linger.** A retired parent can still appear in tribute segments, anniversaries and Healesville festival events until death.
- **Underage heir.** If the chosen child is not yet an adult when the parent leaves, an acting successor (an outsider) covers the role until the child turns 25 and can take it over, and the other commentators cover the topics in the meantime.
- **Pyra Drake** is not covered by this rule, because she is the chairwoman and her story follows the career-mode rules in "Careers over time".
- **Data.** Birth dates, retirement ages, the children (name, birth date, home town, voice) and the outsider pool live in `data/commentators.json` and the series-staff data, so mods can change them.

## Fans

Fan counts are a constant talking point in the commentary, the headlines and the broadcast graphics. Every driver, car, garage and flag has a fan count, and so does the series as a whole.

**What is counted**

| Subject | What its fans are |
| --- | --- |
| Driver | People who follow this driver, wherever they race |
| Car | People who follow this particular chassis, and its history stays with the car when it is sold |
| Garage | People who follow the garage and its name |
| Flag | The fans behind a nation: a national base plus a share of the fans of the drivers and garages racing under that flag |
| Series | The worldwide audience of Last Combustion |

- **Not added together.** Fans overlap (one person can follow a driver, a car and a garage), so the counts are shown separately and are not summed, except by the explicit shares below.
- **Fame is derived from fans.** The fame rating (0–100) used in negotiations and sponsor deals is calculated from the fan count: `fame = clamp(12.5 × log10(fans ÷ 10), 0, 100)`. So 10 fans is fame 0, 1,000 fans is 25, 100,000 is 50, 10 million is 75 and 1 billion is 100. Reputation (respect in the paddock) is separate.

**Where fans come from (v1, tunable)**

Gains are a share of the current series audience `S`, so a big moment is bigger in a bigger series:

| Moment | Driver gains |
| --- | --- |
| Race win | 1.0% of `S` |
| 2nd or 3rd | 0.4% |
| Rest of the final | 0.1% |
| Points scorer in 16th–31st | 0.01% |
| Pole position | 0.3% |
| Attention flag | 0.6% |
| Overtake in the final | 0.02% each |
| Spectacular crash (highlight reel) | 0.15% |
| Close finish with a rival | 0.1% |
| Round held in the driver's home state (hometown bonus) | gains ×1.2 |
| Penalty, disqualification or reckless crash | -0.05% |
| Changing number or flag | lose 10% of fans |
| Season of inactivity | lose 3% of fans |
| Each year after retirement | lose 5% of fans |

**Shares between subjects**

- **Garage.** Gains 40% of what its current drivers gain, plus its own gains from Garage Championship results, and keeps half of a departing driver's contribution.
- **Car.** Gains 30% of what the driver gains while driving it, so a famous chassis builds a following.
- **Flag.** Gains 15% of what its drivers and garages gain, on top of the national base. Every named flag has at least 5 fans, even with no national base. The United Kingdom's fans are the sum of its home nations' (England, Scotland, Wales and Northern Ireland each keep a hidden tally from the start, with a base from their real populations and the share of their own people), and when a home nation leaves, its tally leaves the UK's total and goes with it (Northern Ireland's to Ireland's). Spain's regions each hold a hidden portion of Spain's fans by their real population (Catalonia 8.0 million, Galicia 2.7, the Basque Country 2.2, the Canary Islands 2.2, of 48.6), which they take with them on independence. Flag fans carry over from season to season, and growth for flags is not built yet. National base = `population × 0.002%`, ×20 for Australia as the host nation (about 10,000 fans for Australia and a few thousand for the other big nations at the start).
- **Series.** Starts small, at 200,000 in 2031 (a brand-new series), and grows 25% a year for its first five seasons and 8% a year after that, plus 0.5% for each attention flag, 1% for the closing festival, 10% for the Junior launch in 2036, and the season's buzz. Buzz is worked out when a season ends and kept on it (`fans.series.buzz` in `data/balance.json`): up to 3% for a title race decided by a small points gap (nothing at a 10% gap or more), up to 2% when most rounds have a different winner, 0.4% for each point of live rivalries (Spark 1, Rivalry 2, Feud 3, Legendary 4, at most 3%), and half of the season before's buzz as word of mouth, with a ceiling of 15%. Because every driver, garage, car and flag gain is a share of the audience, a season with buzz makes every gain bigger the next year. The Game panel shows the buzz of the last finished season. Individual fan counts are capped at 40% of the series audience.

**Fan growth in the game.** Each final gives out fans (`awardRoundFans`, `src/db/fans.ts`, numbers in `data/balance.json` `fans`): a driver gains a share of the series audience for a win, a podium, the rest of the final, a points score in 16th to 31st, pole and each overtake (×1.2 when the round is in the driver's home state, taken from the hometown's region), the driver's garage gains 40% of it and the car 30%, and the driver's flag gains 15% (and the garage's flag 15% of the garage's share). The United Kingdom's gain also goes to the hometown's home-nation tally (so it stays the sum of them), and Spain's gain goes in portions to the regions that have not left. Nobody goes over 40% of the audience, and a driver's fame follows their fans. At the rollover the series audience grows (25% for the first five seasons, then 8%, plus 1% for the festival), drivers with no seat lose 3% and retired drivers 5% for each year after the year they retired. At season end each garage with entries earns $2 a fan in merchandise. A spectacular crash (a highlight, see "Attention flags") gives the driver 0.15% of the audience. Not built yet: close finishes, the reckless-crash penalty, the Junior launch bonus, number or flag changes, prestige milestones, the Fan Favourite award and fan headlines.

**Starting values**

- Every driver starts as an unknown with 10–400 fans (median about 60), a new garage starts with 5 and a new chassis with none. The whole series starts with only 200,000 fans.
- A new garage starts with 50.
- In Season 1 nobody has a gold border or any reputation beyond 5–35, because the series is new and there is no history. Gold borders are earned from Round 1's final onwards.
- Garage, car and flag counts in Season 1 are built from their drivers using the shares above.

**Uses**

- **Money.** Sponsor deals use fame (and so fans). Garages earn merchandise income of about $2 per garage fan per season, paid at season end.
- **Negotiation and prestige.** Fame is a leverage factor, and fan milestones raise a garage's prestige.
- **Story.** Headlines and commentary report fan milestones (for example "#247 reaches 1,000 fans"), a car's fans appear in the broadcast graphics, and the About screen shows the series audience.
- **Awards.** A Fan Favourite award goes to the driver with the largest fan gain in the season.

## Driver origins: hometown and residence

Every driver has a **hometown** (where they grew up) and a **residence** (where they live now). Both usually match the flag the driver races under, but not always, so a driver may race for one country, come from another and live in a third.

- **Generation.** Hometown is in the flag's country 92% of the time. Residence is in the flag's country 70% of the time; for a driver whose flag is not Australia, 20% live in Australia (to be near the series) and 10% live elsewhere. For Australian-flag drivers, 95% live in Australia.
- **Places.** Hometown and residence are chosen from a places list (town or city, region or state, country, latitude and longitude). The source is the GeoNames dataset (CC BY 4.0, credited in `CREDITS.md`), added by `tools/data/add_geonames_places.py`: every Australian town or locality of 100 people or more, except the suburbs of the eight capital cities (anything inside a metropolitan radius of a capital's centre, and GeoNames' "sections of a populated place"), plus the largest towns and cities of every other listed country, and the towns the calendar's courses run through. A name that is also a word the garage name generators use is left out, so a garage called after a word does not suddenly belong to a town. An Australian place is written with its state in capitals ("Brisbane, QLD"; `placeLabel` in `src/sim/worldgen/placeLabel.ts`). The list is moddable.
- **Hometown effects.** It sets the starting home road type (+10 affinity) and gives a fan bonus when a round is held in the driver's home state.
- **Residence effects.** Daily roads near the residence slowly train that road type's affinity, delivery driving income depends on the local area, and the garage's travel cost is set by the distance from its base to each venue: `$2,000 + $1.00 per km`, about $3,500 on average. The base of an Owner-driver's garage is their residence.
- **Daily life (built).** The days that are not part of a round are daily life, **settled a day at a time as the game date moves** (`settleDay`, `src/db/daily.ts`, called for each day by `moveDateTo`; numbers in `data/balance.json`, `daily`). A day counts when it is after the season starts (1 February) and before the last final, and no round is being held: a round's days run from its first practice day to its final. That is 162 days on the calendar (57 before round 1, then the days between a final and the next round's practice), against the 108 the cost baseline was built on, so the per-day numbers below are two thirds of the old ones and a season comes to about the same. The delivery income of a skip is written to the ledger as one line (`delivery`, "N days of delivery work"), so a week skipped is one line, and the total is the same however the days are skipped. On each such day each entered car is driven on everyday and delivery roads: it earns **$167 a day** for the garage, times a **local-area factor** from the state where the driver lives (NSW and Victoria 1.1, the ACT 1.05, Queensland and WA 1.0, SA 0.95, Tasmania 0.85, the NT 0.8, anywhere else 1.0; ledger category `delivery`); it covers **40 km a day** of road, which wears the chassis (0.0004 a km times the tier factor) and every fitted part (with the crew and Technical Director savings), and adds to the car's road kilometres; and its driver gains **0.067 a day** of affinity on the kind of road around their home, up to a cap of 70 (a driver already above 70 keeps their rating). The road type of a place is set in the place data (`roadType`) or, if it gives none, picked by a fixed rule from the place's id, so it is always the same. The cars travel to a round by transporter (the travel bill covers it), so the trip adds no road kilometres. Delivery pay goes to the garage, not to the driver's own pocket. Only the player's garage is settled this way for now: computer garages' cars are not driven on the road in the model, and their sponsorship income already covers their costs.
- **Moving (built).** In the off-season (after the season ends and before the next starts) the Drivers panel's Daily life section lets the player book a move for any driver the garage entered last season, to any place in the list. It costs **$5,000** (ledger category `relocation`) from the garage, can be changed for free until the season starts, and takes effect when the next season starts (`applyMoves`), changing the driver's residence, the road they train on and their delivery pay. The panel shows where each driver lives, the roads around them and their rating, and the days and delivery pay to expect before the next round.
- **Moving.** A driver can move in the off-season for $5,000. It takes effect from the next season.
- **Pyra Drake.** Her hometown is **Healesville**, Victoria, and her residence is **Brisbane**, Queensland.

## 2036 expansion

In 2036 the main championship grows and is rebranded, alongside the launch of a junior series.

- **Rebrand.** The main championship becomes **The Last Combustion of the Petrol Engine World Motorsports Super Series Championship (Last Combustion Super Series)**.
- **Bigger final.** The final grows from 15 to 20 cars. Positions 1–20 score from the final, and 21–31 from the prelims.
- **Bigger prize.** Prize money for 1st–15th rises by half and now extends to 20th (table below). The season champion's prize rises to $15,000,000, and so does the Super Series Garage Championship prize (Junior's stays at $10,000,000); pole and overtake bonuses rise to $15,000 each.

**Super Series final prize money from 2036 (AUD)**

| Pos | Prize | Pos | Prize | Pos | Prize | Pos | Prize |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | $1,500,000 | 6 | $225,000 | 11 | $90,000 | 16 | $25,000 |
| 2 | $750,000 | 7 | $150,000 | 12 | $75,000 | 17 | $20,000 |
| 3 | $375,000 | 8 | $135,000 | 13 | $60,000 | 18 | $15,000 |
| 4 | $300,000 | 9 | $120,000 | 14 | $45,000 | 19 | $12,500 |
| 5 | $225,000 | 10 | $105,000 | 15 | $30,000 | 20 | $10,000 |

## Super Series points from 2036

The 2036 final has 20 cars, so the points table needs extending. Positions 1–15 keep their original values, so records stay comparable across eras.

| Pos | Pts | Pos | Pts | Pos | Pts |
| --- | --- | --- | --- | --- | --- |
| 16 | 2.0 | 22 | 1.0 | 27 | 0.5 |
| 17 | 1.8 | 23 | 0.9 | 28 | 0.4 |
| 18 | 1.6 | 24 | 0.8 | 29 | 0.3 |
| 19 | 1.4 | 25 | 0.7 | 30 | 0.2 |
| 20 | 1.2 | 26 | 0.6 | 31 | 0.1 |
| 21 | 1.1 |  |  |  |  |

Positions 1–20 score from the final and 21–31 from the prelims. Total available per round: 105.1 points. The gold border rule is unchanged: reaching the final (now top 20) earns it.

## Last Combustion Junior

In 2036 the series adds a junior championship: **The Last Combustion of the Petrol Engine World Motorsports Junior Series Championship**, known as *Last Combustion Junior*.

- **Purpose.** A championship for young drivers who have never reached a main-series final.
- **Eligibility.** Drivers must be 25 or younger on 1 March of the season (the day the season starts, so a driver who has turned 26 cannot compete), and must never have qualified for a main-series final. A driver who raced in the Super Series before 2036 can move down to Junior only if they have never scored a point there (any of the top 31 in a prelim or the final). A driver who has moved up cannot come back (see "Mandatory Promotion"). The checks are built as `juniorEligibility` in `src/sim/junior.ts`.
- **Power cap.** Cars may produce no more than **313 kW** (about 426 PS, at 0.7355 kW per PS). A car that makes more as standard can be fitted with an intake restrictor that limits it to 313 kW. A car found over 313 kW is disqualified from the prelims. The Equalizer tyre-width rule still applies. Car data is stored in PS, so the cap is checked as `PS × 0.7355 ≤ 313`.
- **Format.** Practice is condensed to 3 days and prelims from 7 days to 5, and the top 15 race the final the day after the prelims.
- **Schedule.** Each Junior round runs at the same venue straight after the Super Series round: Junior practice day 1 is the day after the Super final race. The same dry-and-clear rule applies to Junior prelims.
- **Points and perks.** Junior uses the original 2031 points table: the top 31 score points, with the top 15 scoring from the final. Any points scorer gets free tyres, a reserved place in the assistants' booth and a silver-outlined number.
- **Prizes.** Junior uses the original 2031 prize money: finalists earn $1,000,000 down to $20,000 by position. The Junior drivers' champion, decided on points, wins $10,000,000. From 2036 the Garage Championship pays $15,000,000 in the Super Series and $10,000,000 in Junior. Pole and overtake bonuses of $10,000 each build up through the year and are paid at season end.
- **Numbers.** Junior cars carry a "J" beside their door number, to set them apart from main-series cars.
- **Mandatory Promotion:** Junior drivers who earn a silver border MUST complete their junior season, then MUST enter the Super Series the following season. **There is no way back:** a driver who has moved up from Junior after earning a silver-bordered number in their final Junior season can never return to the Junior Series, even if they are still 25 or younger and even if they lose their Super Series seat. A driver over 25 cannot compete in Junior at all.
- **Shared garages.** Junior and Super entries belong to the same garages. One garage record runs entries in both series, and Junior entries use the garage's own name, flag and livery with the Junior "J" marking.
  - **Costs and mechanics.** Each Junior entry pays its own entry fee, tyres and mechanic time, drawn from the same budget and workforce.
  - **Prestige.** Junior entries count toward a garage's prestige at half the weight of a Super Series entry.
  - **Standings.** Each series keeps separate standings (see "Standings"); team orders apply only within a series.
  - **Promotion.** A Junior driver who must move up can be kept by the same garage or released to another.
  - **Extra crew.** Optional but beneficial.
- **Every garage is based in Australia.** Its flag marks its headquarters (factory, founder, owner or executive office), not where it works (see "Garages and Field Size").
- **A hard start.** The starter cars are brand new but Starter class (the slowest) and the starter drivers are below the field's average, so strength is earned over the first seasons (see "Starting conditions").
- **Suppliers are national.** Every supplier serves all of Australia and only prestige gates them. The five tiers (local, regional, national, continental, global) differ in prestige and strength only (see "Garage operations").
- **Feedback goes to GitHub.** The Feedback button opens the game's issue form, for bugs, feature requests and the rest.
- **Release flow.** M5 is 0.1.0, each later milestone is a release on its own branch, and the owner declares 1.0.0 (see `docs/RELEASING.md`).
- **A garage is a business.** Mechanics (built), executives, facilities, utility, fuel and logistics suppliers (with a spot market, contracts and outages), a cap table with shares, funding rounds, a board and takeovers, and a social and family layer all belong to the design (see "Garage operations", "Ownership and the cap table" and "People and relationships"). They are staged in M6 and M9.
- **Family in the game.** Partners, marriage and children exist, and children appear as characters only from the age of 18.
- **Employed manager.** A fourth, planned career mode: a manager or executive on a computer garage's payroll who earns options, buys shares and works towards owning the garage (M9).
- **Cap tables.** Every computer garage has a full cap table, modelled like the player's.
- **Listing.** Garages can be open, publicly traded companies on the Last Combustion Exchange, the player's and the computer garages' alike, and this ships in M9, as part of the feature set 1.0.0 needs.
- **People layer staging.** Morale, relationship kinds, contacts, social events and the press are M6; heirs come in M8 (mortality and legacies); the rest of family and dynasty and the Employed manager mode are M9.
- **Telemetry stays anonymous.** Events about staff, suppliers, shares and people carry categories, counts and amounts only, never names (see "Telemetry"). A garage can hire extra mechanics for the Junior block. Each one speeds repairs and car changeovers between the two events and lowers the chance of setup errors. Without them the garage still runs both series by splitting its crew.

## Auction house and car trading

Cars change hands through dealers, private negotiation and the auction house. A chassis is a one-off with a story, so every sale shows its full provenance.

**Provenance.** Every lot shows the chassis record: model and model year, road km and race km, wear, previous owners and garages, drivers who raced it, results and incidents, and its **left quarter panel history**: the car's own trophy and shield decals (race wins and championships), which stay with the car whatever happens to the driver's right-side decals. The chassis fan count (see "Fans") is shown too.

**Where to buy**

| Route | What it is |
| --- | --- |
| Dealers | New cars of any model still on sale, at the new price with the tier and manufacturer discounts, negotiated with the manufacturer |
| Used market | Fixed-price listings of ordinary used cars, refreshed each week |
| Auction house | Timed auctions of specific chassis, run weekly online and as live events at the Healesville festival in November |
| Private negotiation | The player approaches the owner of a particular chassis (a garage, a collector or a manufacturer) and negotiates a sale with the normal negotiation system |

**Auctions**

- **Lots.** Each lot is one chassis with a reserve price, a closing time and its provenance. The auction house lists retired-model cars and famous chassis alongside everyday ones.
- **Bidding.** Players and AI garages bid. A bid must beat the current price by the minimum increment (2% of the price, at least $500). A bid in the last minutes extends the close by two minutes, so there is no sniping.
- **Fees.** The buyer pays a 10% premium on top of the hammer price, and the seller pays a 5% fee. An unsold lot (below reserve) is withdrawn and may be offered again at a lower reserve.
- **AI bidders.** Each AI garage has a budget and a want-list drawn from its profile. Its maximum bid is the car's value times a personal factor of 0.8 to 1.2, and rises for a chassis with a famous history.
- **Selling.** The player can consign a chassis, choosing a reserve. Selling a car with an entry means finding a replacement car (the same-manufacturer rule applies in season).

**Buying and selling cars.** New cars from dealers at the list price less any negotiated discount (a model is for sale from its introduced year until it retires, and one-off cars are never for sale), used base prices of 70% of new falling 5% a year to a floor of 40%, the value formula below with a chassis's race wins counted from the results, and the `car_ownership` history. Each garage with entries is charged its round costs (entry fee, tyres, servicing and travel from its base to the venue, see "Cost baseline") once the round's prelims are done. The used market and selling to a dealer are built too: a dealer pays 80% of a car's value and lists it for 110%, private sellers keep 12 ordinary used cars on the market (made from the career seed and the date, so the same day gives the same cars), and a car with an entry this season cannot be sold. Cars for sale belong to a hidden market garage (`garage.kind = 'market'`) and are never shown as a racing garage. The auction house and private negotiation come next.

**Auctions.** Auctions use proxy bidding: a bid is the most a garage will pay, and the auction raises it one increment at a time only as far as needed, so the best maximum wins and pays one increment over the second best (never less than the reserve, never more than their own maximum, and the earliest bid wins a tie). That makes last-minute sniping pointless, so the two-minute extension applies only to live bidding at the festival, later. A weekly auction opens with eight lots of ordinary used cars from private sellers and closes a week later, a festival auction closes the same day, and a garage can consign its own cars (one with an entry this season cannot be sold). A lot opens at half its reserve (at least $500) and a raise is at least 2% (at least $500). When the auction closes, each computer garage takes an interest in a lot at random (15%) and will pay 0.8 to 1.2 times the car's value, but only if it can afford the price plus the premium. The buyer pays the price plus 10% and the seller receives the price less 5%; the auction house keeps the difference. A lot below its reserve goes unsold. Famous chassis, retired-model lots and want-lists come later.

**Value.** The value of a chassis is `base × wear factor × provenance factor`.

- **Base** is the used price from the price tiers, for its model and model year.
- **Wear factor** is `1 − 0.006 × wear`, so a worn-out car is worth far less, while racing kilometres cost it more than road kilometres because they wear it more.
- **Provenance factor** rewards a good record: `1 + 0.03 × wins + 0.25 × championships` for the left-quarter-panel decals, plus `0.00000015 × chassis fans` (so a chassis with a million fans is worth 15% more), capped at 5×. A famous chassis can sell for many times the price of an identical car with no history.

**Negotiated purchases.** Buying a particular chassis from its owner is a negotiation like any other: price, payment terms, a right of first refusal on a later sale, and optional extras such as the spare parts, the logbook or the owner's driver for a season. The seller's reservation rises with the chassis's provenance and with rival interest.

**Records.** Every sale writes to the car's history (seller, buyer, price, route) and to the garages' ledgers, and a famous sale makes the headlines.

## Records and history

**Season awards (built).** When a season ends (`endSeason`), `awardSeason` gives each award in `data/awards.json` to one winner, written to `season_award` (one per award per season). The highest value wins; a tie goes to the one with more season points, then the lower id; an award with no one at or above its minimum is not given. All count the main series only.

| Award | Goes to | Measure |
| --- | --- | --- |
| Fan Favourite | A driver | The most fans gained in the season (`driver_season_fans`, counted from migration 0031, so a season already under way when a save is upgraded counts from then) |
| Rookie of the Year | A driver | The most points among drivers in their first season in the series; not given in the career's first year, when everyone is new |
| Hard Charger | A driver | The most places gained in the finals: the sum of prelim position minus final position over classified finishes |
| Most Improved | A driver | The most places climbed in the drivers' final table since last season (both seasons ranked, and points scored this year) |
| Pole Sitter | A driver | The most poles |
| Overtaker of the Year | A driver | The most overtakes in the finals |
| Most Improved Garage | A garage | The most places climbed in the garages' final table since last season |

**The Game screen (built).** The Game panel is the game's status page, in the spirit of Football Manager's. Game shows the facts of the save (garage, owner, career, difficulty, world seed, first season, game date, days played, game version and save format). World counts what exists (garages, drivers and retired drivers, cars, manufacturers and models, sponsors, suppliers, courses, nations, places, mechanics, executives, shareholders). Series gives the series' figures (seasons and rounds, classifications, distance raced in finals, prize money, the fastest prelim lap, deaths outside racing, and the fans of the series, of all drivers, of all garages and of all cars) with a state of play (cash held by all garages and average prestige, both read through the fog with the player's own garage counted exactly (`readSeriesGarages`), average driver age, the richest and most prestigious garage and the driver with the most fans), and the player's own (championships, wins, podiums, poles, points, prize money). Chronicle is a dated list in prose, newest first: each season's champion, the player's race wins and deaths outside racing. All of it is read from the database on demand (`gameView`, `src/db/gameinfo.ts`). More lines come with the later milestones; the story layer (M7) writes its own dated prose into the chronicle.

**Results and standings screens (built).** The Season panel has three tabs. Calendar lists the rounds. Results shows the full classification of any round of any season in the save: pick the season, the round and Prelims or Final. The prelims list every car that ran, fastest first, with its time, the gap to the pole, the pole mark, any retirement and the points a car below the final's size earns from its prelim place; the final lists every car in it in finishing order with its time, gap, points and prize money, or the reason it did not finish. Standings shows the whole of any of the five championship tables, not only the leaders: drivers (313), garages, manufacturers, and the drivers' and garages' nations, each with rank, points and wins. The player's own driver and garage are highlighted, and the tables scroll with a fixed header. They are read from the results on demand (`fullStandings` and `roundClassification`, `src/db/tables.ts`), so past seasons keep their tables.

**Almanac screen (built).** The rail's Almanac panel has two tabs: Seasons (every finished season, newest first, with its drivers' champion, garages' champion and the awards) and Records (all-time and single-season records for drivers and garages: points, wins, poles, titles, points and wins in a season, and for garages wins, titles and points in a season), then five rankings of how things stand today: the most fans for drivers, cars, garages and nations, and the highest prestige for garages. Records are read from the results (`recordBook`, `src/db/records.ts`); a tie goes to whoever set the record first. **Leaderboards (built).** Every record opens into a leaderboard of everyone who has a non-zero score in that category, best first, each name a link to their Registry profile (a car is shown by its plate, a nation by its flag). All-time records rank everyone who has scored; single-season records rank each driver or garage by their best season, with the year.

The game keeps a permanent, detailed history of every race, driver, garage and car, so any career can be looked back on in full.

| Record | What is kept |
| --- | --- |
| Race (each round) | Course, dates, conditions on every day, wet-day delays, running order, every prelim time, final grid and result, gaps, tyre condition at the flag, attention flags, penalties and incidents |
| Driver | Every entry and result, numbers held each season, garages driven for, cars driven, points by round and season, finals reached, wins, titles, date the gold border was earned, attention flags, contracts and salary history (salaries behind the fog, see "Scouting and fog of war") |
| Garage | Founding date, entries each season, drivers signed and released, cars owned, Garage Championship results, prestige over time, sponsors and suppliers, prize money earned |
| Car | Its own identity (chassis number), make and model, owners and garages, drivers, model year, kerb weight and tyre width at each round, parts and suppliers fitted at each round, door logos, trophy decals, results, road km and race km, wear, sales and auction history |

**The Registry.** The Registry is the game's register: a profile for every driver, every car, every garage, every round's prelims and every race (a round's final), reached from the rail's Registry button or by clicking almost anything that names one. It is not the garage's financial ledger (the books, see "The financial ledger"), only the record of who and what exists. Its profiles are read from the database on demand (`src/db/registry.ts`) and follow the record table above.

**The paddock in the Registry.** The Registry's index has one more tab, **Paddock**, rather than a tab for each kind of person who is not a driver. It holds the **executives** a garage has employed, its **staff** (the mechanics), its **scouts** (a scout has a page with their age, skill, focus and wage, and a retired or dismissed scout moves to the Ex-Paddock), every **shareholder**, and the **companies** (every sponsor, manufacturer, parts supplier and utility supplier), with the same search. A company has a profile too: what it is, where it is from, its reach (local to global), what a utility supplier sells, how it and the player's garage see each other (once they have dealt) and, for a sponsor or a manufacturer, the shares it holds in garages. A sponsor or a manufacturer that holds shares is listed once, as a company. People are grouped by **job** (A to Z, and by name within a job), not by how famous they are: the Paddock tab lists the people who are active now, and a second tab, **Ex-Paddock**, lists everyone who has left (an executive or staff member who has gone), grouped by job in the same way, each with the **years they were active** ("2031-2033", or just "2031" if they began and left in the same year). A profile gives an executive their role, garage, age, skill, salary, hire date, contract end and, if they left, when and why (the contract ran out, dismissal, retirement or a rival poaching them); a staff member their role, garage, skill, wage and dates; and a shareholder their kind of holder and every holding they have, in any garage, with the class, shares, share of the issued shares, what they paid, since when and what the holding is worth now (the stake of the garage's valuation). A shareholder with holdings in several garages is one person. The garage names on a profile link to the garage, and the names in the Ownership, Staff and Executives panels link to these profiles. The managers of computer garages get profiles in the same tab when they exist. The tab is built in the Registry now, ahead of 1.0.0, because it costs one tab; any other non-driver person the game comes to have (a scout, a head of scouting, a family member, a contact) belongs in the same tab.

- **Index.** The Registry opens on an index with a tab each for drivers (flag, number, name, years active), cars (plate, model), garages and rounds (a Prelims and a Race button for each, newest first). A tab lists every entry, and the search box narrows the open tab. **Sections (built).** The drivers, cars and garages tabs are each split by the highest thing the entry has done: **Champions** (series champions: the Drivers' Championship winner, the car they drove that season, and Garage Championship winners), **Race winners** (anyone who won a race but never a title), **Active** (still racing or in the garage, with no win yet), **Retired** (retired drivers and cars, and folded garages, who scored at least a point) and **Obscure** (retired or folded without ever scoring a point). Empty sections are left out. Within a section drivers who hold a number this season come first, in number order, then everyone else alphabetically, and cars are ordered by state, then plate. **Years active (built).** Wherever the Registry index and the Almanac leaderboards list a driver, a garage or a car, its years active follow the link, such as `Riley Smith (2031-present) Understeer Engineering`, `Understeer Engineering (2031-present)`, `Alan Smithe (2031-2033)` or `Dark Night Racing (2036-2039)`: from the first season it entered to the season it retired or closed, or `present`. A car counts from its first entry (or its first owner if it never raced), and one that never raced has no years to show for a driver or garage. A single season shows as `(2033)`.
- **Greylinks (built).** Everything Obscure is **greylinked**: it is listed apart in its own section at the end, and its links are grey everywhere in the game (results, tables, plates), but its profile still opens. A driver is greylinked once they retire never having scored, a car once it retires never having scored, and a garage once it folds before scoring. Scoring means at least one championship point in any prelim or final; a single point keeps an entry out of the Obscure section for good.
- **Driver profile.** The number worn with its borders, age, flag, hometown and residence, described-as, preferred number, border and year earned, fans, career (points, wins, podiums, finals, poles, championships), skills, the driver's own trophies and shields (the right-rear decals, which follow them to any car) and earned titles, a season-by-season table (number, garage, car plate, points, wins, final rank) and contracts.
- **Car profile.** The licence plate and state, chassis number, model and year, class, owner now (or for sale), kilometres, wear, weight and tyre width, the car's trophies and shields (the left-rear decals, which stay with the car), the drivers who raced it season by season, the owners with dates, price and how it was bought, and the parts fitted.
- **Garage profile.** Colours, base (always in Australia), headquarters (where its flag comes from), founding year, prestige, fans, status, championships won, this season's entries (number, driver, plate), its seasons (entries, points, wins, rank), its cars and every driver who has raced for it. A garage's cash is shown for the player's own garage only.
- **Prelim and race profiles.** Course, practice, prelim and final dates, the weather and temperature of each day, pole and winner, and the full classification (position, number, driver, garage, plate, time, gap, points and, for a race, prize money), with each prelim linking to its race and back.
- **Links.** Licence plates, driver names and numbers, garage names, courses and round numbers are links wherever they appear (the garage floor, the cars panels, the season calendar, results and standings, the almanac and the profiles themselves), and Back returns along the trail. Closing the Registry returns to the panel it was opened from.
- **Numbers show their borders everywhere.** A race number is drawn in a box with a gold border for a driver who has reached a final (from the season they first did), a silver border for a Junior Series points scorer who has not (nobody yet: the Junior Series is not built), and a black box for the reigning champion (champion of the season before; the box passes to the next champion). A table or profile for an earlier season shows the borders as they stood that year. These colours are fixed race content and do not change with the theme. The number's accessible name says which border it has.
- **Trophies and shields.** A trophy is a race win and a shield a championship, gold for the Super Series and silver for the Junior Series, shown as small icons on the driver's and the car's profiles with a count (hover or read the label for the year, round and course).
- **Header decals and garage stars.** The same trophies and shields also sit at the right of the driver's and the car's profile headers, so a record shows at a glance; the sections below stay as they are. A garage's header shows a star for each Garage Championship it has won, and the garage page lists them with a count.
- **Garage names that carry a place.** When a garage's name includes a town or city ("Canberra Engine Rebuilds"), that is where the garage is from: its base for an Australian garage, its headquarters for a foreign one.
- Not built yet: garage and sponsor decals on a profile, a drawn livery, door logos, rivalries and storylines, family trees, and a profile for each executive and mechanic. Manufacturers, suppliers and sponsors have company profiles in the Registry.

- **The almanac.** The Registry holds every driver's and garage's career, so there is no separate per-person almanac any more (the older `almanac` module and its tests were removed). A driver's profile shows the year they debuted, whether they are active or retired, their points, wins, podiums, finals, poles and championships, the number of seasons in which they scored and the first and last of those years, and every season they raced. A garage's profile shows the year it was founded, whether it is active or closed, its championships, and the same scoring seasons. Someone who retired or folded before scoring has a profile with no points and is listed as Obscure (greylinked), and someone still active has no end year. Junior and Super points will be shown apart once the Junior Series exists.
- **Leaderboards** are built from these records: season standings (drivers, garages, manufacturers and nations), course records for the fastest prelim run and race, and all-time tables (wins, titles, finals, points).
- **Car histories follow the car.** A car sold to another garage keeps its left-rear decals (its left quarter panel history) and its full record, so a famous chassis carries its story with it, and the sale price reflects it. The driver's right-rear decals go with the driver.

---

## Development Specification

Everything below turns the design above into buildable detail. Numbers marked **(tunable)** are starting values to be balanced in playtesting; they live in data files, not code.

## Scope and build order

The full design is large, so development is staged. Each milestone must be playable end to end before the next begins.

| Milestone | Goal | Includes | Excludes |
| --- | --- | --- | --- |
| M0 Foundations | Project runs, saves and loads | Vite + React + TS + Tailwind + Zustand scaffold, SQL.js database, migrations, seeded RNG, save/load, externalised text (`/locales/en.json`), the platform-services interface, engineering standards and CI (see "Engineering standards and tooling") | Any gameplay |
| M1 World generation | A believable 2031 field | Names, 96 garages, 313 drivers, 313 cars, numbers, contracts, calendar | UI beyond a debug viewer |
| M2 Prelim simulation | One round's prelims resolve | Course sectors, lap-time model with driver gear, 7-day running order, weather days, prelim and practice incidents, classification, points | Final race, economy |
| M3 Final race | A full 15-car final | Lap-by-lap sim, tyre life, mid-race incidents with pauses, overtakes, player calls, prize money, timing screens | Live map polish, drones |
| M4 Garage and economy | The management loop | Car purchase (dealers, used market, auction house, private negotiation), upgrades, legality, the negotiation system (drivers, garages, sponsors, manufacturers, suppliers), finances, repairs | Rivalries, media |
| M5 Full season (**vertical slice**) | Six rounds, off-season, rollover to 2032 | All 6 courses, fan counts, hometowns and residences, season end, awards, retirements and new entrants, records | 2036 expansion, Junior |
| M6 Depth | The garage as a business and its people | executives, supply contracts and the spot market, outages and facilities ("Garage operations"); the cap table, funding rounds, control and dividends ("Ownership and the cap table"); the financial ledger's yearly summaries per category and transactions list ("The financial ledger"); morale, relationship kinds, contacts, social events and the press ("People and relationships"); a full cap table for every garage, funding rounds, control, dividends, holdings and takeovers; computer garages run as businesses; the calendar and time controls ("Season calendar & Timeline") | The balance sheet, interviews, the other facilities and the other left-overs listed in [the M6 plan](M6_PLAN.md) |
| M7 Story and fog of war | The story layer, feedback, and what the player knows | The ghost record, crash highlights, rivalries, storyline engine and event cards, media headlines, drone events, live map; racing by the day (every prelim day and every final watched, raced and managed, see "Slice 3" in `docs/M7_PLAN.md`); scouting and fog of war, with scouts, a Head of Scouting and ranges that tighten into exact values ("Scouting and fog of war") | |
| M8 The living world and the 2036 expansion | The companies and people of the world come and go, then the era change | Manufacturers and models named at random with the same coming and going, more part suppliers and parts with three on offer, executives on the market offered to the player; mortality, old age, heirs and legacies; the Super Series rebrand, the 20-car final, the Junior Series and mandatory promotion; the mod loader and mod browser, achievements and cloud-save export and sync (see [the M8 plan](M8_PLAN.md)) | |
| M9 Modes and release | All career modes (three, and the planned Employed manager), polish, and the release of 0.5.0 (1.0.0 is declared separately) | Owner-driver, driver manager, the Employed manager mode, the rest of family and dynasty (partners, children, the family tree), listing garages on the exchange (open, publicly traded garages) with published accounts, credit ratings and loans from the financial ledger, tutorial, audio, Electron desktop builds, the hidden Founder's career, optional Steam module if the licence question allows | |

**MVP definition (M5):** a player in Garage owner mode can start a career, buy and upgrade a car, sign a driver, race six rounds, finish the season, and begin 2032 with all records saved.

**Releases and milestone branches.** Finishing M5 is the first release for players, **version 0.1.0**, published with a set of branding and social assets and the first entry in the changelog (a plain list of the game's features; from then on the changelog follows Keep a Changelog). Each later milestone ends in a release too (M6 0.2.0, M7 0.3.0, M8 0.4.0, M9 0.5.0). From M6 on, every milestone runs on its own branch (`feature/0.2.x` for M6, `feature/0.3.x` for M7, and so on), made from `main`, so `main` is always the latest release and the web build, which deploys from it, never shows players unfinished work; a release pull request merges the milestone branch into `main` and `main` is tagged. **1.0.0 is not tied to a milestone**: the project owner declares it when the game is feature complete, whatever number of releases that takes. Saves from an earlier version must keep loading. The steps, the branch rules, the changelog rules and the list of branding and social assets are in `docs/RELEASING.md`.

**Where M5 stands.** The first playable season is built: a Garage owner career from the title screen to the next season, with every system the MVP definition lists, plus supply contracts, daily life, season awards, the Almanac, the Registry and full results. A browser test plays a whole season (`e2e/season.spec.ts`). M5 was released as **0.1.0** on 2026-11-06, with the branding and social assets, a press kit (`docs/PRESS.md`) and the first changelog entry (see `docs/RELEASING.md`). Fixes after the release go out as 0.1.x patches.

**Where M6 stands.** Every slice of M6 is built and has had its beta (0.2.0-beta1 to beta6): records and first impressions, garage operations, the ledger, ownership, people and relationships, and the calendar. What is left is the release itself (the documentation pass, the version bump and the release pull request, see `docs/RELEASING.md`). The release site already runs on Cloudflare. What each slice left over for later is listed in [the M6 plan](M6_PLAN.md).

## Technical architecture

**Layers**

- **Data layer.** SQLite (SQL.js) is the single source of truth. The database file is persisted to IndexedDB. Content (courses, parts, car models, manufacturers, starting garages and drivers, name pools) ships as versioned JSON in `/data` and is loaded into the database when a new career starts. Mods use the same files and schemas (see "Modding").
- **Simulation layer.** Pure TypeScript with no React or browser imports, so it can be unit-tested in Node and run inside a Web Worker. Entry points (built): `generateWorld(seed)`, `simulateRoundPrelims`, `FinalRace` and the pure rules modules beside them; the database side of each (`playPrelims`, `playFinal`, `settleRound`, `endSeason`, `startNextSeason`) is in `src/db`. `docs/ARCHITECTURE.md` maps every module.
- **State layer.** Zustand stores hold UI state and a cached read-model of the current career. Stores never own game truth; they query the database through a repository module and refresh after each simulated step.
- **UI layer.** React + Tailwind. Screens are routed (see "Screens and flow").

**Rules**

- **Deterministic simulation.** Every career has a master seed. Each random draw uses a named stream (`prelim:2031:R3:day4`, `final:2031:R3`, `worldgen`) derived from the master seed, so a save replays identically and bugs can be reproduced.
- **Worker execution (planned).** Prelim days and finals will run in a Web Worker and post progress messages, so the UI never freezes while simulating 300+ entries. For now they run on the main thread, which takes a moment per round (`src/workers` does not exist yet).
- **Save slots.** Three manual slots plus an autosave taken at the start of each round week, before the final, and at season end. Saves carry a schema version; migrations run on load. **Version 0.3.0 broke compatibility on purpose** (it changed the season calendar, so a world made by an earlier version cannot carry on): the `.lcsave` container is format 2, a save in format 1 is refused with "Due to breaking changes, your previous saves are incompatible.", and the start screen shows that message with a button that downloads the old saves unchanged as a backup. Slots holding an old save are not counted as saves that can be loaded, and saving over one replaces it.
- **Externalised text.** The game is English-only, but no player-facing string is written in code. See "Localisation".
- **Data-driven balance.** All coefficients in the formulas below live in `/data/balance.json`.
- **Testing.** Unit tests for the Equalizer, points, tiebreaks, number clashes, border rules and formulas. Property tests that a generated world is always valid (unique numbers, no driver in two garages, every entry has a legal car). A headless "sim 10 seasons" script reports balance statistics.

**Folder layout (as built)**

```text
/data          reference data and balance (see docs/DATA_FILES.md)
/locales       en.json (all player-facing text)
/src/sim       pure rules: rng.ts, worldgen/, prelim/, final/, and one module a topic
/src/db        migrations/, and one module a topic that reads and writes the world
/src/state     career.store.ts, services.ts
/src/platform  PlatformServices, telemetry and consent
/src/ui        screens, shell/ (the panels), components
/src/i18n      the text lookup
/scripts       documentation, licence and release checks
/tools         Python helpers that build or measure data
/tests, /e2e   Vitest and Playwright tests
```

Planned, not yet present: `/mods` (installed mods), `/src/workers` (the simulation worker) and `/schemas` (published JSON Schemas for mod files).

## Licensing and distribution

The game is licensed under the **GNU General Public License, version 3 or (at the user's option) any later version** (SPDX `GPL-3.0-or-later`).

- **Scope.** All code and all first-party data, art, audio and text are GPL-3.0-or-later unless a file says otherwise. `LICENSE` holds the licence text, every source file carries an `SPDX-License-Identifier` header, and the repository follows the REUSE specification.
- **Dependencies and assets.** Only GPL-compatible licences are allowed: MIT, BSD, ISC, Apache-2.0, MPL-2.0, LGPL, CC0, CC BY and CC BY-SA 4.0 (one-way compatible), and SIL OFL fonts. Licences that are not compatible (non-commercial, no-derivatives, proprietary) are blocked by a licence check in CI. Third-party licences are listed in `CREDITS.md` and shown in-game. `flag-icons` is MIT, so it complies. The one exception is the Australian Aboriginal flag on the About screen: it is free to reproduce unaltered but not under an open licence, and it is shown unchanged because the design system requires it beside the Acknowledgement of Country (see "Branding and marketing").
- **Source.** The source is public. The About screen links to the exact source tag of the running build.
- **Not for mobile (built).** The game is made for a computer, not for phones or tablets. On a touch-only device (a coarse main pointer that cannot hover, which a laptop with a touch screen or an upright monitor does not have) a notice says so once, "Made for a computer", with a Continue anyway button; the choice is remembered in the browser (`src/ui/MobileNotice.tsx`, `src/ui/mobile.ts`). Panels are up to 1024 pixels wide, so they read on a 1080 by 1920 upright screen.
- **Feedback (built).** A Feedback button in the top bar (and on the About tab) opens the game's issue form on GitHub (`issues` in `data/links.json`) in a new tab, for bug reports, feature requests and anything else, with no data sent from the game. Players need a GitHub account; a way to give feedback without one is still to come.
- **About screen.** The About screen has three tabs. **About** describes the game in a few short paragraphs, shows the version and who makes it, a "Find us" list of the project owner's website, Ko-fi, Bluesky, Discord server and GitHub profile (the links are data in `data/links.json`, opened in a new tab), the licence with a link to the source code, and the trademark note. **Credits** shows `CREDITS.md`, the third-party assets and their licences. **Changelog** shows `CHANGELOG.md`. The two documents are read from the repository files themselves when the game is built, so the screen and the files never disagree, and every release's documentation pass keeps them current. The About screen is on the title screen (an About section under the new-career form) and in the in-game Menu panel. The link to the exact source tag and the series audience come with the first release.
- **Names and IP.** The game name "Last Combustion", its logo and the character Pyra Drake are trademarks and intellectual property of **Nexxus Drako Multimedia**. Nexxus also claims the two series administrators (Declan Marsh and Ingrid Halloran), the four commentators (Reece Calloway, Alistair Thorne, Kazumi Aikawa and José Antonio Carrera) and the dragon-blooded driver characters. No other character is claimed: Nexxus makes no copyright or trademark claim on anyone else. The GPL covers the software and content licensed under it, but it does not give anyone the right to use the name, the logo, Pyra Drake, the series administrators, the commentators or the dragon-blooded driver characters. Forks must use a different name and logo and may not present those characters as their own. `TRADEMARKS.md` states the policy (GPLv3 section 7 allows declining trademark rights). The copyright holder named in every SPDX header is Nexxus Drako Multimedia.
- **Mods must be GPL-compatible.** Mods are data files read at runtime, and their authors keep their copyright, but every mod must carry a GPL-compatible licence to be loaded or listed. See "Modding".
- **Easter egg.** The Founder's career check stores a hash of the normalised details, not the plain text, so browsing the source does not spoil it. This document is the only plain-text record.

**Steam.** The Steamworks SDK is proprietary, and its terms do not mix cleanly with GPL distribution of a combined work, so a Steam release is not planned. The owner has decided against it.

- The GPL builds never include Steamworks. Steam-specific code lives in a separate optional module behind the platform interface below.
- If a Steam release is pursued, it needs legal advice, and probably an additional permission under GPLv3 section 7 granted by every copyright holder. To keep that option open, contributors sign off their commits under the Developer Certificate of Origin and the project decides on a contributor agreement before accepting large outside contributions.

**Distribution channels (initial):** the web build, GitHub Releases (Windows, macOS, Linux), itch.io and Flathub.

## Platform services

Anything that depends on a store or platform sits behind one interface, so the game works fully without Steam.

| Service | Local / web / GPL build (default) | Steam build (optional) |
| --- | --- | --- |
| Achievements | Local list stored in the profile | Steam achievements |
| Cloud saves | Export and import `.lcsave` files, plus an optional auto-sync folder the player chooses (works with any sync tool) | Steam Cloud |
| Mod distribution | Local `mods/` folder plus a mod index (see "Modding") | Steam Workshop |
| Identity | Local profile name | Steam profile |

Implementations: `LocalPlatform` (default), `WebPlatform`, and `SteamPlatform` (optional, separate package, not part of the GPL release).

## Engineering standards and tooling

The project follows common industry practice from the first commit (milestone M0).

**Versioning and changelog**

- **Semantic Versioning 2.0.0** for releases: `MAJOR.MINOR.PATCH`. Before 1.0 the minor number counts the releases that follow the milestones from M5 (M5 is `0.1.0`), and `1.0.0` is the first full release, which the project owner declares when the game is feature complete (not at a fixed milestone). Pre-releases use `-alpha.N`, `-beta.N` and `-rc.N`. Release tags are `vX.Y.Z`.
- **Changelog.** `CHANGELOG.md` follows *Keep a Changelog 1.1.0* (Added, Changed, Deprecated, Removed, Fixed, Security), and begins with the first release (`0.1.0`), a simple list of the game's features. Later releases list their changes under the usual headings, written at release time (from Conventional Commits and by hand where needed).
- **Separate versions.** The save schema has an integer version with migrations, the data/mod schema has its own version, and `mod.json` states a SemVer range of supported game versions. Breaking changes to the mod format need a major release and a migration note.
- **Releases.** Publishing a tag creates a GitHub Release with notes from the changelog and attaches the web build and the desktop builds with checksums.

**Source control**

- Trunk-based development: short-lived branches and pull requests into a protected `main`; squash merges; required checks and review; `CODEOWNERS`.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`, with `!` for breaking changes), enforced by commitlint. Commits are signed off (DCO).

**Code quality**

- TypeScript in strict mode, ESLint (typescript-eslint, react-hooks, jsx-a11y), Prettier and EditorConfig.
- Husky and lint-staged for fast pre-commit checks.
- Node version pinned in `.nvmrc`, pnpm with a committed lockfile.
- Vitest for unit tests (simulation coverage target 90%), fast-check for property tests and Playwright for end-to-end tests (all in use); React Testing Library for components and axe for accessibility checks are planned.
- Accessibility target: WCAG 2.1 AA. Performance budgets: a prelim day of 300+ entries simulates in under 2 seconds in the worker, and the web bundle stays under an agreed size.
- No accounts, no server of our own and no network calls other than optional mod downloads and the web build's telemetry (see "Telemetry"). Telemetry exists only on the web build hosted on Cloudflare (`lc.nexxusdrako.au`): **GameAnalytics** is the primary tool the **Google tag** (Google Analytics) the secondary one, and **Better Stack's** browser script a third. Each is built in only when its keys are set (build secrets on the Cloudflare Worker, `VITE_GA_GAME_KEY` and `VITE_GA_SECRET_KEY` for GameAnalytics, `VITE_GTAG_ID` for Google and `VITE_BETTERSTACK_TOKEN` and `VITE_SENTRY_DSN` for Better Stack, never kept in the repository) and runs only if the visitor opts in (turning a tool off stops it and removes the Google cookies, and a "Cookie settings" button reopens the choice). Local, test and desktop (Electron and Steam) builds carry no telemetry.

**GitHub Actions workflows**

| Workflow | Trigger | Purpose | Status |
| --- | --- | --- | --- |
| `ci.yml` | Pull request, push to `main` | Install, format check, lint, typecheck, unit and property tests, build, licence check, REUSE lint | Built |
| `e2e.yml` | Pull request | Playwright end-to-end tests (accessibility checks with axe are planned) | Built |
| `codeql.yml` | Pull request, push, weekly | Code scanning | Built |
| `dependency-review.yml` | Pull request | Blocks vulnerable or GPL-incompatible new dependencies | Built |
| `docs.yml` | Pull request | Markdown lint, writing style (`pnpm docs:style`) and the facts in the documents (`pnpm docs:check`: links, paths, commands, data files). API docs are planned | Built |
| `release.yml` | Tag push `v*` | Runs the tests and build, zips the web build with checksums, and creates the GitHub Release with the changelog section as notes. Electron builds for Windows, macOS and Linux are planned | Built (web only) |
| `balance.yml` | Nightly, manual | Runs the headless multi-season sim and fails if balance statistics drift beyond set limits | Planned |

Dependabot (or Renovate) keeps npm packages and GitHub Actions up to date, with actions pinned to versions or commit hashes.

**Documentation**

- `README.md` (what it is, how to build and run, licence), `CONTRIBUTING.md`, `SECURITY.md`, issue and pull request templates.
- `docs/GAME_DESIGN_DOCUMENT.md` (this document), `docs/HOW_TO_PLAY.md`, `docs/ARCHITECTURE.md`, `docs/DATA_FILES.md`, `docs/RELEASING.md`, architecture decision records in `docs/adr/` (MADR format), all built. A modding guide in `docs/modding/` and published JSON Schemas for all mod files in `schemas/` are planned. `pnpm docs:check` keeps the documents honest against the code and data.
- TypeDoc API documentation for the simulation layer is planned. User-facing text lives in `/locales`.

**Definition of done:** the change has tests, passes every required check, updates the docs where behaviour changes, introduces no hard-coded strings and no incompatible licences.

## Telemetry

The web build can count how the game is used, to balance it and to find what breaks. It is anonymous, optional and off everywhere else.

- **Tools.** **GameAnalytics** is the primary telemetry tool, through its open-source JavaScript SDK (MIT, loaded as a separate chunk only after consent). The **Google tag** (Google Analytics) is the secondary tool and gets the same events in a simpler shape. **Better Stack's** browser script (`src/platform/betterstack.ts`) is loaded under the same consent: it is the vendor's own snippet written as code, started for the production environment, and it receives no events from `track()`. Better Stack also takes **error reports** through the Sentry SDK for React (`src/platform/errortracking.ts`), a chunk of its own fetched only after consent: it reports uncaught errors and unhandled rejections, with the game's version as the release, and nothing else (no traces, no breadcrumbs, no request details, no user). The first two sit behind one `track()` function (`src/platform/telemetry.ts`) and one list of sinks, so a third tool, or dropping one, is a small change.
- **Consent and builds.** **Telemetry is opt-in, tool by tool.** On the hosted web build, when it has at least one tool's keys, a **Cookie settings** popup opens on the first visit and nothing optional runs until the visitor accepts it. It lists what is **Required** (saving the career in the browser: nothing leaves the device, always on) and what is **Optional** (Google Analytics, which sets the `_ga` cookies, kept on the game's own hostname for up to 13 months, with Google's advertising features off; GameAnalytics, which sets none; and Better Stack with its error reports), with only the required item ticked (and locked) and every optional tool free to tick. It has three answers: **Accept All** (every tool) and **Reject Non-Essential** (none), which ignore the ticks and are equally prominent (the same size, both solid red with white text), and between them **Save My Choices**, bordered, which saves exactly what is ticked. Ticking a box alone loads and saves nothing, and Escape does not close the first-visit popup. A "Cookie settings" button reopens the popup at any time, showing the saved ticks, with **Accept** (saves the ticks) and **Cancel** (changes nothing). The choice is saved per tool and respected on every later visit (nothing loads, because the tools are started by the game's own code, never from the page's markup); an older single yes or no is carried over to every tool. Turning a tool off stops GameAnalytics (event submission is switched off), Google (the cookies are removed from the hostname and from its parent domains, where versions up to 0.3.1 put them) and error reports, and Better Stack's script cannot be unloaded once it is running, so turning it off after it has loaded takes effect the next time the game is opened. (The choice is `ConsentChoice` in `src/platform/analytics.ts` and `effectiveChoice` in `src/platform/consent.ts`: the saved choice, or every optional tool off when there is none.) The keys are build-time values taken from build secrets on the Cloudflare Worker: `VITE_GA_GAME_KEY` and `VITE_GA_SECRET_KEY` (GameAnalytics) `VITE_GTAG_ID` (Google) and `VITE_BETTERSTACK_TOKEN` and `VITE_SENTRY_DSN` (Better Stack). A build that is not of `main` has them removed (`vite.telemetry.ts`), so a preview collects nothing. They are never committed. A browser SDK has to ship its keys in the page, which is how GameAnalytics web games work, so the secret key identifies the game and is not a password. Local, test and desktop builds have none.
- **What is sent.** Categories, counts and amounts only: which panels and tabs are opened, which actions are taken (and how an offer ended), when a career, season or round starts and completes, how money moves, and errors the game raised. **Never** sent: owner, garage, driver or sponsor names, anything typed by the player, save contents, or the career seed. GameAnalytics assigns its own anonymous user id; the game does not set one.
- **Events.**

| Kind | GameAnalytics | Google tag | What it reports |
| --- | --- | --- | --- |
| Design | design event, id of up to five `:` parts of at most 32 characters | `lc_design` (`event_id`, `value`) | `Panel:Open:<panel>`, `Panel:Tab:<panel>:<tab>`, `Action:<action>` for store actions, and the detail events listed below |
| Progression | progression event | `lc_progression` (`status`, `path`) | `Career`, then `Season/Y<year>` and `Season/Y<year>/R<round>` with Start and Complete |
| Money | resource event: currency `Dollars`, item type one of the ledger categories (letters only, 17 of the 20 allowed) | `lc_resource` (`flow`, `item_type`, `value`) | a source or sink per ledger category whenever the player's garage gains or spends money |
| Error | error event | `lc_error` (`severity`, `message`) | the message of an error the game showed, on one line, at most 100 characters, long numbers hidden |

- **Detail events.** All are design events. Every part is a fixed category; the value, where there is one, is an amount or a count.

| Id | Value | Sent when |
| --- | --- | --- |
| `Driver:Offer:<outcome>`, `Sponsor:Offer:<outcome>` | the amount asked | an offer is made |
| `Executive:Offer:<role>:<outcome>`, `Supply:Offer:<category>:<outcome>` | the salary or discount asked | an offer is made |
| `Executive:MarketTalks:<role>` | none | talks open with someone from the job market |
| `Executive:Hired:<Agency or Market>:<role>` | the salary | an executive accepts |
| `Car:Buy:<Dealer or Used>:<car tier>` | the price | a car is bought (auction wins are not counted here) |
| `Car:Restore` | how many restorations the car has had | a car is restored |
| `Part:Fit:<category>:<maker tier>` | the price | a part is fitted |
| `World:Breaks:<company kind>` | how many left the series | a new season starts |
| `Registry:Open:<page kind>` | none | a Registry page or a round's results are opened |
| `Social:Converse:<contact type or new>:<manner>` | none | a conversation is held |
| `Setting:WatchRaces:<On or Off>`, `Setting:StopEveryDay:<On or Off>` | none | a race setting is switched |
| `Rivalry:Live`, `Story:Live`, `Crash:Highlights` | a count | a final has been run |

- **Limits.** GameAnalytics asks for at most 500 events per player a day, 15,000 different design ids a day and 10 error events a launch (the game stops sending it errors after the tenth). Report decisions the player makes, not things that happen every tick. See its [event limits](https://docs.gameanalytics.com/event-tracking-and-integrations/data-retention-and-limits/event-tracking-and-cardinality-limits/) and [event types](https://docs.gameanalytics.com/event-tracking-and-integrations/sdks-and-collection-api/api/event-types/).
- **What GameAnalytics adds.** The SDK puts its anonymous user id, a session id and number, the time, the game's version, and the browser, operating system, device and connection type on everything it sends, and marks when a session starts and ends (so how long it lasted). It keeps the id, the session number and its queue of unsent events in local storage under keys starting `GA::`, and sets no cookies. Withdrawing consent stops it at once, even while the SDK is still being fetched or is waiting for its first answer. What is already in local storage stays there: nothing is read or sent from it while GameAnalytics is off, and unsent events from before the withdrawal go out if the visitor accepts again.
- **Rules for new events.** Report an action with `trackDesign` or `track` in the store (the store is where every game action passes), never with a name or free text in the id or value, and keep the set of ids small (GameAnalytics blocks games that send too many different ones, and Google limits distinct event names, which is why the Google tag uses four). Item types and currencies are listed up front in `src/platform/telemetry.ts`.
- **Not built yet.** Custom dimensions (for example difficulty or mode), remote configuration and A/B tests, and telemetry in the desktop and Steam builds (which, if ever added, would be a separate decision).

## Course outlines

Each course has a saved outline that drives the track map, the live map and the timing view.

- **Format.** `data/courses/outlines.json` holds one entry per course: `viewBox`, an SVG `path`, and `points` as `[x, y, km]` where `km` is the cumulative distance along the lap. Coordinates are a flattened, simplified plan (not latitude and longitude), scaled to fit a 1000-unit box.
- **Use.** Sector boundaries are stored as `start_km` on each sector and found on the outline by distance. Car positions, gaps, drone markers and overtaking spots use the same distance, so the live map and the timing screens always agree.
- **Built so far (M7).** The Calendar panel has a Course map: the saved outline drawn as a road (`src/sim/courses/map.ts`, `pointAtKm` finds a distance along the lap on it), a ring on each overtaking spot, and a coloured mark where each crash, spin, mistake, wildlife encounter, mechanical failure and contact of the chosen round's prelims and final happened, read from the event log's `km` (at most 60 marks in lap order, thinned out evenly along the lap when there are more, with the first and the last kept), and a key under the map names each kind with how many there are. It is a still picture of a round that has been run: moving cars, drone markers and the timing screens wait for the race screens of slice 3 (see `docs/M7_PLAN.md`).
- **Closed loops.** Every outline is a closed loop, and the first point is the start/finish line.
- **Source and attribution.** Outlines are generated from OpenStreetMap road data and carry the attribution "Route geometry © OpenStreetMap contributors, ODbL 1.0", shown in the credits. Only the simplified outline is stored in the repository, not the raw map data, so the file is a derived map-style work rather than a copy of the database. This is on the legal review list.
- **Regeneration.** `tools/routes/measure_routes.py` rebuilds the outlines and lap lengths from `tools/routes/routes.json`, and a mod track supplies its own outline in the same format.

## Data model

Core tables (SQLite). The schema version is stored in SQLite's `user_version`, not in a table. Every table has an integer primary key `id`; foreign keys are named `<table>_id`. Dates are ISO strings in game time.

| Table | Key fields |
| --- | --- |
| `career` | mode, character_id, master_seed, start_year, game_date, player_garage_id, player_driver_id (nullable), difficulty, founder_career (bool) |
| `character` | career_id, kind (`owner` / `driver` / `owner_driver`), name, gender, birth_date, hometown_place_id, residence_place_id, personal_cash, start_date, end_date, end_reason (`death` / `retired` / `became_owner` / `founded_garage` / `bankrupt` / `abandoned`), predecessor_id |
| `series_official` | name, role (`technical` / `interpersonal` / `chair`), residence_place_id |
| `career_mod` | career_id, mod_id, version, load_order |
| `standing_snapshot` | season_id, series, table_kind (`driver` / `garage` / `manufacturer` / `driver_nation` / `garage_nation`), subject_id, after_round, points, position |
| `season` | year, era (`original` / `super`), final_size, series_fans, buzz, status |
| `place` | name, region, country (ISO code), latitude, longitude |
| `flag_fans` | flag (ISO code), season_id, fans |
| `fan_log` | subject_type, subject_id, date, delta, reason |
| `round` | season_id, number, course_id, practice_start, prelim_start, final_date, status, weather_log (JSON per day) |
| `course` | name, state, shape (always `loop`), lap_km, final_laps, road_type, altitude_m, night (bool), outline (JSON: viewBox, path, points with cumulative km) |
| `sector` | course_id, sector_order, surface (always `sealed`), start_km, length_m, corner_density, straight_m, elevation_change_m, width_m, overtake_spot (bool), ref_seconds |
| `commentator` | stable_id, name, flag, hometown_place_id, background, role, focus (JSON), voice |
| `gear_supplier` | stable_id, name, home_country |
| `gear_item` | stable_id, name, slot, tier, supplier_id (nullable), price, stats (JSON) |
| `driver_gear` | driver_id, item_id |
| `flag_history` | subject_type (`driver` / `car` / `garage`), subject_id, season_id, flag (ISO code) |
| `garage` | name, home_state, base_place_id, fans, flag, primary_colour, secondary_colour, prestige, cash, founded_year, is_player, ai_profile |
| `driver` | name, gender, birth_date, nationality, flag, hometown_place_id, residence_place_id, fans, stats (columns for each stat), potential, fame, reputation, gold_border_year, silver_border_year, retired_year, earnings |
| `driver_road_affinity` | driver_id, road_type, rating |
| `contract` | driver_id, garage_id, start_year, end_year, salary, role (`lead` / `development`), release_fee, garage_prize_share |
| `manufacturer` | stable_id, name, home_country, type (`hypercar` / `supercar` / `sports` / `jdm` / `domestic` / `other`), character, next_refresh_year |
| `car_model` | manufacturer_id, stable_id, name, tier, base_kerb_kg, max_tyre_mm, base_ps, layout, price_new, generation, introduced_year, retired_year (nullable), predecessor_id (nullable) |
| `car` | car_model_id, chassis_no, model_year, flag, fans, garage_id, road_km, race_km, wear, kerb_kg_current, tyre_width_mm |
| `part` | supplier_id, category, name, price, delta_ps, delta_kg, delta_grip, delta_handling, delta_reliability, legality_cost |
| `car_part` | car_id, part_id, installed_date, wear |
| `entry` | season_id, garage_id, driver_id, car_id, race_number, series (`main` / `junior`), fee_paid |
| `result` | round_id, entry_id, run_day, run_slot, prelim_time_ms, prelim_pos, final_pos, final_time_ms, points, prize, pole, dnf_reason, tyre_pct_at_flag |
| `event_log` | round_id, scope (`practice` / `prelim` / `final` / `event` / `season`), timestamp, km (distance along the lap, nullable), type (incident, flag, crash, highlight, penalty, overtake, rivalry, story), entries involved, payload JSON |
| `rivalry` | kind (`driver` / `garage` / `manufacturer` / `flag`), party_a_id, party_b_id, heat, level, started, last_event, ended (nullable) |
| `storyline` | template, rivalry_id, driver_a, driver_b (the lower id first), started_round_id, step (beats played), status (`open` / `complete` / `ended`), highlighted, ended_round_id; one for each template and rivalry |
| `storyline_beat` | storyline_id, step, beat, round_id, event_log_id; one for each step of a storyline |
| `event_card` | storyline_id, beat, driver_id (one of the player's), round_id, status (`pending` / `answered` / `expired`), choice (nullable); one for each beat and driver |
| `sponsor`, `sponsor_deal` | tier, min_prestige, base_fee, bonuses; garage_id, years, targets |
| `supplier`, `supplier_deal` | brand, categories, discount, contingency; garage_id, car_id |
| `trophy` | owner_type (`driver` / `car`), owner_id, kind (`win` / `title`), series, round_id / season_id |
| `car_ownership` | car_id, garage_id, from_date, to_date (nullable), price, route (`new` / `used` / `auction` / `private`) |
| `auction` | opens, closes, kind (`weekly` / `festival`), location |
| `auction_lot` | auction_id, car_id, seller_garage_id, reserve, final_price (nullable), buyer_garage_id (nullable), status |
| `auction_bid` | lot_id, bidder_garage_id, amount, placed_at |
| `negotiation` | window_kind, party_a_type, party_a_id, party_b_type, party_b_id, kind, status, patience_left |
| `offer` | negotiation_id, round_no, from_side, terms (JSON), value, outcome |
| `relationship` | party_a_type, party_a_id, party_b_type, party_b_id, score |
| `ledger` | garage_id, date, category, amount, note |
| `staff` | garage_id, role (`mechanic`), name, skill, wage_per_week, hired_on, left_on (built) |
| `executive` | garage_id, person_id, role, skill, salary, start_year, end_year, bonus, options |
| `supplier`, `supply_contract`, `market_price` | category, region, tier, reliability, price_index; garage_id, terms, start and end; category, season, round, index |
| `facility` | garage_id, kind, level, built_on |
| `share_class`, `shareholding`, `share_event`, `valuation`, `board_member` | garage_id, class, holder, shares, price; issues, transfers, dividends, listings; date, value; director and seat (see "Ownership and the cap table") |
| `person`, `relationship_kind`, `contact`, `conversation`, `journalist`, `family_link` | the unified record of everyone in the paddock and the ties between them (see "People and relationships") |
| `headline` | date, text, driver_id / garage_id (nullable) |
| `ghost_choice` | round_id, entry_id, mode (`easy` / `hard`), ghost_driver_id (Hard only), ghost_time_ms, own_time_ms, beaten (Hard only), settled; one for each round and entry |
| `news` | round_id, kind (`winner` / `crash` / `rivalry` / `story`), driver_id, other_driver_id (nullable), detail, ref_id, journalist_id, date; one for each round, kind, thing and detail |

Records described in "Records and history" are all derivable from these tables; nothing is deleted when a driver retires or a garage folds.

## Starting conditions (proposed, tunable)

| Item | Garage owner | Owner-driver | Driver manager |
| --- | --- | --- | --- |
| Cash | $250,000 | $200,000 | $60,000 |
| Garage | 1 entry-capable garage, 2 mechanics (in the game today there are none at the start: they are hired in the Staff panel) | Just the player: no hired driver or staff, and the player does basic maintenance | None; contracted to a garage |
| Car | One cheap road car (player picks from 3 starters) | Exactly one car, the player's own starter | Same, owned personally |
| Driver | One unknown driver (player picks from 5 offered) | The player's own driver, built at creation | The player's driver |
| Prestige | 1 (of 100) | 1 | n/a |
| Race number | Numbers 1 to 40 go to last season's ranking and a ranked driver cannot decline theirs; otherwise an open number from 41 up. A driver withdrawn from an entry and seated again keeps their ranked number | Same | Same |
| Sponsor | None; first small offer in week 1 | Same | None |

**A hard start (built).** The starting offers are poor on purpose, so that a good driver and a good car are earned. The three starter cars are brand-new Starter-tier cars (this year's model year, no kilometres, no wear), and the five prospects are rookies aged 18 to 24 with a mean pace of 32 against a field mean of 45 (`economy.starter` in `data/balance.json`), so the best of the five usually lands near the field's median. The numbers are tunable. Better drivers and cars come from the free agents, the dealers, the used market and the auction house, and from training.

**Character creation by mode**

| Mode | Who is created | Age at the start |
| --- | --- | --- |
| Garage owner | The owner: name, gender, date of birth, plus the garage name, flag and two livery colours. The owner does not race | 18 to 50 |
| Owner-driver | One person who is both owner and driver: the owner details above plus the driver details below | 18 to 30 |
| Driver manager | The driver only: name, gender, flag, number and the driver details below | Always 18 (the date of birth is set automatically) |

**Driver details (Owner-driver and Driver manager).** Spend 100 points across Pace, Consistency, Racecraft, Tyre management, Composure and Wet skill (min 20, max 60 each at start). Pick a hometown and a residence (see "Driver origins"), a home road type (+10 affinity), a name, gender, flag and race number. Potential is hidden. In Garage owner mode the first hired driver is chosen from the 5 offered.

**Owner-driver growth.** The Owner-driver starts solo with one car and one entry, which is the player. The first hired mechanic, second car and second driver are unlocked by earnings and prestige, in the same way as in Garage owner mode.

**Difficulty presets** change only starting cash, sponsor generosity, repair costs and AI aggression: Relaxed (+50% cash), Standard, Hard (-30% cash, +25% costs).

## Hidden Founder's career (Easter egg)

A player can play as Pyra Drake by entering her exact details in Garage owner or Owner-driver setup. Nothing in the game, tutorial, store page or marketing mentions it.

**Unlock details.** All of these must match at once:

| Field | Value |
| --- | --- |
| Mode | Garage owner or Owner-driver |
| Name | Pyra Drake |
| Gender | Female |
| Date of birth | 31 March 1996 |
| Race number | 313 |
| Garage name | Drake Motorsports |
| Driver flag | Australia (`AU`), Owner-driver only |
| Garage flag | Australia (`AU`) |
| Livery colours | Primary `#7f0000`, secondary `#ffd900` |

Driver mode is not available for the unlock: the Driver manager's driver always starts at 18, and Pyra is 35 in 2031.

**How it behaves**

- **No hints.** The setup screen treats every field normally. Number 313 and an age of 35 are rejected as usual when the rest does not match, with the standard messages. The Founder's career starts only when the player confirms and every field for the chosen mode matches. Name and garage match ignoring case and surrounding spaces.
- **Overrides.** The #313 reservation is lifted for this career only. In Owner-driver mode the 18–30 age rule is lifted too, since she is 35 in 2031. In Garage owner mode her age already fits the 18–50 range, and the rule needs no override. In this world #313 belongs to the player and the NPC founder is replaced, so there is never a second Pyra Drake.
- **Starting package (proposed, tunable).** Her Homura Shinku R-7 is the garage's one car. She has about 60,000 fans (fame about 47, the biggest name in a small series), Drake Motorsports about 24,000 and the R-7 about 16,000. Her hometown is Healesville and her residence is Brisbane, set automatically (they are not part of the unlock). Drake Motorsports is based in Brisbane. They are unrelated to Pyra. Cash, staff and sponsors are the normal start for the mode, so the rise from nothing is still earned.
  - **Owner-driver.** She is the driver, with elite preset stats (Pace 90, Consistency 85, Racecraft 85, Tyre management 85, Composure 85, Wet skill 80, all road affinities 80), and races as #313.
  - **Garage owner.** She is the owner and does not race, matching her role as chairwoman. The garage's first entry carries #313 and a driver chosen from the 5 offered.
- **Timeline.** She is 35 in 2031, 40 in 2036 and ages and retires like any driver.
- **Ghost record.** The founder's demo runs still exist as the #313 ghost option, so the player can race against her demo laps.
- **Achievements.** All achievements are disabled in the Founder's career. Starting it unlocks one hidden achievement of its own, "Founder's Birthday", once per account.
- **Ultimate Vyktory (hidden code, proposed).** On the same setup screen where the Founder's details are entered, the player can also enter the sequence up, up, down, down, left, right, left, right with the keyboard, a gamepad or the on-screen arrows. It counts only if the Founder's career then starts (every field matching, as above); on any other setup it does nothing and gives no feedback. If it counts:
  - The game logo is replaced by the Vyktory flag, on the title screen and in the interface, for that save.
  - In 2036 (the year of Pyra's 40th birthday) the world changes that normally happen at a random time or not at all are all forced at once: the United Kingdom splits fully (England, Scotland, Wales and Northern Ireland race separately and Ireland reunifies), the Basque Country, Catalonia, Galicia and the Canary Islands become independent, and Australia is renamed the Commonwealth of Vyktory with the Vyktory flag (the normal 1 in 31,031,996 roll is skipped). They happen in the 2035-36 off-season with the usual headlines and commentary, including the fourth-wall line.
  - It unlocks one more hidden achievement, "Ultimate Vyktory", once per account. This is the one exception to the Founder's career having no other achievements, and it is not shown anywhere until earned.
  - The save records that the code was used (`ultimate_vyktory`), so its world is outside the normal story. The sequence is stored hashed with the other unlock data and is not mentioned in any player-facing text. Open question: the classic Konami code ends with B and A, and the sequence here is the eight directions as specified; whether to add B and A is for Nexxus to decide.
- **Canon.** The save is marked `founder_career` and is outside the main story (in the standard world, Pyra Drake does not race main events). It is stored and displayed like any other save.

## Modding

The game is data-driven, so mods are packages of the same JSON and SVG files the base game uses, with no scripting.

**What can be modded**

| Area | What a mod can change or add |
| --- | --- |
| Starting garages | Garage names, flags, colours, prestige, home states and which entries they start with |
| Drivers | Names, flags, ages, stats, potential, numbers and starting contracts |
| Name lists | Driver first and last names (by nationality) and garage name pools |
| Manufacturers | New or replacement manufacturers, with home country, type and character |
| Cars | New or replacement car models: kerb weight, power, drivetrain, price tier, body-shape SVG and livery slots |
| Tracks | New or replacement courses: route, outline for the map, sectors, road type, climate profile |
| Parts | New or replacement parts and their stats, prices and legality ratings |
| Sponsors | New or replacement sponsors, their tiers, fees, targets and personalities |
| Suppliers | New or replacement suppliers, categories, discounts and contingency terms |
| Balance data | Coefficients in `balance.json`, such as the cost baseline and formula weights |

**Package format.** A mod is a folder with `mod.json` (id, name, version, author, supported game versions, dependencies, load-order hint, list of the areas it touches), `data/` for the JSON files, `art/` for SVGs and `text/en.json` for any new text keys.

**Rules**

- **Stable IDs.** Everything a mod adds has a stable ID with the mod's prefix. Replacing a base item uses the base item's ID.
- **Load order.** Mods load in order and the last to change an item wins. A conflict report names every override.
- **Validation.** On load, each mod's files are checked against the schemas and rules, and invalid mods are rejected with an explanation: unique IDs and numbers, legal Equalizer values, closed-loop course with a lap length between 10 and 80 km, every sector sealed (a course with any unsealed surface is rejected), sector sums, flags that exist, name lists that are not empty, no use of the reserved #313.
- **Balance mods.** A mod that changes balance data is labelled in the save, its records are kept apart from default-world records, and achievements are disabled for that career.
- **Safety.** Data only: no code, and SVGs are sanitised to remove scripts and external references.
- **World generation with mods.** A starting garage or driver mod supplies part of the field and world generation fills the rest to 96 garages and 313 drivers, unless the mod declares a full replacement of the starting field.
- **Calendar with mods.** A track mod can replace any of the six rounds at career creation. A course's final laps are calculated automatically so the final is at least 300 km. Lap length must be between 10 and 80 km.
- **Saves.** A career records the mods used, with their versions, and mods are fixed when the career is created. A missing or changed mod warns before loading. Modded careers are labelled, and their records are not mixed into default-world records.
- **Distribution.** Mods go in a local `mods/` folder (or are imported in the web build). A mod index, a public repository of mod listings with download links, feeds an in-game mod browser. If a Steam release goes ahead, Steam Workshop is added as a second source through the optional Steam module.
- **Mod licence (mandatory).** `mod.json` must declare a `license` as an SPDX identifier, and the mod folder must include the licence text. Only GPL-compatible licences are accepted: GPL-3.0-or-later, GPL-3.0-only, AGPL-3.0, LGPL-3.0, MIT, BSD-2-Clause, BSD-3-Clause, ISC, Apache-2.0, MPL-2.0, Unlicense, CC0-1.0, CC-BY-4.0 and CC-BY-SA-4.0 (and OFL-1.1 for fonts). A mod with a missing, unknown or incompatible licence (including non-commercial, no-derivatives or "all rights reserved") is rejected by the loader and the mod index. All art, audio and fonts inside a mod must also be GPL-compatible, and the licence is shown in the mod manager.
- **Names in mods.** A mod may say it is made "for Last Combustion" or "compatible with Last Combustion" but may not use the logo, imply it is official, or use the Pyra Drake character without permission (see `TRADEMARKS.md`).
- **Hosting policy.** Wherever we host mods or the index, we follow the standard DMCA takedown procedure, and we claim no responsibility for modifications that private players make or apply.

## Achievements and cloud saves

- **Achievements.** Achievements are enabled (Steam achievements in a Steam build, otherwise a local list), awarded for milestones such as first points, first final, gold border, first win, a season title, a Garage, Manufacturer or nations title, a Hall of Fame entry, a 10-season career and a rivalry. They are tracked from the event log. They are disabled in careers that use balance-changing mods, and in the Founder's career.
- **Founder's career.** All achievements are disabled for that save. Starting it unlocks one secret achievement, "Founder's Birthday", and nothing else.
- **Cloud saves.** Enabled through the platform interface (Steam Cloud in a Steam build, otherwise export/import and an optional auto-sync folder). Each save is one `.lcsave` file containing the database, its schema version, the mod list and a preview. On a sync conflict the newer file wins and the older one is kept as a backup copy that the player can restore. The web build stores saves in the browser and can export and import `.lcsave` files.

## Arc numbers

Four numbers run through the game as a quiet signature: **31**, **96**, **313** and **31396** (313 and 96 written together). The game calls them **arc numbers** and never explains them, and they are never spelled out in the interface beyond that name.

- **Where they already sit.** 31 is the number of scoring positions and Pyra Drake's birthday date (31 March), 96 is the number of starting garages and of launch car models, and 313 is the reserved race number, the size of the starting field and the Junior Series power cap in kilowatts. Nothing about this is highlighted in the game.
- **Achievements.** A small group of achievements is built on them. Each is called an "arc" achievement, its text mentions only "an arc number", and the number appears only as a hidden threshold or progress counter.

| Achievement | What it asks for |
| --- | --- |
| Last of the Points | Finish in 31st place, the final scoring position, in any prelim |
| Ghost of the Founder | Beat Pyra Drake's #313 ghost in a prelim on Hard |
| A Full Field | Score 96 Garage Championship points in one season |
| Arc Complete | Reach 31,396 fans with a driver |

- **Rare touches.** Some cosmetic events, such as a drone saluting a driver or a special line in the commentary, fire at odds of 1 in 31,396 per lap and are drawn from the seeded random streams, so they are repeatable.
- **Tone.** Players are never told these are the designer's favourite numbers. Keep mentions in the game, store text and marketing to the term "arc numbers". This document and the code may name the numbers.
- **Interaction with other rules.** Arc achievements follow the normal achievement rules (disabled in the Founder's career and in careers using balance-changing mods).

## Localisation

The game is English-only at launch, but all text is externalised so translation can be added later.

- **No hard-coded strings.** All player-facing text lives in `/locales/en.json` under stable keys (for example `garage.hub.title`). A lint rule fails the build on hard-coded text in UI code.
- **Messages, not concatenation.** Messages use ICU MessageFormat for plurals, gender and variables. Sentences are never built by joining fragments.
- **Formats.** Dates, numbers, currency and units come from `Intl` formatters, never hand-built strings.
- **Generated text.** Headlines and commentary are templates (key plus parameters), not finished sentences.
- **Names are data.** Name lists and place names are data files, not translatable text.
- **Mods.** A mod supplies its own text keys in `text/en.json`.

## Cost baseline (proposed, tunable, AUD)

| Item | Cost |
| --- | --- |
| Entry fee per entry per round | $2,200 (top-31 finishers get free tyres, but still pay the fee) |
| Racing tyre set (non-top-31) | $1,500 per set; practice sets $300 |
| Starter road car, used | $12,000–$35,000 |
| Mid-tier car (JDM, sports), used | $40,000–$120,000 |
| Premium supercar, used | $120,000–$400,000 |
| Elite supercar, used | $400,000–$2,000,000 |
| Hypercar | $2,000,000+ (see price tiers) |
| Part price range | $400 (filter, pads) to $60,000 (turbo kit / engine build) |
| Full chassis restoration | The car's new price, a quarter more for each earlier restoration (1.0, 1.25, 1.5 times and so on) |
| Mechanic wage | $300 plus $4 a skill point per week (about $500 for a middling mechanic), paid a round at a time |
| Executive salary | $40,000 plus $1,200 a skill point per year (about $100,000 for a middling executive) |
| Electricity | $300 per entry per round at the market rate (taken from the servicing bill) |
| Water | $120 per entry per round at the market rate (taken from the servicing bill) |
| Race fuel | $800 per entry per round at the market rate (taken from the entry fee, which falls to $2,200) |
| Travel fuel | $1.00 per km from the garage's base to the venue (road fuel at the market rate) |
| Logistics | $2,000 plus $750 per extra entry (the base trip and each extra entry's haulage); accommodation is not modelled yet |
| Servicing | $780 per round per entry at Starter tier (see supercar upkeep); with electricity and water, $1,200 as before |
| Driver salary, unknown | $0–$20,000 per season (often paid in sponsor product) |
| Driver salary, gold border | $60,000–$400,000 per season; champions higher |
| Small title sponsor | $30,000–$80,000 per season |
| Delivery driving | $167 per day on the 162 non-event days a season (the same as $250 on 108), per entered car, times a local-area factor (see "Driver origins: hometown and residence") |
| Top-31 discount on parts | 30% |

**Balance check (v1).** A solo Owner-driver with one Starter car spends about $68,000 a season over six rounds: entry fees $18,000, racing tyres $9,000, practice tyres $12,600, servicing $7,200 and travel $21,000. Income at zero points is about $67,000: roughly 108 non-event days of delivery driving at $250 ($27,000) plus a small sponsor ($40,000). So a one-car garage survives on delivery income and a small sponsor at zero points, earns a small surplus (about $12,000) from top-31 finishes through free tyres and discounts, and only profits meaningfully from finals. A Garage owner with two mechanics ($52,000 a year) and a hired driver runs about $63,000 in deficit until finals arrive, which gives roughly four seasons of runway on $250,000. Upgrades, supercars and crashes are paid for out of final prize money. **Bankruptcy:** cash below -$50,000 for 3 consecutive weeks ends the garage; in Garage owner mode the career ends with a retrospective screen, in Driver manager mode the driver is released and may sign elsewhere.

## Formulas (proposed, tunable)

**Car ratings** (each normalised to 0–1 against the series' range of cars):

- **P (power)** from power-to-weight, `PS / kerb_kg`, with a reduction at altitude: `P × (1 − 0.011 × altitude_m / 100)` (no base-game course is high: Mount Nebo at about 650 m loses roughly 7%, and the effect matters mainly for mod courses in the mountains).
- **G (grip)** from tyre width per kilogram, which the Equalizer favours in light cars (the narrowest 0.215 mm/kg scores 0, the widest 0.265 mm/kg scores 1), plus suspension and aero parts.
- **B (braking/handling)** from brakes, suspension tune and weight.
- **T (traction)** from drivetrain (AWD 0.9, mid-engine and rear-engine 0.8, front-engine rear-drive 0.6, front-drive 0.5) and tyre width.
- **Wear.** Each rating falls by 0.2% per point of chassis wear.
- **Normalisation.** Power-to-weight runs from 0.05 PS/kg (0) to 0.75 PS/kg (1), and tyre width from 170 mm to 440 mm.

**Sector fit.** Each sector has weights that sum to 1, derived from its data: long straights raise the weight of P, high corner density raises G and B, big elevation change raises P and T, narrow width raises B. `Fit_s = wP·P + wG·G + wB·B + wT·T`.

**Sectors.** Each course is split into sectors of about 2.5 km (17 to 27 per course) from its saved outline (see "Course outlines"). A sector records its corner density (quarter-turns per km), its longest straight, its elevation change, its road width and whether it is a place to overtake, and has a reference time for a reference car and driver.

- **Corner density** is measured from the outline and scaled up by 2.5, because the simplified outline hides the small bends.
- **Reference speed** is `120 − 10 × corner density` km/h, kept between 40 and 110 km/h, which gives lap times of roughly 25 to 60 minutes.
- **Elevation** is a smooth synthetic profile from the course's altitude until the courses are surveyed.
- **Overtaking.** A sector with a 250 m or longer straight and a road at least 6.2 m wide is a place to overtake, and every course has at least three.

**Driver rating on a sector.** `D = (0.55 × Pace + 0.30 × affinity for the road type (night on a night course) + 0.15 × Composure) ÷ 100`, using the driver's stats after gear is applied (see "Driver gear").

**Calibration (v1).** In a 313-entry field, driver pace correlates about 0.8 with a prelim result and car quality about 0.6, and about 11 to 13 of the 15 fastest are supercars or hypercars, which meets the design target that the driver matters more than the car.

**Sector time.**

```latex
t_s = t_{ref,s} \times \bigl(1 - k_c\,(Fit_s - 0.5)\bigr) \times \bigl(1 - k_d\,(D_s - 0.5)\bigr) + \Delta_{temp} + \varepsilon
```

- `t_ref,s` is the sector's reference time from course data.
- `D_s` is the driver's sector rating: a blend of Pace, the matching road-affinity, and Composure on the main feed. Initial values are `k_c = 0.12` and `k_d = 0.09`, set with `tools/balance/prelim_check.py`. In a 313-entry field (half supercars), driver pace correlates 0.76 with prelim result against 0.64 for car quality, so the driver matters more but the car still matters, and about 11 of the 15 finalists are supercars. This is the "driver over horsepower" pillar, and the 10-season headless sim must keep these figures within ±0.05 when the formulas change.
- `Δ_temp` is a track temperature roll penalty/bonus, within ±0.4% of sector time.
- `ε` is random variance with standard deviation `σ = 0.6% × (1 − Consistency/150)` of sector time.

**Tyre life.** Starts at 100%. Per sector: `loss = base_loss × (1 + 0.4·aggression + 0.3·wheelspin_factor + 0.2·slide_factor − 0.5·(TyreMgmt/100))`. Base loss is set so a neutral driver reaches about 8% at the final's end. Grip multiplier on `Fit` is `1 − 0.004 × max(0, 20 − tyre_pct)` below 20%.

**Incident chance per sector.** `p = p_base × (1 + aggression) × wet_factor × wear_factor × (1 − Composure/200)`. Outcomes: mistake (lose 1–4 s), spin (lose 10–25 s), crash (retire, damage, drone stop signal for followers). Initial `p_base` is 0.002 per sector per entry in prelims, which gives roughly a 5% chance of an incident per lap: about 16 incidents (mostly mistakes, a few spins and about one crash) across a 313-car round. Rare wildlife on the road is rolled separately, at 0.4% per run.

**Overtaking (final).** An attacker within 0.5 s overtakes at an overtake spot if `(attacker_sector_speed_advantage + racecraft_diff/100) > threshold`, where the threshold is raised by narrow width and lowered by drone-clear sight lines. Defend calls raise the defender's racecraft by 10 for that sector but cost extra tyre life.

**AI prelim times.** For the ~300 AI entries the same sector formula is evaluated once per sector with no per-entry sim state, then summed. This keeps a prelim day cheap while staying consistent with the final.

**Scrutineering.** After every run: kerb weight and tyre width checked against the Equalizer; road-legality score must be ≥ 0. A car over a limit takes a Technical penalty at the step its overage falls in, and an obviously illegal car takes a Palpably Unfair Act (see "Penalties and the darker side").

**Weather.** Each day for a round is rolled from a course climate profile: `dry_clear`, `overcast`, `wet`. Only `dry_clear` allows prelim runs. Rounds are guaranteed to finish: the weather settles if the prelims are held up. After 14 blocked days it can be no worse than overcast (the rain stops), and after 28 blocked days it is always dry and clear, so the prelims run.

**Licence plates (built).** Every car is identified by its Australian licence plate (the chassis number stays in the records as the car's build number). Plates follow the standard issue formats of the eight states and territories, current and historical, from the Wikipedia article "Vehicle registration plates of Australia": ACT `YRU·00A`, New South Wales `DT·00·HW`, Northern Territory `CG·77·AA`, Queensland `000·RV2`, South Australia `S000·DOI`, Tasmania `N·00·QD`, Victoria `2GJ·1AA` and Western Australia `1JEB·000`. The formats, each state's colours and slogan are in `data/plates.json`. **Any letter, any digit.** Wherever a format has a letter, any letter from A to Z can appear, and wherever it has a number, any digit from 0 to 9, so a plate is not locked into a series (the old series prefixes, the 1 to 9 and 2 to 9 digit rules and the I and O exclusion are gone). Only what a state's own rules fix stays fixed: the Y of the ACT, the C of the Northern Territory and the S of South Australia, and New South Wales plates may not start with C, because that letter is the Northern Territory's. The formats were checked pair by pair: no string fits the format of two states, with or without the separators, so a plate always says which state issued it (`tests/sim/plates.test.ts` keeps it that way). Tasmanian plates use the same dots between groups as the other states. **The plate says where the car is registered.** The plate badge is drawn in the state's colours with the state's short name (ACT, NSW, NT, QLD, SA, TAS, VIC or WA) on it, and the state's full name and slogan on hover, in the Cars, Market, Upgrades and starter choices. A car is registered in the state of the garage that owns it when it is made (a garage abroad, or the used market, draws a state by how many cars each state has), and keeps its plate when it is sold. **Unique within a state.** No two cars registered in the same state share a plate (the database enforces it on state and plate together), but the same personalised plate can be held in two different states. None spells a word on a short deny list. **How many there are.** Counting the free letters and digits (and taking out the deny list), the states can issue about 1.76 million (ACT), 43.8 million (New South Wales), 1.75 million (Northern Territory), 6.76 million (Queensland), 17.5 million (South Australia), 1.76 million (Tasmania), 45.6 million (Victoria) and 175.6 million (Western Australia) plates, about 294.5 million in all. The game makes about 6 cars a year with no player buying and perhaps 150 a year in heavy play, so the plates would last tens of millions of in-game years, and a state would only start to fail (the generator gives up after 1,000 tries) at about 99% full. Plates are drawn from the career seed and the car's id (`plate:<id>`), so a career always gives the same plates, and cars in older saves are registered when the save is opened. **Personalised plates.** Famous cars can have a personalised plate (`custom` in `data/plates.json`, keyed by car model), written as it is and registered in a state of its own, which need not be the owner's state. Pyra Drake's Homura Shinku R-7 wears the Victorian personalised plate `NEXXUS`.

**Wear and reliability.** Every chassis and every part has `wear` from 0 (new) to 100 (worn out). Wear is added per kilometre, and the kind of kilometre matters:

- **Road km** (everyday driving and delivery work between rounds; cars go to the rounds by transporter, so the trip adds none): `0.0004` wear per km.
- **Race km** (practice, prelim laps and finals): `0.004` wear per km, ten times as much. **Practice runs are gentle test runs, so only a tenth of their distance counts as race kilometres** (`sim.practice.kmShare` in `data/balance.json`): a car that ran every practice lap at full rate would be worn out in a season, and with the tenth a season of practice and prelims is about 1,500 race kilometres, roughly 5 wear on a Mid car, as below.
- **Tier factor.** Both are multiplied by 0.8 (Starter), 1.0 (Mid), 1.2 (Premium), 1.5 (Elite) or 2.0 (Hyper), matching the supercar upkeep rules.
- **Examples.** A mid-tier car that covers 60,000 road km has 24 wear. One season of practice and prelims (without a final) is about 1,500 race km, which adds roughly 5 wear; a car that reaches every final adds a few hundred kilometres more each round. Servicing resets part wear and has a cost; chassis wear can only be reduced by a full restoration.
- **Full restoration (built).** A garage can fully restore a chassis it owns: the car is stripped down and rebuilt. The car keeps its history, because only the wear changes: its chassis number and plate, road and race kilometres, owners and sales, drivers and results, fitted parts, and the trophy and shield decals on its left rear all stay. The restoration is recorded as a wear offset, so later kilometres wear it on from where it stands. Three rules, all in `data/balance.json` (`repairs.restoration`):
  - **It removes most of the wear.** The wear afterwards is the new floor plus **a tenth of whatever was above it**, so nine tenths of the wear above the floor is gone. A chassis that would gain less than 1 point of wear cannot be restored.
  - **The minimum wear rises with every restoration.** After *n* full restorations the chassis can never have less than **n steps** of wear (up to 60), whatever its kilometres, and **the step depends on the tier**, the way the oldest age does: the shorter a tier's life, the more each restoration costs the metal (`repairs.restoration.floorStep`: Starter 5, Mid 6, Elite 8, Premium 10, Hyper 16, unique 8). A Starter car restored three times never drops below 15, a Mid car 18 and a Premium car 30, and all are always at least a little tired. The floor holds through every later round and daily-life settlement (`chassisWear`).
  - **Past 50, the car retires.** Once a restoration takes the least possible wear above **50** (`repairs.restoration.retireAbove`), the car is worn out: it retires at the next rollover, whether or not it ever scored (11 restorations for a Starter car, 9 for a Mid, 7 for an Elite, 6 for a Premium and 4 for a Hyper). The Cars panel warns before the restoration that does it. A retired car that scored is Retired in the Registry, not Obscure.
  - **The price rises too.** A restoration costs **the car's new price** (its list price, before any manufacturer deal) **plus a quarter of it for each full restoration it has already had**: the first costs 1.0 times the new price, the second 1.25 times, the third 1.5 times and so on, charged to the garage's cash (ledger category `restoration`, grouped with `Servicing` in the telemetry). Restoring a car is therefore a choice for a car worth keeping, such as a champion chassis whose decals and provenance raise its value (see "Auction house and car trading"), not a cheap way to run a car forever; buying a newer car is always an option.
  - **Where it shows.** The Cars panel shows each car's restorations so far and what a restoration would do (wear before and after, the new floor) beside a **Fully restore** button with the price; the Registry's car profile shows how many it has had and its floor. The `Restored` car trait (a car with at least one full restoration) is still to come. Computer garages do not restore their cars for now.
- **Failure.** A part above 85 wear has a rising failure chance each sector; failure during a run causes a retirement.
- **Worn parts give less (built).** A part's gains in power, grip, handling and traction shrink with its wear, down to half at 100 wear (`repairs.partWearEffect`); its weight and downsides do not change. The Upgrades panel shows each fitted part's wear and a Service parts button with the bill (a quarter of each part's price in proportion to its wear), which puts every part back to new.
- **Season 1.** Every chassis starts with some road km and no race km, because the series has never raced before.

## Fictional manufacturers and cars

The game's manufacturers, models and people are entirely fictional, so no licences are needed. They are original designs. Nothing in the game, its data, these documents or the mods the game supports maps a fictional car or maker to a real one, and the game does not support mods that do: a mod may add or replace manufacturers and models, but with its own fictional ones.

**Work of fiction.** The game says so plainly: the About screen, the README and the press kit carry a disclaimer that every manufacturer, car, company and character is invented and that any resemblance to real people, companies or events is coincidental, that generated names may by chance match a real person's, and that real towns and roads are used only to set the scene. Generated names are checked against a list of offensive names and words, not against real people.

**Roster focus.** The series is a supercar showcase, with hypercars at the top and JDM, sports, Australian domestic and other cars mixed in.

- **31 manufacturers and 96 models, with 2 to 5 models per manufacturer.** By category: 3 hypercar makers, 9 supercar makers, 6 sports-car makers, 7 JDM makers, 4 Australian domestic makers and 2 others.
- **No era cut-off.** The list below is the launch lineup for 2031. Manufacturers keep their lineups moving after that (see "Manufacturer lineups").
- **Field mix (Season 1, 313 cars):** 3% hypercars, 47% supercars (half the field), 22% JDM, 15% sports, 10% Australian domestic and 3% other. New garages and underdogs start in JDM, sports and domestic cars, and supercars are the aspiration.
- **Stats are indicative.** Kerb weight and power are rounded starting values chosen to fit the game's balance. Max tyre width uses the Equalizer (`kg / 5 + 40`).

**Price tiers.** `price_new ≈ ($15,000 + $280 × PS) × tier multiplier`. Used cars sell at 40–70% of new depending on age, wear and provenance (see "Auction house and car trading").

| Tier | Multiplier | Typical used price | Notes |
| --- | --- | --- | --- |
| Starter | 0.8 | Under $40,000 | What a new underdog garage can afford |
| Mid | 1.0 | $40,000–$120,000 | Strong JDM and sports cars |
| Premium | 1.8 | $120,000–$400,000 | Entry supercars; a stretch for a young garage |
| Elite | 3.5 | $400,000–$2,000,000 | Classic and modern supercars |
| Hyper | 8 | Over $2,000,000 | Hypercars; only the richest garages and sponsors |

**Supercar upkeep.** Servicing and parts cost 1.5× at Premium, 2.5× at Elite and 4× at Hyper. A supercar's extra power is paid for in wear, fragility and running costs, and the Equalizer caps how much of it can reach the road, which keeps lighter JDM and sports cars competitive.

**Manufacturers**

| Fictional | Home | Type | Character |
| --- | --- | --- | --- |
| Cavallo | Italy | Supercar | Passion and heritage, V8 and V12 |
| Tauro | Italy | Supercar | Wide, loud, dramatic |
| Vento | Italy | Hypercar | Handbuilt carbon hypercars |
| Halberd | UK | Supercar | Lightweight carbon, technical |
| Ashford | UK | Supercar | Grand tourers to hypercars |
| Kessler | Germany | Supercar | Rear-engined precision |
| Stern | Germany | Supercar | Hand-built V8 power |
| Rhein | Germany | Supercar | All-wheel-drive traction |
| Montclair | France | Hypercar | Extreme power and top speed |
| Vesper | Sweden | Hypercar | Record-chasing hypercars |
| Dunmore | USA | Supercar | Big V8 muscle and supercars |
| Marlowe | USA | Supercar | Front-engined V8 sports and supercars |
| Homura | Japan | JDM | Light sports cars, rotary specialist |
| Tsurugi | Japan | JDM | Turbo AWD coupes, tuner favourites |
| Raijin | Japan | JDM | Rear-drive coupes and grand tourers |
| Mitaka | Japan | JDM | Reliable, rally heritage |
| Hanabi | Japan | JDM | High-revving naturally aspirated |
| Kestrel | UK | Sports | Light, agile, low power |
| Corvina | Italy | Sports | Stylish, sharp-handling, temperamental |
| Brandt | Germany | Sports | Precise, heavier, strong brakes |
| Pennine | UK | Sports | Small, cheeky, great on tight roads |
| Aurelian | Italy | Sports | Small turbo hatches, high revs, fragile |
| Ardent | France | Sports | Soft, agile hot hatches |
| Mizuho | Japan | JDM | Rally-bred turbo sedans and coupes |
| Suzuri | Japan | JDM | Tiny, light and cheap |
| Redback | Australia | Domestic | Utes and V8 sedans, cheap and tough |
| Wattle | Australia | Domestic | Local muscle and turbo sixes |
| Bunyip | Australia | Domestic | Hemi-powered local classics |
| Banksia | Australia | Domestic | Lightweight local sports cars |
| Haeju | South Korea | Other | Value performance |
| Skald | Sweden | Other | Turbo pioneers, quirky and safe |

**Models** (max tyre from the Equalizer)

| Fictional model | Tier | Kerb kg | Max tyre | PS |
| --- | --- | --- | --- | --- |
| Cavallo Saetta | Elite | 1,100 | 260 mm | 478 |
| Cavallo Libeccio | Premium | 1,350 | 310 mm | 380 |
| Cavallo Burrasca | Elite | 1,380 | 316 mm | 570 |
| Tauro Macigno | Elite | 1,500 | 340 mm | 455 |
| Tauro Scheggia | Premium | 1,400 | 320 mm | 520 |
| Tauro Valanga | Elite | 1,800 | 400 mm | 700 |
| Vento Refolo | Elite | 1,230 | 286 mm | 650 |
| Vento Raffica | Hyper | 1,350 | 310 mm | 730 |
| Vento Vortice | Hyper | 1,280 | 296 mm | 864 |
| Halberd Pike | Hyper | 1,140 | 268 mm | 627 |
| Halberd Glaive | Premium | 1,440 | 328 mm | 570 |
| Halberd Partisan | Elite | 1,330 | 306 mm | 765 |
| Ashford Peverel | Premium | 1,530 | 346 mm | 510 |
| Ashford Harcourt | Premium | 1,770 | 394 mm | 608 |
| Ashford Lance | Hyper | 1,030 | 246 mm | 1,160 |
| Kessler Heck | Premium | 1,360 | 312 mm | 450 |
| Kessler Rennen | Elite | 1,380 | 316 mm | 612 |
| Kessler Falz | Mid | 1,340 | 308 mm | 385 |
| Stern Donner | Elite | 1,540 | 348 mm | 730 |
| Stern Orkan | Elite | 1,768 | 394 mm | 626 |
| Stern Hagel | Premium | 1,700 | 380 mm | 510 |
| Rhein Strom | Premium | 1,620 | 364 mm | 525 |
| Rhein Vierkant | Elite | 1,200 | 280 mm | 306 |
| Rhein Kiesel | Mid | 1,450 | 330 mm | 400 |
| Montclair Aube | Elite | 1,620 | 364 mm | 612 |
| Montclair Tonnerre | Hyper | 1,950 | 430 mm | 1,001 |
| Montclair Apogee | Hyper | 1,995 | 439 mm | 1,500 |
| Vesper Skymning | Elite | 1,180 | 276 mm | 806 |
| Vesper Blixt | Hyper | 1,330 | 306 mm | 1,140 |
| Vesper Isvind | Hyper | 1,420 | 324 mm | 1,280 |
| Dunmore Thunderhead | Elite | 1,520 | 344 mm | 550 |
| Dunmore Thunderclap | Elite | 1,385 | 317 mm | 656 |
| Dunmore Aurochs V8 | Premium | 1,650 | 370 mm | 450 |
| Marlowe Vettura | Premium | 1,530 | 346 mm | 638 |
| Marlowe Riptide | Premium | 1,600 | 360 mm | 650 |
| Marlowe Lowtide | Mid | 1,700 | 380 mm | 455 |
| Homura Hibana 1.8 | Starter | 1,020 | 244 mm | 170 |
| Homura Shinku R-7 | (not for sale) | 1,150 | 270 mm | 280 |
| Homura Kagaribi | Mid | 1,310 | 302 mm | 230 |
| Tsurugi Hagane | Mid | 1,180 | 276 mm | 220 |
| Tsurugi Kissaki | Premium | 1,270 | 294 mm | 280 |
| Tsurugi Kodachi | Mid | 1,250 | 290 mm | 200 |
| Raijin Narukami | Mid | 1,240 | 288 mm | 250 |
| Raijin Hekireki | Premium | 1,560 | 352 mm | 330 |
| Raijin Raiun | Premium | 1,740 | 388 mm | 570 |
| Mitaka Tsubute | Starter | 940 | 228 mm | 130 |
| Mitaka Tobiuo | Mid | 1,500 | 340 mm | 330 |
| Mitaka Halo | Elite | 1,480 | 336 mm | 560 |
| Hanabi Senrin | Starter | 1,050 | 250 mm | 185 |
| Hanabi Botan | Mid | 1,260 | 292 mm | 240 |
| Hanabi Yanagi | Premium | 1,350 | 310 mm | 280 |
| Kestrel Fledgling 1.6 | Starter | 940 | 228 mm | 140 |
| Kestrel Merlin | Mid | 980 | 236 mm | 240 |
| Kestrel Windhover | Mid | 1,400 | 320 mm | 280 |
| Corvina Lisca | Mid | 895 | 219 mm | 240 |
| Corvina Ricciola | Premium | 1,585 | 357 mm | 450 |
| Corvina Spigola | Mid | 1,700 | 380 mm | 510 |
| Brandt Funke | Premium | 1,300 | 300 mm | 277 |
| Brandt Glut | Premium | 1,530 | 346 mm | 450 |
| Brandt Amboss | Mid | 1,540 | 348 mm | 340 |
| Cavallo Capostipite | Hyper | 1,365 | 313 mm | 660 |
| Pennine Tyke | Starter | 680 | 176 mm | 76 |
| Pennine Nipper | Starter | 1,150 | 270 mm | 163 |
| Pennine Scallywag | Mid | 1,200 | 280 mm | 218 |
| Aurelian Pulce | Starter | 850 | 210 mm | 105 |
| Aurelian Calabrone 1.4T | Starter | 1,050 | 250 mm | 190 |
| Aurelian Cicala | Mid | 1,060 | 252 mm | 170 |
| Ardent Braise Turbo | Mid | 980 | 236 mm | 160 |
| Ardent Luciole | Mid | 1,200 | 280 mm | 200 |
| Ardent Etincelle | Mid | 1,400 | 320 mm | 275 |
| Mizuho Toge | Mid | 1,400 | 320 mm | 280 |
| Mizuho Inaho | Mid | 1,300 | 300 mm | 200 |
| Mizuho Daichi | Mid | 1,700 | 380 mm | 280 |
| Suzuri Mame | Starter | 700 | 180 mm | 64 |
| Suzuri Kobachi | Starter | 1,000 | 240 mm | 136 |
| Suzuri Tsubu | Starter | 680 | 176 mm | 64 |
| Redback Jarrah | Mid | 1,100 | 260 mm | 200 |
| Redback Ironbark Sedan | Mid | 1,700 | 380 mm | 367 |
| Redback Ironbark Ute | Mid | 1,780 | 396 mm | 367 |
| Redback Funnelweb | Premium | 1,900 | 420 mm | 636 |
| Wattle Waratah | Elite | 1,430 | 326 mm | 300 |
| Wattle Grevillea Turbo | Mid | 1,700 | 380 mm | 325 |
| Wattle Mulga Ute | Mid | 1,800 | 400 mm | 395 |
| Wattle Boronia | Premium | 1,800 | 400 mm | 455 |
| Bunyip Currawong | Premium | 1,300 | 300 mm | 300 |
| Bunyip Yowie | Mid | 1,350 | 310 mm | 250 |
| Bunyip Bellbird | Mid | 1,350 | 310 mm | 245 |
| Banksia Skink | Starter | 640 | 168 mm | 150 |
| Banksia Quoll | Mid | 900 | 220 mm | 160 |
| Banksia Gecko | Premium | 780 | 196 mm | 430 |
| Haeju Baram | Mid | 1,400 | 320 mm | 275 |
| Haeju Pado | Mid | 1,450 | 330 mm | 280 |
| Haeju Beongae 3.8 | Mid | 1,500 | 340 mm | 300 |
| Skald Kvad | Starter | 840 | 208 mm | 65 |
| Skald Drapa Turbo | Mid | 1,200 | 280 mm | 175 |
| Skald Kenning | Mid | 1,400 | 320 mm | 225 |

The Homura Shinku R-7 is Pyra Drake's #313 benchmark and is not for sale. The starter cars a new garage can pick from are the Kestrel Fledgling 1.6, Homura Hibana 1.8 and Mitaka Tsubute. The starting field's 313 cars are drawn from these 96 models using the field mix above; supercars appear mostly in the hands of established, high-prestige garages.

**Manufacturer lineups**

Manufacturers do not stand still. Each one refreshes its lineup about every five years (a random interval of 4 to 6 years, first due between 2034 and 2037), and the 96 launch models are only the 2031 starting point.

- **What changes.** At a refresh a manufacturer replaces one or two of its models with next-generation successors (about 5–12% more power, 0–4% lighter, a higher price and a generation number in the name), and it may add a new sport derivative of an existing model.
- **Limits.** A manufacturer always has between 2 and 5 models on sale. If a refresh would take it above 5, its oldest model is retired. A retired model only means it can no longer be bought new. Every chassis already built keeps racing and keeps its history, and it can still be traded on the used market and at auction.
- **Unique cars.** One-off cars such as the Homura Shinku R-7 are never refreshed.
- **Timing.** The refresh runs in the yearly rollover (see "World generation and AI"), and the headlines report new models.
- **Mods.** A mod may supply its own successors, which then replace the generated ones.

**Modding support**

- **Replacement, not addition.** A mod replaces a fictional manufacturer or model entirely, including its name, logo, body shape and stats. Save files keep working because the game stores the stable internal ID, not the display name.
- **Livery and art.** Mods that add cars supply their own body-shape SVG with the standard livery slots (front quarter, doors, rear quarters, number, flag).
- **Mod loader.** See "Modding" for the package format, validation and load order.
- **Legal.** The base game never ships real marks. Mods are covered by the hosting policy in "Modding": standard DMCA takedown, and no responsibility is claimed for modifications that private players make or apply.

## World generation and AI

**Season 1 world (96 garages, 313 drivers).**

- **Garage sizes.** 1 to 8 entries per garage, averaging about 3.3, and adding up to 313 entries across 96 garages (the player's garage and entry are part of that total).
- **Prestige.** Set from entry count and any gold-bordered drivers. In Season 1 nobody has a gold border, so prestige comes from entry count alone.
- **Bases and flags.** 69% of garages fly the Australian flag (`garage.australianFlagShare` in `data/balance.json`) and the other 31% fly a foreign flag, drawn from the nationality weights without Australia, except that 10% of the time (`garage.foreignWildcardShare`) the flag is any flag at all, whether or not there are name lists for it (such a garage gets Australian-style names for now). More name lists are planned for M6, and the wildcard is meant to rise to 13% once there are enough. Every garage is based in an Australian state or territory (drawn from the places in Australia); a garage under a foreign flag has its headquarters in a place of that country and its base in Australia, from its own named stream (`worldgen:garage-bases`) so the rest of the world does not change.
- **Names.** Drivers and garages are generated from name pools weighted toward Australian and a broad international mix. Pools are in `names.json` and must avoid real people and trademarks.
- **Car sector fit.** Generated cars get a base fit drawn from a normal distribution: supercars mean 0.52, SD 0.12; JDM and sports cars mean 0.46, SD 0.10 (tuned in `tools/balance/prelim_check.py`).
- **Skill distribution.** Driver Pace is drawn from a normal distribution (mean 45, SD 12, clamped 20–85); nobody starts gold-bordered or stands out through history, so the strongest drivers simply come from the top of the distribution. Potential is Pace plus 0–25.
- **Number assignment.** Season 1 has no ranking to follow, so numbers are drawn at random from 1 to 400, excluding the reserved #313.

**Yearly rollover.**

0. Lineups: manufacturers due for a refresh retire and introduce models (see "Manufacturer lineups").
1. Retirement: drivers over 40 retire with rising probability each year; any driver may also retire after repeated poor results or serious injury.
2. Newcomers: 20–45 new drivers enter each year (more if recent seasons were popular); fame and prestige of the series raise the count. New garages form at 3–10 per year; garages with negative cash for 2 seasons fold (built, see "Season rollover").
3. Contracts: expiring drivers become free agents and sign with garages in descending order of reputation fit and budget.
4. Numbers are re-chosen (see race numbers).

**AI garage profiles.** `Cautious` (few entries, low spend), `Growth` (adds entries when cash allows), `Star-chaser` (bids for flagged and gold-bordered drivers), `Local` (one entry, loyal to a home-state driver). Each profile defines how it buys parts, signs drivers and calls team orders.

**Player impact.** AI garages respond to the player's success: a rising prestige draws offers and raises rival interest in the player's drivers.

## Screens and flow

| Screen | Purpose |
| --- | --- |
| Main menu / career setup | New career (mode, difficulty, seed), load, settings |
| Garage hub | Cars, drivers, finances and upcoming round at a glance |
| Cars and workshop | Buy/sell cars, fit parts, set course setups, see legality and Equalizer limit live |
| Drivers and contracts | Roster, free agents, scouting with attention-flag leads, negotiation |
| Sponsors and suppliers | Offers, active deals, door-logo layout |
| Auction house | Lots with full provenance (including the left quarter panel history), bidding, consignment and private offers |
| Round hub | Calendar for the 15+ days, weather, running order, practice controls |
| Practice and prelim view | Timing screen, live map, ghost choice, per-entry results |
| Final race view | Timing tower, sector splits, tyre life, player calls, drone events |
| Standings and records | Tabs for the five standings tables, history browser |
| Story and rivalries | Active storylines and their beats, the rivalry board, event cards and headlines |
| Season review | Awards, finances, headlines, off-season tasks |
| Settings | Sim speed, text size, accessibility, audio |

**Daily loop.** The game advances one day at a time. Each day shows events needing attention (practice, repairs, offers, a prelim run). Skipping to the next event is always one click.

**Race calls UI.** Calls are presented as a short list per driver per stint (Push / Balanced / Conserve, Attack / Defend, team orders). The sim pauses at set triggers (flag, crash, drone stop) and on the player's request.

**Off-season (mid-October to late February).** Fixed order: awards and closing ceremony (Nov 11), contract window, number applications, driver development and retirements, sponsor and supplier negotiations, car building and testing, entry registration (garage submits entries by 28 February), then the calendar rolls to Round 1 on March 31.

## Audio, art and presentation

- **Style.** Clean, data-rich "broadcast control room" interface. Flat colour with high contrast, so livery, number boxes and borders stay readable at small sizes.
- **Livery rendering.** A single layered SVG car template per body shape with slots for garage name, door logos, rear-quarter decals, number and border; no per-car art is needed.
- **Course map.** Each course has a vector path with sector markers and overtaking spots, used for the live map and the round hub.
- **Audio.** Engine notes grouped by engine type (rotary, turbo four, V8, flat/6), crowd-free ambience, drone whine, radio chatter and commentary stingers. Sound can be reduced or muted independently.
- **Accessibility.** Colour-blind-safe palette for borders and flags, text scaling, no reliance on colour alone, keyboard navigation for all management screens.
- **Interface references.** Two sites set the tone for the interface: F1 Glory (a browser career game) and Lapwerks (a browser track maker). We follow their design principles only. We do not copy their artwork, wording, logos or code.
  - **From F1 Glory.** Friendly, card-based menus: a mode picker of large cards, each with an icon, a title, a one-line promise and a small "New" or "Soon" badge; a grid for picking an era; generous rounded corners (about 14 to 16 px on cards, pill-shaped buttons); a bright default look with a dark option; a clear single accent colour, with gold kept for rank and prestige; a wide, bold display face over a plain readable body face (Anybody and Inter there); ranking cards with tabs; a "Beta" strip that is honest about rough edges; the language switcher in the top bar; and a duel-with-a-friend entry point (an idea for later, not a promise). It also shows flags with a country-flag emoji font so they render on Windows, which we do with the `flag-icons` art instead.
  - **From Lapwerks.** A dark, flat "tarmac" interface: five near-black steps (about `#0b0b0c` to `#3b3b41`) for layers, off-white "chalk" text (about `#f3f2ef`, muted `#a7a6a1`), hairline borders at 10% and 18% white, small radii (4 to 6 px), no gradients, one orange accent (`#ff4f00`) for the main action, a signal yellow (`#ffd400`) for highlights and good news, a blue for information and a red for danger; one variable typeface for display, body and numbers, so figures line up; numbered steps ("01 Draw, 02 Shape, 03 Set the scene"); small callout chips tied to a map feature (a corner number with its settings); and racing readouts that feel live: sector times, a live delta, a ghost and a personal best.
  - **What LC takes from them.** A data-first dark default for race and management screens (timing tower, sector times with a live delta against the ghost record, tyre life, the course map with numbered corners and overtaking spots); card menus for modes, careers and the garage hub; one primary action per view; numbered steps for multi-step flows such as negotiations and upgrades; flat colour with hairlines instead of shadows; and badges for new and coming-soon features. All of it is built from the theme tokens below, so the light, dark and NDM themes carry it. The NDM theme swaps the orange accent for the brand gold on a maroon band and keeps the same structure.
  - **Token layers.** Surfaces use five layers (`surface-0` to `surface-4`), text uses `ink` and `ink-muted`, borders use `line` and `line-strong`, and colours are `accent`, `signal`, `info` and `danger` (plus the NDM `surface-brand` and `on-brand`). Components use only these.
- **Themes.** The release game is themable, and the player picks a theme in Settings (the choice is saved with the player's settings, not the career). Three themes ship:
  - **Light.** A standard light theme: white surfaces, black text.
  - **Dark.** A standard dark theme: dark neutral surfaces, light text.
  - **NDM.** The Nexxus Drako Multimedia brand theme, built from the NDM design system (`github.com/NexxusDrakoMultimedia/design-system`): black surface, white text, gold (`#ffd900`) headings and accents, maroon (`#7f0000`) header and hero bands with gold display text, gold fill with maroon text for the primary button, and gold focus rings. It follows the design system's `tokens.css` dark values and its rule that gold text never sits on a light surface.
  - **How it works.** All colours come from CSS custom properties (design tokens such as `surface`, `ink`, `ink-muted`, `accent`, `surface-brand`, `on-brand`, `line`, `focus`, and the status colours `success`, `warning`, `danger`), set by a `data-theme` attribute on the page. No component hard-codes a colour. The first launch follows the operating system's light or dark setting, and the player can override it.
  - **Fixed colours.** Race content keeps its own colours in every theme, because it is data: garage liveries and number boxes, flags, the gold border, and course maps. Themes recolour the interface around them only.
  - **Accessibility holds in every theme.** Text meets WCAG AA contrast (4.5:1 for body text, 3:1 for large text and icons), the focus ring is always visible, and status colours are colour-blind safe (success is blue, not green) and always paired with a word or icon.
  - **Mods.** A theme is a data file (`data/themes.json`: a name and a token map), so mods can add themes. Themes that fail the contrast check are not listed. The NDM theme is shipped with the game, but the NDM logos, artwork and Pyra Drake stay reserved (see `TRADEMARKS.md`), and the fonts are loaded by the interface and not used for text in a way that needs a licence we lack.
  - **Fonts.** The game uses the Roboto family, bundled so every player sees the same type and the game never loads fonts from the internet at run time (Latin and Latin Extended, from the `@fontsource` packages, recorded in `CREDITS.md`). **Roboto Condensed** (bold, capitals, wide letter spacing) is for headings and tabs, **Roboto** for body and general text, **Roboto Mono** for stats, numbers, times and licence plates, **Roboto Slab** for news headlines, **Roboto Serif** for news text and **Roboto Flex** for in-game social media and internet text. The licences are SIL Open Font Licence 1.1 (Roboto Slab is Apache-2.0), both compatible with the GPL. The fonts are CSS classes (`lc-display`, `lc-num`, `lc-headline`, `lc-news`, `lc-social`), so a theme can swap them. Today the news strip uses the news serif and the story, press and social layers are still to come, so the slab and the flexible sans have no screen yet. The font stack keeps Arial Narrow and the system fonts as fallbacks. (An earlier plan named Orbitron and Exo 2; they are kept in mind for thematic touches such as the logo, not for the interface. HK Modular is not used because it is licensed through Canva.)
  - **Build order.** The token layer and the three themes arrive with the first real screens in M4, and the Settings control with the screen flow.

## Branding and marketing

Branding and social media are planned work for after the first playable season (M5), and nothing here is built yet. This section records what is decided and what is still open, so the work can start from it.

**Decided**

- **Name and tagline.** The game is **Last Combustion**, and the tagline is above ("Overview"). The tagline is used exactly as written, with no variations.
- **Owner and identity.** The game, its logo and its characters belong to Nexxus Drako Multimedia (NDM) and sit under the NDM identity: maroon and gold, flat colour, no gradients or drop shadows, Orbitron and Exo 2 for web type (see "Themes" and the `design-system` repository). The game's own logo and key art are separate from the NDM logos and follow the same rules.
- **Voice.** Warm, direct and identity-forward, in Australian English, with display lines in uppercase and running text in sentence case, and no emoji used as decoration. Every public-facing page carries the Acknowledgement of Country and NDM's statements, with the Intersex-Inclusive Progress Pride flag as the only pride flag, exactly as the design system requires. In the game, the About screen carries the long-form Acknowledgement of Country, the Queer by design statement and the AI usage disclosure side by side in that order (stacked on narrow screens) in body text on a plain panel, drawn with the player's theme like the rest of the interface. The wording is the design system's (`values.md`), word for word. Above each statement sits its flag, the official artwork 48px high and never tinted by the theme (the Australian Aboriginal flag over the Acknowledgement, the Intersex-Inclusive Progress Pride flag over Queer by design), with its credit line under it in small muted text, linking the designer, the Wikimedia Commons file and, for the pride flag, the CC0 licence. Each flag has a 1px edge in the theme's line colour, drawn as an outline so the artwork keeps its size, because the Aboriginal flag's black half and the pride flag's dark stripes would otherwise vanish into the dark panel. Beside them, as the third column on the same kind of panel, sits the AI usage disclosure that the design system asks of every NDM project, under the title AI usage disclosure: the 0RWX level X badge (the official white artwork made for dark grounds, 48px high like the flags, linking 0rwx.com, with the alt text "0RWX AI:X, AI made" and the credit line "0RWX badge by Namtao Productions, CC0." under it, linking 0rwx.com, namtao.com and the CC0 licence), the long form naming level EXECUTE (AI:X), which 0RWX calls AI made, and saying Claude, by Anthropic, wrote the code, tests and documentation to the owner's direction, then the pro user choice paragraph, whole. The README carries the same disclosure. The links are in `data/links.json`. The Aboriginal flag is the one asset not under a GPL-compatible licence: it is free to reproduce unaltered, and `CREDITS.md` records it as an exception.
- **Web home.** The playable web build is at `lc.nexxusdrako.au`, and its telemetry (GameAnalytics and the Google tag) runs only if the visitor opts in through the Cookie settings popup.
- **Mods and forks** may say they are made "for" or "compatible with" Last Combustion, but not use the logo or Pyra Drake (see `TRADEMARKS.md`).

**To do, in order**

1. **Brand kit:** logo lockups (stacked and horizontal, light and dark), the favicon and avatar, colour and type rules, a one-page style guide, and press-ready key art.
2. **Store and site pages:** a landing page with the tagline, a short pitch, screenshots and a trailer, a press kit, and the Steam page if the Steam decision goes ahead (see "Platform services").
3. **Social media:** the accounts and handles (to be chosen), a posting plan around the season calendar (the March 31st season start, round weekends, the November 11th Healesville festival and award nights), highlight clips from the final-race engine and commentary lines, and community channels that match the NDM ones already in use.
4. **Content hooks:** the commentary team, the almanac and records, headlines and rivalries make shareable moments; a weekly challenge and a "this day in the almanac" post are candidates.
5. **Community and legal:** a code of conduct for community spaces, a clear policy for fan art and streaming, and the trademark policy kept in step with `TRADEMARKS.md`.

**Decided for the branding work**

- **Platforms and handles.** Start with the channels NDM already uses.
- **Beta and demo.** There is no public demo or separate beta: the web build is the final build.
- **Steam.** There is no Steam release.
- **Key art and trailer.** Made in-house.
- **Press and creator outreach.** After 1.0, and the cookie prompt on marketing pages matches the game's cookie settings.

## Glossary

| Term | Meaning |
| --- | --- |
| Equalizer | The tyre-width rule linked to kerb weight |
| Entry | One car plus one driver, in one series |
| Prelim | The one-lap time attack held over 7 days |
| Vanguard | The 15 (later 20) finalists |
| Gold / silver border | Marks for reaching a main final / earning Junior points |
| Attention flag | AI-flagged exceptional pace |
| Top 31 | Everyone who scores championship points |
| Door suppliers | Suppliers whose logos appear on a car's doors |
| Ghost record | The projected ghost car in prelim sessions |
| Nations standings | Points tables by the flag drivers or garages race under |
| Fans | The follower count of a driver, car, garage, flag or the series |
| Hometown / residence | Where a driver grew up / where they live now |
| Founder's career | The hidden Garage owner or Owner-driver start as Pyra Drake |
| Arc numbers | The four numbers (31, 96, 313, 31396) behind a small group of achievements and rare touches |
| Crew cover | How well a garage's mechanics cover its entries, from 0 to a full crew of 1 |
| Executive | A senior staff member in one of eight roles, with a bonus that grows with their skill |
| Supply contract | A negotiated deal with a supplier of electricity, water, fuel, freight or another service |
| Spot market | The market price a garage pays for a supply it has no contract for |
| Cap table | The list of who owns how much of a garage |
| Blocking minority | A holding of 25% or more of the votes, enough to veto the reserved matters |
| Contacts book | The people the player has met, and what each can do for the garage |

## Decisions and open questions

**Decided**

- **Single-player only.** No multiplayer (see Technical Stack).
- **Season 1 field.** 96 garages and 313 drivers; later growth follows "World generation and AI".
- **Fixed round count.** Six rounds each season, including after 2036.
- **Standings.** Drivers, garages, manufacturers, driver nations and garage nations all ship (see "Standings").
- **Flags.** Any flag with a flag emoji is allowed, provided its artwork has an open licence (OFL, CC BY-SA or similar), and the flag is recognised by the FIA, IOC or FIFA (so `AQ`, `ARAB`, `ASEAN`, `CEFTA`, `EAC` and `UN` are out).
- **Road and place names.** Real roads, routes and place names are used as geography and need no licensing.
- **Junior and Super share garages.** One garage runs entries in both series.
- **Owner-driver starts solo.** One car, one entry, no staff.
- **Starting ages.** Garage owner 18–50, Owner-driver 18–30, Driver manager always 18.
- **Language.** English only, with all text externalised for later translation.
- **Modding.** Mods for starting garages, drivers and stats, name lists, manufacturers, cars, tracks, parts, sponsors, suppliers and balance data, each with a mandatory GPL-compatible licence.
- **Careers over time.** An owner who dies or retires is replaced by a new character in the same world; a retiring owner-driver becomes a garage owner; a driver can found a garage at any time for a fee, with funding set by fame and reputation.
- **Incidents, rivalries and storylines.** Mid-race incidents, rivalries (heat and levels) and data-driven storylines run across practice, prelims, races, events and seasons.
- **Arc numbers.** 31, 96, 313 and 31396 feature in a few achievements and rare touches, and appear in the game only as "arc numbers".
- **Auction house.** Specific chassis are bought at auction or by negotiation, with their left quarter panel history and provenance included in the price.
- **Chassis.** Every raced chassis has its own model year and wear, with racing km wearing ten times as much as road km.
- **First year.** 2031 is the series' first year: nobody starts gold-bordered, and numbers and the Round 1 order are drawn at random.
- **Manufacturer lineups.** 31 manufacturers and 96 launch models (2 to 5 per manufacturer, no era cut-off); lineups refresh about every five years.
- **Driver gear.** Helmets, suits, gloves, boots and trinkets boost driver attributes (capped at +10 each), with set bonuses; data-driven and moddable.
- **Commentary team.** Reece Calloway, Alistair Thorne, Kazumi Aikawa and José Antonio Carrera.
- **Series management.** Declan Marsh (technical) and Ingrid Halloran (interpersonal) run the day-to-day of the series from Healesville; Drake Motorsports is based in Brisbane.
- **Founder's career.** A hidden Easter egg start as Pyra Drake, in Garage owner and Owner-driver modes. It disables achievements and unlocks its own secret achievement.
- **Negotiations.** Drivers, garages, sponsors, manufacturers and suppliers negotiate with one system.
- **Flag artwork.** `lipis/flag-icons` (MIT), checked: complete except Ceuta & Melilla, which uses the Spanish flag.
- **Event name.** The protected "Targa" event name is not used.
- **Junior schedule.** Junior practice day 1 is the day after the Super final, at the same venue. Junior practice lasts 3 days.
- **Balance mods and achievements.** Careers using balance-changing mods have achievements disabled.
- **Mod hosting policy.** Standard DMCA takedown. No responsibility is claimed for modifications by private players.
- **Platform features.** Achievements and cloud saves are enabled through a platform interface that works without Steam.
- **Licence.** GNU GPL v3 or later. There is no Steam release.
- **IP.** The name, logo, Pyra Drake, the two series administrators, the four commentators and the dragon-blooded driver characters belong to Nexxus Drako Multimedia and are reserved; no other character is claimed (see `TRADEMARKS.md`).
- **Calendar.** Six closed loops, from Tasmania (Round 1) to South Australia (2), Western Australia (3), tropical Queensland (4), New South Wales (5) and Victoria (6), ending at Healesville, the series' home. Rounds 3 and 4 are run at night. No out-and-back courses. The Northern Territory and the ACT are not in the base calendar and are open to mods.
- **Lap length and surface.** Maximum 80 km (minimum 10 km), sealed roads only, no dirt. All six lap lengths are measured.
- **Engineering standards.** Semantic Versioning, Keep a Changelog, Conventional Commits, GitHub Actions and the tooling listed in "Engineering standards and tooling".
- **Balance.** Cost baseline, formula coefficients and negotiation values are set at v1 (see `tools/balance/prelim_check.py`) and are the design team's to adjust.
- **Extra crew.** Optional but beneficial.

**Open**

- [ ] Check that every route is fully sealed. The automatic surface check (Overpass) was unavailable, so run `tools/routes/measure_routes.py` once the Overpass server responds. Roads to watch: Old Norton Summit Road, Knotts Hill Road and Burdetts Road (Round 1), Puzey Road, Johnson Road and Yelverton North Road (Round 2), and the Camerons Road area and Old Healesville Road (Round 6).
- [ ] Consider a seventh round (a second Western Australian course, or the Northern Territory or Tasmania) if a good sealed loop under 80 km is found.
- [ ] Legal review of the ODbL attribution for the saved course outlines.
- [ ] Re-verify the v1 balance numbers with the real TypeScript simulation at M2 and across 10 seasons at M5.
- [ ] Legal review of `TRADEMARKS.md`, and how the logo and the artwork of the Drake characters are separated from the GPL grant (section 7 covers trademarks, not copyright in artwork).
- [ ] Confirm the proposed release numbers for M6 (0.2.0), M7 (0.3.0), M8 (0.4.0) and M9 (0.5.0).
- [ ] A way to give feedback without a GitHub account.
- [ ] Whether to pursue Steam at all, and if so the GPLv3 section 7 additional permission and contributor agreement (needs legal advice).
