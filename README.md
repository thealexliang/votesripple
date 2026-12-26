# VotesRipple

A mobile-first instant-runoff voting playground. The first demo is a dinner poll with Pizza, Burgers, and Chinese; Another poll serves a random everyday question without immediately repeating. Tap choices in preference order, tap again to remove, and cast to see illustrated round-by-round results including transfers. The dinner demo counts your ranking with 16 simulated votes; rank Chinese first and choose Pizza or Burgers as a backup to see how your ballot can decide the winner, or skip the backup to see a tie. Other polls use 17 simulated votes. Nothing is saved or shared; not an official election system.

No build step or dependencies. From this folder, run `python3 -m http.server 8080` and open `http://localhost:8080`. Run `node --test` for the tally tests. MIT license.

