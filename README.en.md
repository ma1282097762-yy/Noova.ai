<p align="center">
  <img src="docs/images/noobi-app-icon.png" width="128" height="128" alt="The Noova.ai platypus winks and holds up a mint-green controller">
</p>

<h1 align="center">Noova.ai</h1>
<p align="center"><strong>Build, playtest and refine a game on your Mac by describing what you want.</strong></p>
<p align="center">
  <a href="README.zh-CN.md" lang="zh-CN">简体中文</a> ·
  <a href="https://github.com/ma1282097762-yy/Noova.ai/archive/refs/heads/main.zip">Download source</a> ·
  <a href="#run-on-macos">Run on macOS</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture (Chinese)</a>
</p>

Noova.ai is a desktop studio for making games with AI. Start with a description of a mechanic or a character reference. The studio chooses a web or Godot 4 project and creates editable files on your Mac. After the first playtest, describe what you want to change and keep working in the same project.

## Inside the studio

| Stage | What you can do |
| --- | --- |
| Design | Describe the player's goal, controls and visual style. Attach references or design files and follow the tasks in the production timeline. |
| Assets | Browse character art, listen to sound effects and inspect models. Drag in your own images or retry an individual asset that failed to generate. |
| Implementation | Preview the game, inspect files and code changes, and review approval requests in the same window. |
| Playtesting | Play the game yourself or review screenshots and input feedback from automated tests. Describe your next change in the project. |

### Try a mountain delivery game

> Make a game about delivering a letter to a mountain cabin before sunset. The player has to jump across three broken bridges along the way.

If you've drawn the cabin, attach it as an art reference. Try the first jump in the preview. If the character drops too quickly, ask for one precise change: “Keep the level layout and let the player stay in the air a little longer.”

The automated playtest report shows what appeared on screen after an input and records runtime errors. When a build or playtest uncovers a problem, the studio passes the findings back for repair and checks the revised game.

## Workshop companions

Choose a companion in Settings, such as the Classic Producer, Mosslight Ranger or Starforge Engineer. They type, paint, inspect and playtest as work progresses. To see what actually changed, open the file tree and compare the game with its playtest screenshots.

| Classic Workshop | Starforge Workshop |
| :---: | :---: |
| ![Wooden workbenches, a tabletop map and an arcade cabinet](docs/images/classic-workshop.png) | ![Blueprints and a star chart in a blue-lit machine shop](docs/images/starforge-workshop.png) |

## Run on macOS

For the first launch, install Node.js 22 and npm. Download and unzip the source, open a terminal in the folder containing `package.json`, then run:

```sh
npm ci
npm run dev
```

On subsequent launches, run `npm run dev` from the same folder.

Open **Settings → Codex account** (设置 → Codex 账户) and sign in with your own account. Enter a game idea on the home screen to start. Image generation can use Codex ImageGen or an image service you configure. For Godot projects, install Godot 4 and the Web export templates matching your editor version.

## What counts toward usage?

Opening a finished game for a friend to play in the local preview uses no Codex generation quota by itself. Asking the studio to “make the jump feel lighter” starts another round of AI work.

| Action | Where usage is counted |
| --- | --- |
| Submit an idea or request a change | Planning, implementation and review use the signed-in Codex account. A single request can involve several steps, and repairs after review or playtesting can add usage. There is no fixed amount per game. |
| Generate images, audio or 3D assets | Codex ImageGen is subject to the signed-in account’s image generation access and limits. External services you configure apply their own account limits and billing rules. Regenerating an asset can call the service again. |
| Inspect local files or preview a finished game | These actions do not request AI generation on their own. |

To keep usage manageable, try one small level with the core mechanic first. Play it before adding characters, music or scenery. If only one asset needs another pass, retry it individually in the asset panel.

## Save and resume

Game files live in the local workspace you chose when creating the project. Reopen Noova.ai under the same macOS user and select the game to keep editing or show its preview. Each user signs in and saves projects on their own computer. To move a game to another Mac, transfer its project files separately.
