# Content and editorial maintenance

The library links to five independently hosted essays by Paul Graham. The app stores source titles, canonical links and publication month, plus FounderLab's original tags, questions, scenarios and worksheets. Exercise durations estimate the time for the activity. Opening a source never marks a reading complete. The author describes his preference for links in his [FAQ](https://paulgraham.com/gfaq.html).

| Source reviewed | Publication | Original activity |
| --- | --- | --- |
| [How to Get Startup Ideas](https://paulgraham.com/startupideas.html) | November 2012 | Problem and evidence worksheet |
| [Do Things that Don't Scale](https://paulgraham.com/ds.html) | July 2013 | Manual onboarding planner |
| [Maker's Schedule, Manager's Schedule](https://paulgraham.com/makersschedule.html) | July 2009 | Work schedule comparison |
| [How to Do Great Work](https://paulgraham.com/greatwork.html) | July 2023 | Exploration journal |
| [Before the Startup](https://paulgraham.com/before.html) | October 2014 | Student commitment reflection |

These source pages and dates were manually checked on 7 December 2026. The classifier example in the exploration journal is a FounderLab illustration. The student reflection includes the costs of a company commitment during college and gives learning and limited side projects equal standing as outcomes.

## Updating the collection

1. Open the canonical source on the author's site. Check title, displayed date, author and destination. Record unknown metadata as unknown.
2. Review the interpretation, original activity, tags, trade-offs, scenario and examples together. Record the editorial review date. Keep unresolved source changes in review.
3. Increment the guide version when any definition changes. Run `npm run db:seed» twice against a development database. Previously saved attempts continue pointing to their original definition.
4. Run the catalog, browser and source-link tests. The app keeps no essay text, audio, embeddings or training corpus. Maintenance is manual.

The MIT grant in the repository covers FounderLab contributions. Permission to host or translate a full essay, distribute an audio reading, or publish a downloadable collection would require a separate rights review before that work starts. No such content ships here.

Independent educational project. Not affiliated with or endorsed by Paul Graham or Y Combinator.
