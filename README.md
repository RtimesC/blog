# Yantao's developer journal

An English-language site for robotics projects, software, and the process of making things.

## Development

Use Node.js 20+ and Python 3. There are no package dependencies.

```sh
npm run dev
```

The preview listens on port 3000. Run `npm run build` after editing to regenerate the pages. The deployable output is `dist/`.

## Editing an entry

Edit the corresponding file in `content/`, or copy an entry to create a new one. Each entry has a stable `slug`, a `type` of `project` or `note`, a title, topic, summary, ISO date, sections, and a list of source links. Project entries set a `category` for the homepage filter and may choose an existing illustration with `art`. Notes can link to another entry with `related`.

[AGENTS.md](AGENTS.md) describes how Codex should verify source material, propose changes, and preserve Yantao's edits. Scheduled maintenance needs access to the website repository and the source repositories in the environment that runs it.

The ReasonNav cover is a generated concept illustration. It depicts an imagined rover.
