# Notion Nation

I keep my projects in Notion. When I sit down to work, I want to see what I planned for today, which deadlines are close, and which projects I left without a date. Notion Nation puts those answers on one page.

## Try the demo

Run `npm ci` and `npm run dev` without a token, then visit [the dashboard](http://127.0.0.1:3000). Click a project to read its brief, switch the activity chart to 30 days, or filter the calendar by type.

Production builds always use fictional projects dated relative to today. You can deploy the repository to Vercel with the default Next.js settings and no environment variables. Keep your Notion credentials on your own computer.

## What you can do

- Open a project from today's list and jump straight to its Notion page.
- Find active projects without dates and browse ideas grouped by type.
- Filter the monthly calendar by status or project type.
- Compare project starts, completions, and activity over 7 or 30 days.

The dashboard reads from Notion every five minutes. Click **Refresh** to fetch changes sooner. It uses Tashkent time for today's date. A streak counts consecutive days covered by project date ranges, so it measures scheduled activity.

## Connect your own Notion database locally

Use Node.js 20.9 or newer and npm.

```sh
git clone https://github.com/sngx762/notionation.git
cd notionation
npm ci
cp .env.example .env.local
```

1. Create a Notion internal integration with **Read content** access.
2. Open your project database in Notion and add the integration under **Connections**.
3. In `.env.local`, set `NOTION_TOKEN` and `NOTION_DATA_SOURCE_ID`. If the database has a single data source, you can use `NOTION_DATABASE_ID` instead.
4. Run `npm run dev` and open [the dashboard](http://127.0.0.1:3000).

**Privacy:** The token stays on the server. Anyone who can reach `/api/projects` can read the project data it returns, including notes and links. Keep the development server on localhost. Set `DEMO_MODE=true` to preview sample data locally. Keep `.env.local` private.

## Notion setup

The property names match my own database. Start with the first three fields. The rest are optional. You can change the mapping in [lib/notion.js](lib/notion.js).

| Property | Notion type | Purpose |
| --- | --- | --- |
| `Name` | Title | Project name |
| `Status` | Status or Select | Dashboard grouping |
| `Период работы` | Date or date range | Calendar and streaks |
| `Дата завершения` | Date | Completion statistics |
| `Deadline` or `Дедлайн` | Date | Upcoming deadlines |
| `тип` | Select | Calendar filters and idea groups |
| `Notes` | Text | Project notes |
| `Link`, `Google Drive` | URL | Project resources |
| `времени затрачено` | Number | Recorded time |

The status labels are `Идея` (idea), `В работе` (in progress), `Доработка` (refinement), `Готово` (done), and `Заброшено` (abandoned). Emoji prefixes work too.

To check your setup, add a project with status `В работе` and a date range that includes today. Refresh the dashboard and look for it in both **Project focus** and **Project Calendar**.

## Development

Built with Next.js, React, and the Notion JavaScript SDK. The [API route](app/api/projects/route.js) reads the database, and [analytics.js](lib/analytics.js) calculates the dashboard statistics.

Run `npm test` for the date and analytics tests, or `npm run build` to check the production build.
