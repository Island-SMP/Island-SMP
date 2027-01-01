# IslandSMP

A Minecraft survival server website for IslandSMP.

## Winter Update 1.21

Released November 25, 2026:

- Updated Piglin Spawner
- Piglin Spawner added to the shop
- Creeper Spawner added
- Bug fixes
- Added the `/tpahere` command
- Added Spawn Reset
- Piglin Spawner now has a Piglin Head drop with a 0.1% chance
- SnowCrate release
- Snow Golem Spawner release
- Snow Golem Spawners are obtained from Snow Crates, not ordered from the shop
- And more

## Player last-seen tracking

The `update-last-seen` GitHub Actions workflow checks IslandSMP and PvPIsland every five minutes and can also be started manually. It updates `data/last-seen.json` only when player presence changes. That JSON is served publicly with the GitHub Pages site and powers the live timers in player profiles. Player records use UUIDs when the status API provides them; otherwise, usernames (including Bedrock prefixes) remain distinct keys.

The Profiles tab lists tracked players with online players first and a name search for offline players. The selected server and tab are saved in the browser so a page refresh returns to the same view.

## YouTube media statistics

The Media tab shows the three highest-view videos and Shorts, with links to browse the full channel lists. Combined views appear above the cards, and creator channels are ordered by subscriber count. A GitHub Actions workflow updates the displayed statistics hourly using the YouTube Data API v3.

To enable statistics, create a YouTube Data API v3 key in Google Cloud and add it as the repository Actions secret `YOUTUBE_API_KEY` (Settings → Secrets and variables → Actions). The key stays in GitHub Actions and is not shipped to site visitors. Run the “Update YouTube media stats” workflow manually after adding the secret; it also runs hourly. If a channel hides its subscriber count, the site displays it as unavailable.
