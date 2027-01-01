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

The Media tab lists the configured videos and shorts by ascending view count and creator channels by descending subscriber count. Combined video and Shorts views are shown above the lists; statistics refresh every five minutes through the YouTube Data API v3.

To enable live statistics, create a YouTube Data API v3 key in Google Cloud, restrict it to the deployed website's HTTP referrers and the YouTube Data API v3, then set the `youtube-api-key` meta tag's `content` value in `index.html`. This browser-side key is visible to visitors, so referrer and API restrictions are required. If the key is not configured or a channel hides its subscriber count, the Media tab shows an unavailable state rather than made-up numbers.
