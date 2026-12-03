# Yantao's journal

The site exists to share useful and interesting work, the joy of making things, and the thinking behind them. Keep all visitor-facing prose in English. Yantao can edit any part of the website.

## Updating content

- Start with public project repositories under [RtimesC](https://github.com/RtimesC) or sources Yantao has authorized for publication. Compare recent changes with the site's existing entries. Read the relevant code or docs before adding or updating an entry.
- Pin facts to source commits when possible. Say which capabilities are implemented or demonstrated and which are still planned. Preserve existing credit for collaborators and avoid inventing personal experiences or results.
- Keep private source files, credentials, customer records, and personal data outside public prose and assets. Prefer updating an existing article for follow-up work on the same project.
- Use one JSON file per entry in `content/`. The filename order controls project display order. Notes sort by date. Preserve existing slugs so incoming links continue to work.
- Keep author edits when revising generated content. Submit scheduled changes in a draft pull request so Yantao can review the diff and publish on their own schedule.

## Improving the site

Favor changes with a clear benefit to reading, navigation, accessibility, or performance. Keep the interface original and maintain the site's reduced-motion support. For each substantial change, build the site, exercise changed routes and interactions, and check a narrow viewport. A maintenance run can end without changes when there is no material update.

Run `npm run build` to generate `dist/`. Run `npm run preview` to serve the last build on port 3000.
