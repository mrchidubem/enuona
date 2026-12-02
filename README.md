# Enuona

**Security, people and money for estates, on one system:** the control room, the gate, the patrol and every household.

**[Open the prototype](https://enuona.josephokafor.workers.dev)** · in progress

<p>
  <img alt="Enuona's estate dashboard: today's visitors, alarms and dues" src="docs/screens/enuona.webp" width="66%">
  <img alt="Enuona on a phone" src="docs/screens/enuona-phone.webp" width="22%">
</p>

## What it covers

- **The gate:** visitors admitted by the guard or by USSD from any phone, with every entry on the record.
- **Alarms and incidents:** a resident's alarm reaches the control room and stays on screen until someone answers it.
- **Patrols:** the guards on the estate map, and the record of each round.
- **Dues and people:** what each household owes, and who lives where.

## Where it stands

This is a **clickable prototype on sample data**: every screen of the design, working in the browser, in light and dark. The services behind it are being built next.

| Folder | What it is |
|:--|:--|
| `site/` | The prototype, served as static files from Cloudflare's edge (`site/wrangler.jsonc`) |
| `design/` | The design source and a screenshot of every screen |
| `design-system/` | The script that builds the design tokens |

```sh
cd site
npx wrangler dev      # the prototype on your machine
npx wrangler deploy
```
