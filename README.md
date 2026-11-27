<div align="center">

<img src="web/public/nacli.png" alt="Nacli" width="128" height="128">

# Nacli

**A manager for the whole UnownHash stack: Dragonite, RotomNG, Golbat and Zapdos.**

Run as many Dragonite + RotomNG pairs as you like and manage all of them from one place:
areas, accounts, proxies, modes, schedules, devices and their status, side by side.

[![Docker image](https://github.com/prof-miles0/nacli/actions/workflows/docker.yml/badge.svg)](https://github.com/prof-miles0/nacli/actions/workflows/docker.yml)
[![ghcr.io](https://img.shields.io/badge/ghcr.io-prof--miles0%2Fnacli-2496ED?logo=docker&logoColor=white)](https://github.com/prof-miles0/nacli/pkgs/container/nacli)
![Platforms](https://img.shields.io/badge/platforms-amd64%20%7C%20arm64-lightgrey)
![Node](https://img.shields.io/badge/node-%E2%89%A524-339933?logo=node.js&logoColor=white)

</div>

---

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Nacli's dashboard: every stack's areas on a map, and the accounts across all stacks" width="900">
</p>

## What is Nacli?

[UnownHash](https://github.com/UnownHash) is made of several projects, each with its own
admin or API: [Dragonite](https://github.com/UnownHash/Dragonite-Public) (the scanner),
[RotomNG](https://github.com/UnownHash/RotomNG) (the devices),
[Golbat](https://github.com/UnownHash/Golbat) (the data) and
[Zapdos](https://github.com/UnownHash/Zapdos) (the metrics). Run more than one scanner and you
also get more than one Dragonite and RotomNG to keep an eye on.

Nacli puts all of it behind **one web app with its own login**. Each **stack** is a Dragonite
and the RotomNG it uses; add as many as you run, and Golbat and Zapdos are shared by all of
them. Lists span every stack at once, each stack keeps its colour everywhere, and areas,
modes, schedules and proxies can be copied from one stack to another.

<p align="center">
  <img src="docs/stack.svg" alt="Nacli in front of several Dragonite + RotomNG stacks, the shared Golbat and Zapdos, and the MariaDB server with Golbat's and each Dragonite's database" width="820">
</p>

**Nothing is required.** Every part is optional, and Nacli shows the pages that what you give
it allows: a single RotomNG, a Dragonite on its own, or the whole stack. Secrets never leave
the server; the browser only ever talks to Nacli.

## ✨ Features

### 🗺️ Dashboard

- **One map for every stack**: the areas of every Dragonite, grouped when they are close,
  and, with Golbat, the devices as you zoom in, with the trail of each controller.
- Accounts, Dragonite and Rotom overviews, with charts of workers and throughput.

### 🩺 Status

- Whether every **Dragonite**, **RotomNG**, **Golbat** and **Zapdos** answers, and whether
  Dragonite and RotomNG are **up to date** with their GitHub releases.
- Kōji, Golbat and the global rate limit per Dragonite, with the admin's controls (pause
  or reset the limit, reload proxies, accounts or Dragonite).
- An **alerts box** for anything that needs attention, with their count in amber beside Status in the sidebar.

<p align="center">
  <img src="docs/screenshots/status.png" alt="Status: every Dragonite and RotomNG with its version and health" width="900">
</p>

### 🐉 Dragonite

| Page | What you can do |
|---|---|
| **Accounts** | Totals per stack and state, by level, and one searchable list across every stack, filtered by state, and the free accounts also by token and provider. Add one account or import a CSV. Move accounts to another stack: tick them, or pick how many available ones; their rows go from one Dragonite database to the other and both Dragonites reload their accounts (needs a `database` in both, and the grants below). Delete accounts the same way: tick them, or open one; Dragonite reloads its accounts afterwards (needs its `database` and `DELETE`). With its stack's `database`, click a username to see everything Dragonite stores about it (never its password or token) and edit its level, provider, email, password, warn/suspended/banned/invalid flags, login ban and refresh token; not while a worker is using it. |
| **Areas** | Every area with its live workers. Create, view and edit them (with a map, routes from [Kōji](https://github.com/TurtIeSocks/Koji), every mode), enable or disable them, start or stop quests, and copy or move them between stacks. |
| **Unbound Modes** | Level, Invasion and Scout modes: create, edit, delete and copy them; scout jobs on a map and the scout queue. |
| **Proxies** | Every stack's proxies in one list: add one or import many, copy them to other stacks, enable, disable or delete them. |
| **Scheduler** | Schedules and groups, the run ledger, what is active now, and copying a schedule to another stack. |
| **Metrics** | Dragonite's charts, from Zapdos or from memory. |

<p align="center">
  <img src="docs/screenshots/areas.png" alt="Areas of one stack, with a tab per stack" width="49%">
  <img src="docs/screenshots/area-view.png" alt="An area's map, routes and modes" width="49%">
</p>

### 📱 Rotom

- **Instances**, **Devices**, **Workers**, **Jobs** and **Metrics** for every RotomNG at once.
- Device actions (restart, reboot, logcat…), removing offline devices, controller actions and jobs.

### 🦇 Golbat

- **Statistics** per Dragonite area: quests, Pokémon, invasions, raids, lures and Max battles,
  with their last 24 h when `stats_poll_interval` is set.
- **Spawnpoints** from Golbat's database: every spawnpoint in each Dragonite area on a map,
  coloured by whether its despawn time is known or when it was last seen, or as a density map.
  The share of encounters with a verified despawn time and of Pokémon with IV, from Golbat's `pokemon_area_stats`:
  read every 5 minutes, as Blissey does, and kept 90 days in `state_file` (hourly after a
  week), for all of Golbat's areas, one of them or one of its fences. With it, Blissey's
  "Spawnpoint type" (30 or 60 min spawns, by the time left at the encounter) and the minutes
  left in each, as stacked bars.
  Its tools back up the whole spawnpoint table (a `.sql.gz` that restores the missing rows
  and leaves the rest), and delete spawnpoints by filter (an area, every area or outside
  them all; last seen over N days ago; despawn known or not), after a preview of how many
  match and typing that number to confirm.
- Golbat's charts, from Zapdos or from memory.

<p align="center">
  <img src="docs/screenshots/instances.png" alt="Every RotomNG instance at once" width="49%">
  <img src="docs/screenshots/statistics.png" alt="Golbat statistics per area, with their last 24 h" width="49%">
</p>

### And also

- **Charts without Zapdos**: whatever Zapdos does not cover is kept in memory and saved to
  disk, so a restart keeps the last 24 h.
- **A database connection**: one MariaDB account for Golbat's database and each Dragonite's,
  granted only the tables and actions you use (reads, plus deleting spawnpoints and moving
  accounts), with a DB pill per part in the sidebar.
- **Discord**: the alerts, the devices that stay disconnected and those with free workers
  while their Dragonite is short of them, posted when they start and when they end, to as
  many channels as you want, each with what it should get (`[[discord]]`).
- **Watchdog** (off by default): restarts the devices of the chosen stacks that keep failing,
  with an alert and a Discord message for each restart (`[watchdog]`).
- **Help** in the user menu: how to connect every part of the stack, the database account's
  permissions, and what the running `config.toml` has connected.
- Light and dark themes, and a layout made for phones too.

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="The dashboard on a phone" width="260">
</p>

## 🚀 Quick start

Nacli is published as a Docker image for `linux/amd64` and `linux/arm64`.

1. Create `config/config.toml` from [`config.example.toml`](config.example.toml) (see
   *Configuration* below), and a `data` folder Nacli can write to (it runs as uid 1000):

   ```bash
   mkdir data && sudo chown 1000:1000 data
   ```

2. Run it:

```bash
docker run -d --name nacli -p 7080:7080 \
  -v $PWD/config:/app/config:ro \
  -v $PWD/data:/app/data \
  ghcr.io/prof-miles0/nacli:latest
```

3. Open <http://localhost:7080> and sign in with a user from `config.toml`.

Or with Docker Compose, starting from [`compose.example.yml`](compose.example.yml):

```bash
cp compose.example.yml compose.yml
docker compose up -d
```

| Tag | Points to |
|---|---|
| `latest`, `main` | The latest build of the `main` branch |
| `sha-<commit>` | That exact commit |
| `1.2.3`, `1.2`, `1` | A `v1.2.3` release, and the latest of its minor and major version |

> [!NOTE]
> **Edit `config.toml` without restarting.** With the `config` folder mounted, as above,
> Nacli picks up every save on its own: new stacks, users, URLs or secrets apply within a
> second, with no container restart. Only `listen` and `state_file` need one. Mount the
> **folder**, not the file alone: editors that save by replacing the file would leave the
> container reading the old one.

> [!TIP]
> Set a fixed `session_secret` so people stay signed in when the container restarts, and
> keep `listen = "0.0.0.0:7080"` (the default) so the container is reachable.

## ⚙️ Configuration

Everything lives in one `config.toml`. A minimal one, for a single stack:

```toml
[server]
session_secret = "a-long-random-string"

[map]                              # basemap for every map
style_url = "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
style_url_dark = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
tiles_attribution = "&copy; OpenStreetMap &copy; CARTO"

[[users]]
username = "admin"
password = "change-this-password"

[[stack]]
name = "Alpha"

[stack.dragonite]
url = "http://10.0.0.10:7272"      # Dragonite's API (or its admin + "/api")

[stack.rotom]
url = "http://10.0.0.10:7072"      # RotomNG http_listener, without /api
api_secret = "..."                 # its http_listener.secret
```

<details>
<summary><b>Every section and option</b></summary>

#### `[server]`

| Key | Default | |
|---|---|---|
| `title` | `"Nacli"` | Name shown in the app. |
| `public_url` | — | Nacli's address as people open it (e.g. `"https://nacli.example.com"`), so Discord messages carry buttons to their page (and Help). |
| `listen` | `"0.0.0.0:7080"` | Address and port to listen on. |
| `session_secret` | random | Signs session cookies. If empty, one is generated at startup and sessions are lost on restart. |
| `session_ttl` | `"24h"` | How long a sign-in lasts. |
| `secure_cookies` | `false` | Mark the cookie `Secure`; also on automatically behind a proxy sending `X-Forwarded-Proto: https`. |
| `poll_interval` | `"30s"` | How often the metrics of RotomNG, Dragonite and Golbat are read for the history in memory (only for those Zapdos does not cover). At least `"30s"`. |
| `request_timeout` | `"8s"` | Longest wait for any instance. |
| `history_retention` | `"24h"` | Chart history kept in memory, for every instance Zapdos does not cover. |
| `state_file` | `"data/state.json.gz"` | Where the histories kept in memory (charts and Statistics) are saved on exit and every 5 minutes, and loaded at start. Relative to the working folder (`/app/data` in Docker). `""` keeps them in memory only. |

#### `[[users]]`

One block per person who can sign in: `username` and `password`.

#### `[[stack]]`

One block per deployment, with a `name` and its RotomNG, its Dragonite or both. Nacli checks
that a Dragonite's controllers reach the Rotom of its own stack by the name each Dragonite
reports (with its `url`), so the stack's `name` can be anything.

- **`[stack.rotom]`** (optional): `url` (root of the `http_listener`, **without** `/api`), `api_secret`
  and, optionally, `zapdos_instance`, `headers` and
  `basic_auth = { username = "...", password = "..." }` for a proxy in front.
- **`[stack.dragonite]`** (optional): `url` of its API, either Dragonite's own
  (`http://host:7272`) or its admin plus `/api`; and optionally `zapdos_instance`, `api_secret`
  (sent as `X-Dragonite-Admin-Secret`), `headers` and `basic_auth`. With a `url`, the
  Accounts, Areas, Unbound Modes, Proxies, Scheduler and Status pages are enabled, and the
  controls act on that Dragonite. `database` (optional, needs `[database]`) names its
  database on that server, used to move accounts between stacks and to view and edit one; a DB pill next to Dragonite
  in the sidebar shows whether each one can be read. RotomNG has no database.

`zapdos_instance` is each instance's `instance` label in Zapdos, and it only counts
with `[zapdos]` (see below).

#### `[map]`

The basemap for **every map in Nacli**: the Dashboard (devices, geofences and trails) and
Unbound Modes (scout jobs). Configure it: without it the maps only draw their points on a
plain background, with no streets. `style_url` (vector, MapLibre GL) and optionally
`style_url_dark`, or `tiles_url` (raster); `carto_key` is appended as `api_key` to CARTO
URLs, and `tiles_attribution` is shown on the map. The browser loads tiles directly, so use
public URLs and a client key. The example uses CARTO's Voyager and Dark Matter styles.

#### `[golbat]` (optional)

- `url` and `api_secret`: Golbat's API. Enables the devices on the Dashboard map (with their
  trails), Golbat's state on Status, and the Golbat Metrics page from memory.
- `zapdos_instance` (optional): its `instance` label in Zapdos, for the Metrics page to
  draw the stored data.
- `stats_poll_interval` (optional, needs `url`): how often the Statistics figures are taken
  to chart their last 24 h (kept in memory). Empty or missing: no history. At least `"5m"`.
- `database` (optional, needs `[database]`): the name of Golbat's database on that server.
  Enables the Spawnpoints and Encounters pages, and a DB pill next to Golbat in the sidebar.

#### `[database]` (optional)

The MariaDB server of the stack: `host`, `port` (default 3306), `username` and `password`.
Each part names its own database on it: `database` in `[golbat]` and in each
`[stack.dragonite]`. Its address and password never reach the browser.

To connect it:

1. Make MariaDB reachable from Nacli: its `bind-address` must not be only `127.0.0.1` when
   Nacli runs on another host or in Docker, and port 3306 must be open from Nacli's host.
2. Give Nacli an account of its own (not Golbat's or Dragonite's). Nacli **reads and
   writes** in these databases, but only touches three tables, so grant table by table and
   only for the features you use:

   | Database | Table | Grant | For | Without it |
   |---|---|---|---|---|
   | Golbat | `spawnpoint` | `SELECT` | Spawnpoints page, spawnpoint backup, DB pill | No Spawnpoints page; the pill turns orange |
   | Golbat | `pokemon_area_stats` | `SELECT` | Encounters page | No Encounters history |
   | Golbat | `spawnpoint` | `DELETE` | Deleting spawnpoints (Spawnpoints › Delete) | The delete tool refuses |
   | Each Dragonite | `account` | `SELECT` | DB pill, moving accounts, viewing one | The pill turns orange |
   | Each Dragonite | `account` | `INSERT`, `DELETE` | Moving accounts between stacks (Accounts › Move); deleting accounts needs only `DELETE` | Moving or deleting refuses, nothing changes |
   | Each Dragonite | `account` | `UPDATE` | Editing an account (click its username in Accounts) | Saving refuses, nothing changes |

   For example, with everything (leave out the lines you don't need), run as an administrator:

   ```sql
   CREATE USER IF NOT EXISTS 'nacli'@'%' IDENTIFIED BY 'a-long-random-password';

   -- Golbat
   GRANT SELECT ON golbat.spawnpoint TO 'nacli'@'%';
   GRANT SELECT ON golbat.pokemon_area_stats TO 'nacli'@'%';
   GRANT DELETE ON golbat.spawnpoint TO 'nacli'@'%';                    -- deleting spawnpoints

   -- Each Dragonite with a database
   GRANT SELECT ON dragonite_alpha.account TO 'nacli'@'%';
   GRANT INSERT, DELETE ON dragonite_alpha.account TO 'nacli'@'%';      -- moving and deleting accounts
   GRANT UPDATE ON dragonite_alpha.account TO 'nacli'@'%';              -- editing accounts

   SHOW GRANTS FOR 'nacli'@'%';
   ```

   **Grant to the account Nacli really logs in as.** MariaDB names an account by user *and*
   host: `'nacli'@'%'`, `'nacli'@'localhost'` and `'nacli'@'172.18.0.%'` are three different
   accounts, and grants given to one do nothing for the others. If the user already exists,
   `SELECT user, host FROM mysql.user` shows its host. Easier: once `[database]` is in
   `config.toml`, the Help page asks the server which account Nacli is matched to and writes
   these lines for it and for your database names, ready to paste.

   Nacli never creates, alters or drops tables, and never writes to any other table. Moving
   accounts copies each row to the other Dragonite's `account` table and deletes it from the
   first in one transaction, so a failure leaves both as they were.
3. Add `[database]` and the `database` names to `config.toml` and save. The DB pills in the
   sidebar turn green; orange when the server answers but a database or table is not granted
   (or missing), red when it cannot be reached. Hover for the reason, click for the Help step.

The **Help** page (user menu, top right) walks through connecting every part of the stack,
with these permissions, and lists what the running `config.toml` has connected.

#### `[zapdos]` (optional)

[Zapdos](https://github.com/UnownHash/Zapdos) is UnownHash's metrics stack: vmagent scrapes
RotomNG, Dragonite and Golbat into VictoriaMetrics, with Grafana on top. Point `url` at its
VictoriaMetrics (port 8428) and the charts come from there, up to 30 days. Also
`username`/`password` or `bearer_token`, `instance_label` (default `instance`) and an
optional `selector` added to every query.

For every instance Zapdos does not cover, Nacli keeps the last `history_retention`
(24 h) in memory, by reading its metrics every `poll_interval`: RotomNG's `/api/metrics`, and
Dragonite's and Golbat's `/metrics` (Dragonite's needs its own `url`, not the admin's). An instance's charts come from Zapdos when its `zapdos_instance` has any data
there in the last 30 days; **without `[zapdos]`, without a `zapdos_instance`, or with one that has no data,
they come from memory**. Nacli checks at startup, whenever `config.toml` changes and every
5 minutes; when an instance in Zapdos has sent nothing for 30 minutes, its charts stay on Zapdos
and a warning asks to check that Zapdos still scrapes it. The memory history and the
Statistics one are saved to `state_file` on exit and every 5 minutes, and loaded at start, so
a restart keeps the charts. Rotom's charts can mix both.

#### `[[discord]]` (optional)

Posts problems to Discord channels, one `[[discord]]` per webhook (channel settings ›
Integrations › Webhooks), each with what it should get. A problem is posted when it starts and
again when it ends, once two checks a minute apart agree, so a blip posts nothing; what was
posted is kept in `state_file`, so a restart does not post it again. Each one is a coloured
card with its stack and its time in each reader's own time zone; with `[server] public_url`,
it carries buttons to its page in Nacli (and to Help, for an alert).

| Key | Default | |
|---|---|---|
| `webhook_url` | — | The webhook's address. A secret: it stays on the server and is never logged. |
| `name` | `"webhook 1"`… | Its name in Help and the logs. |
| `send` | all four | Some of `"alerts"` (the Status page's), `"devices"` (enabled devices that stay disconnected), `"underused"` (connected devices with free workers while their stack's Dragonite is short of workers: its areas and modes want more than they have) and `"watchdog"` (the devices the watchdog restarts, posted at once). |
| `level` | `"warning"` | `"critical"` posts only the critical alerts. |
| `stacks` | every one | Only the problems of these `[[stack]]` names. Problems of no stack (Golbat, duplicated accounts) go only to webhooks without `stacks`. |
| `mention` | — | Put before each new problem, e.g. `"@here"` or `"<@&role id>"`. |
| `device_offline_after` | `"5m"` | How long a device must stay disconnected (at least `"1m"`). Devices of a RotomNG that does not answer are left out: its own alert says so. |
| `underused_after` | `"10m"` | How long a device must stay underused (at least `"1m"`). |
| `remind_every` | never | Post the problems still open again this often, e.g. `"6h"`. |

```toml
[[discord]]                  # everything, for the admins
name = "Admins"
webhook_url = "https://discord.com/api/webhooks/…"

[[discord]]                  # one stack's critical alerts and its devices, with a ping
name = "Alpha"
webhook_url = "https://discord.com/api/webhooks/…"
send = ["alerts", "devices", "underused"]
level = "critical"
stacks = ["Alpha"]
mention = "@here"
```

Help › Discord lists the webhooks, with a button that sends each a test message.

#### `[watchdog]` (optional, off by default)

Restarts the devices of the chosen stacks when they keep failing while connected to Rotom:
no worker connected (`no_workers`), or Dragonite workers on it that have sent no data
(`no_data`). A disconnected device cannot be restarted (Rotom reaches it through its
connection); `[[discord]]`'s `devices` reports those. It holds back when most of a stack's
devices fail at once (that is its Dragonite or the network), and each restart shows on Status
for an hour and goes to the webhooks that send `"watchdog"`.

| Key | Default | |
|---|---|---|
| `enabled` | `false` | Nothing happens until it is `true`. |
| `stacks` | — | The `[[stack]]` names it looks after (needed when enabled). |
| `checks` | both | Some of `"no_workers"` and `"no_data"`. |
| `failing_for` | `"10m"` | How long a device must keep failing (at least `"3m"`). |
| `action` | `"restart"` | `"restart"` restarts the app, `"reboot"` the whole device. |
| `cooldown` | `"30m"` | Least time between two restarts of one device (at least `"10m"`). |
| `max_per_day` | `6` | Most restarts of one device in 24 h. |
| `dry_run` | `false` | Only say what it would do: alerts and messages, no restart. |

</details>

See [`config.example.toml`](config.example.toml) for a commented example of everything.

## 🛠️ Running from source

Requires Node.js 24 or newer (`.nvmrc` pins it for nvm).

```bash
cp config.example.toml config.toml   # then edit it
npm install
npm run build
npm start                            # http://localhost:7080
```

For development, with hot reload (frontend on `:5173`, API on `:7080`):

```bash
npm run dev
```

`npm run typecheck` checks the whole project. To build the image yourself:
`docker build -t nacli .`

## 🧩 How it works

```mermaid
flowchart LR
    B["Browser"] -- "session cookie" --> N["Nacli<br/>(Node + Hono)"]
    subgraph S1["Stack 1"]
      D1["Dragonite"]
      R1["RotomNG"]
    end
    subgraph S2["Stack 2 … N"]
      D2["Dragonite"]
      R2["RotomNG"]
    end
    N -- "API" --> D1 & D2
    N -- "status, actions" --> R1 & R2
    N -- "devices, statistics" --> G["Golbat"]
    N -- "SQL: reads, and writes for deleting spawnpoints and moving, editing or deleting accounts" --> M[("MariaDB<br/>(Golbat + Dragonite DBs)")]
    N -- "PromQL" --> V[("Zapdos<br/>(VictoriaMetrics)")]
    N -. "release checks" .-> GH["GitHub"]
```

- The **server** (`server/`, Node + [Hono](https://hono.dev)) talks to each RotomNG and
  Dragonite API on demand, when a page needs it (RotomNG's answers are shared for 3 s), and
  asks Zapdos for the charts. Only for the instances Zapdos does not cover
  does it read their metrics regularly, to keep the last 24 h in memory (saved to
  `state_file` on exit and every 5 minutes, so a restart keeps them).
- The **web app** (`web/`, React + Vite + Tailwind) only ever talks to Nacli's `/api`.
- `shared/` holds the types both sides use.

## 🔒 Security

- **Secrets stay on the server.** Instance secrets, account passwords and tokens, and proxy
  credentials never reach the browser.
- **Everything under `/api` needs a session**, except signing in and out. The session is an
  `HttpOnly`, `SameSite=Strict` cookie signed with `session_secret`.
- **Requests that change anything** also need an `X-Nacli` header, so another site cannot
  make them with your cookie.
- **Sign-in is rate-limited**: 10 failed attempts per 5 minutes per IP.
- **Rotom actions** go through an allowlist of operations; anything else is refused.
- Every change made through Nacli is **logged** with the user who made it.

## 📁 Project layout

```
server/        API server: config, auth, RotomNG, Dragonite, Golbat, Zapdos and MariaDB
shared/        Types shared by the server and the web app
web/           React app (pages, components, styles)
docs/          The README's diagram and screenshots
Dockerfile     Two-stage image: build on Debian, run on Alpine as a non-root user
.github/       Workflow that builds and publishes the image to ghcr.io
```

---

<div align="center">
<sub>Nacli is an independent project, not affiliated with UnownHash, Niantic or The Pokémon Company.</sub>
</div>
