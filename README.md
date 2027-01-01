# Zubayr Khan Domun

A bilingual portfolio about enterprise networking, automation and AI. [Open the portfolio](https://zubportfolio.vercel.app/).

The repository root is the editable site. Serve it locally to preview changes. For a production preview, run `node build.mjs` from the root with Node.js 22 or later, then serve `dist/`. No package installation is needed.

## Editing the portfolio

- Edit `index.html` for the introduction, projects, timeline, skills, current learning and links. The About paragraph appears inside the laptop automatically. Its small green cog and the sentence that follows it are in the same paragraph. Keep the five visible totals in the statistics list, which doubles as the counter data.
- Find the Projects section with ID `studio` for hwAIting, Table for Miles, LivingSpace, Bori, Fed for Less, PocketAI, SMU RAG and the planned Containerlab work. Each has a permanent anchor. The app and lab files are separate from this portfolio. The commented locations accept public links or relative paths to future releases. To host an app under this site, put its reviewed web build in a subdirectory such as `projects/hwaiting/` or `projects/table-for-miles/`, and add a normal link to its index.html. The GitHub section below the projects contains the public playbook and repository links.
- The Windows links in Projects download hwAIting from its official site and PocketAI from this deployment. Supply the standalone `downloads/PocketAI.exe` to Vercel separately from Git, or set `PORTFOLIO_POCKETAI_FILE` locally. Keep the source archive private. The build verifies the app's SHA-256. Source-only previews use the live link. For a new release, check the URLs and digest in `build.mjs` and update the link and file size in both languages.
- The email copy action uses the text of the mail link. Change both the email and its mailto URL together.
- Both résumé buttons download the same public Word document. Keep Halifax, NS and the email address. Remove any street address or phone number before updating the file. Keep the document out of Git. Supply it as `resume.docx` in the Vercel deployment or set `PORTFOLIO_RESUME_FILE` to its path for a local build. The build verifies its SHA-256 before publishing. For a new revision, update the digest in `build.mjs` and keep the download filename in sync across the build, HTML and Vercel headers. Source-only previews link to the live file. The previous public PDF URL remains available.
- The social image is `assets/social.jpg`. Set its absolute Open Graph URL to match your host if the site moves. Public link previews need a host that can serve this image to the social platform.
- In `style.css`, the palette and type live at the top. The page uses system fonts and Georgia. The black opening uses bright green for emphasis. On light surfaces the accent changes to a deeper green for legibility.
- The avatar uses a 1086 × 1448 poster. Keep its proportions for the current tracking rig. For a different pose, replace the WebP image, remove the AVIF source and preload, and set `data-static` on the avatar image. The laptop pivot is in the CSS and portfolio script.
- `portfolio.js` controls the laptop zoom, word colouring, packet paths, counter animation, chapter navigation and copy button. The decorative campus illustration and its packet animation use `scenes.js` and `style.css`. Both the campus and the Wi-Fi plan are illustrative. No site network inventory or live campus data is used.
- Motion uses CSS, SVG, Canvas, requestAnimationFrame, IntersectionObserver and ResizeObserver. Scroll down from the avatar to enter the laptop and continue through the page. Scroll back up to pull out. Selecting the laptop or About opens the same view. The page uses ordinary scrolling and native links. The desktop Start menu jumps to each section. The red close button returns to the avatar. Reduced motion uses static hero and text views.
- Edit the French dictionary at the start of `portfolio.js` together with the English text in `index.html`. Each dictionary key matches one text fragment between HTML tags. Keep punctuation and curly apostrophes consistent. The switch works offline and remembers a preference locally when storage is available. The public PDF stays in English.
- The network canvases are decorative. They respond to a cursor or touch in the introduction, What I do, My toolkit and What I’m learning. The projector runs only within the five project scenes. The eSports illustration in `assets/coach.webp` has an inline SVG overlay aligned to the planning board and monitors. Edit it in `index.html` if you change the room. The Wi-Fi illustration shades the coverage around the pointer in every direction. Red indicates greater loss and yellow indicates less. The heatmap uses the floor plan’s wall paths, so the shading travels through doorways and weakens across partitions. The effect is illustrative. Use a mouse, touch or the arrow keys to move it. Escape clears it. The original hill wallpaper is `assets/hill.webp`.



## Performance and rollback

Vercel runs `build.mjs` on each build. It combines the opening scripts, keeps the project scenes separate, and gives scripts, styles and illustrations filenames based on their contents. Browsers can reuse them until a file changes. The résumé and social preview keep their public URLs. The build checks script syntax, links, image references and the PDF, then reports the script and stylesheet sizes. Keep generated files out of Git.

The main illustrations use AVIF with WebP fallbacks. Phones use smaller versions of the campus, coaching room and hill. When updating artwork, update all variants and their source references in the page. The project script loads as the reader approaches the scenes or follows a project link.

[Optimized site before the automated build step](https://github.com/zubmkd95/zubportfolio/tree/saved/optimized-2026-12-23)

[Original portfolio before optimization](https://github.com/zubmkd95/zubportfolio/tree/saved/portfolio-2026-12-23) · [Exact snapshot](https://github.com/zubmkd95/zubportfolio/commit/3d9a01b9bd58cfdba39ff49c9cc8b420f3dd87c3)

To restore the complete original site, create a branch from main, restore the tracked files from the snapshot, then commit the change and merge into main. This keeps later commits in the history.
