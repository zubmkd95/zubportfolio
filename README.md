# Zubayr Khan Domun

A bilingual portfolio about enterprise networking, automation and AI. [Open the portfolio](https://zubportfolio.vercel.app/).

The repository root is the complete static site. Run a local static server from this directory to preview it. No framework or build step is needed.

## Editing the portfolio

- Edit `index.html` for the introduction, projects, timeline, skills, current learning and links. The About paragraph appears inside the laptop automatically. Its small green cog and the sentence that follows it are in the same paragraph. Keep the five visible totals in the statistics list, which doubles as the counter data.
- Find the section with ID `studio` for hwAIting, Table for Miles, SMU RAG and the planned Containerlab work. Each has a permanent anchor. The app and lab files are separate from this portfolio. The commented locations accept public links or relative paths to future releases. To host an app under this site, put its reviewed web build in a subdirectory such as `projects/hwaiting/` or `projects/table-for-miles/`, and add a normal link to its index.html. The GitHub section below the projects contains the public playbook and repository links.
- The email copy action uses the text of the mail link. Change both the email and its mailto URL together.
- The public résumé PDF lists only Halifax, NS and email for contact. Keep the same filename and omit private details when replacing it.
- The social image is `assets/social.jpg`. Set its absolute Open Graph URL to match your host if the site moves. Public link previews need a host that can serve this image to the social platform.
- In `style.css`, the palette and type live at the top. The page uses system fonts and Georgia. The black opening uses bright green for emphasis. On light surfaces the accent changes to a deeper green for legibility.
- The avatar uses a 1086 × 1448 poster. Keep its proportions for the current tracking rig. For a different pose, replace the WebP image, remove the AVIF source and preload, and set `data-static` on the avatar image. The laptop pivot is in the CSS and portfolio script.
- `portfolio.js` controls the laptop zoom, word colouring, packet paths, counter animation, chapter navigation and copy button. The decorative campus illustration and its packet animation use `scenes.js` and `style.css`. Both the campus and the Wi-Fi plan are illustrative. No site network inventory or live campus data is used.
- Motion uses CSS, SVG, Canvas, requestAnimationFrame, IntersectionObserver and ResizeObserver. Scroll down from the avatar to enter the laptop and continue through the page. Scroll back up to pull out. Selecting the laptop or About opens the same view. The page uses ordinary scrolling and native links. The desktop Start menu jumps to each section. The red close button returns to the avatar. Reduced motion uses static hero and text views.
- Edit the French dictionary at the start of `portfolio.js` together with the English text in `index.html`. Each dictionary key matches one text fragment between HTML tags. Keep punctuation and curly apostrophes consistent. The switch works offline and remembers a preference locally when storage is available. The public PDF stays in English.
- The network canvases are decorative. They respond to a cursor or touch in the introduction, What I do, My toolkit and What I’m learning. The projector runs only within the five project scenes. The eSports illustration in `assets/coach.webp` has an inline SVG overlay aligned to the planning board and monitors. Edit it in `index.html` if you change the room. The Wi-Fi illustration shades the coverage around the pointer in every direction. Red indicates greater loss and yellow indicates less. The heatmap uses the floor plan’s wall paths, so the shading travels through doorways and weakens across partitions. The effect is illustrative. Use a mouse, touch or the arrow keys to move it. Escape clears it. The original hill wallpaper is `assets/hill.webp`.



## Performance and rollback

The main illustrations use AVIF with WebP fallbacks. Phones use smaller versions of the campus, coaching room and hill. Replace the AVIF files under new content-specific names when changing artwork, and update their sources in the page. Only those versioned images have long-lived browser caching. The project script loads as the reader approaches the scenes or follows a project link.

[Original portfolio before optimization](https://github.com/zubmkd95/zubportfolio/tree/saved/portfolio-2026-12-23) · [Exact snapshot](https://github.com/zubmkd95/zubportfolio/commit/3d9a01b9bd58cfdba39ff49c9cc8b420f3dd87c3)

To restore the complete original site, create a branch from main, restore the tracked files from the snapshot, then commit the change and merge into main. This keeps later commits in the history.
