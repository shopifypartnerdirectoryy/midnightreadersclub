<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep community feature modules under `src/features/community` and thin file routes under `src/routes`; this shares one reading-room implementation across all books.
- Public catalogue reads use a server publishable client and TanStack Query; private reader writes use the generated browser client with owner-scoped RLS.
- Store editorial content, display benchmarks and genuine reader interactions separately; only genuine records feed competition aggregates.
- Store administrator roles separately and verify them server-side before administration; never infer privileges from profile metadata.
- Keep synopsis-based editorial drafting in the community feature area and store examples as editorial records so they never become reader activity.
- Resolve public book display figures through a shared statistics module: explicitly saved benchmarks override the corresponding display only, while untouched figures fall back to genuine aggregates and competition uses only book_engagement.
- Use periodic TanStack Query refetching for open public catalogue views so administrator saves reach other sessions without exposing private activity or relying on a Realtime subscription.
