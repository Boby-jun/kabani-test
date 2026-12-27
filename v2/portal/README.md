# portal-v2: the portals in the new theme (TEST only)

This folder holds only `theme.css` and `theme-fonts/`. It is a styling layer on top of the normal `portal/` pages.
`tools/update-test-site.sh` copies `portal/` to `/v2/portal/` on the test site, adds these two files and links them
after `portal.css` on every page. The live portal (portal.kabanisafaris.com) and its database are never touched.

- Test link: https://boby-jun.github.io/kabani-test/v2/portal/admin.html (demo data in the browser, no sign-in)
- Done so far (admin): sidebar, Trips list, trip editor, Guide trips, Payments, Database, To-do. Phone menu.
- Not done yet: client pages (index, trip), guide pages (guide), sign-in look in real mode, privacy and terms.
- To go live later: copy theme.css + theme-fonts/ into portal/ and add the two link tags. No page markup changes needed.
- Known, also in the current portal: Payments page scrolls sideways a little on a phone.
