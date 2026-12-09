# VAJRA — The Journey Beyond

Install Node 24, run `npm ci` and `npm run dev`. The development server uses SQLite for contact submissions. Run `npx tsc --noEmit` and `npm run build` to produce the portfolio and its Worker handler.

Portfolio text, project links and exhibit statuses live in `src/data.ts`. The scene graph and camera path are in `src/realm.ts`. The GPU and software renderers share the same geometry. The recruiter entry point is `/?view=recruiter`.

The deployment manifest declares the D1 binding `DB`. Apply `drizzle/0000_contact.sql` before serving the Worker on another host. The form writes to the messages table. Delivery to a mail service is not configured. Read submissions through your database administration interface. Local development uses the ignored `.preview-inbox.sqlite` database.

The reproduced dashboard is from slide 6 of Vajra's Disaster Dhost deck. The Origin portrait uses Vajra’s supplied photo. The walking companion uses eight reference-based character poses in the 3D scene. The résumé is the supplied PDF. The other project demos are interactive workflow illustrations.
