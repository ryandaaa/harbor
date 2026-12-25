<p align="center">
  <img src="media/logo.svg" alt="Breakwater: Harbor Run" width="460">
</p>

# Breakwater: Harbor Run

A mobile-first, endless 3D zombie shooter set on a harbor road. Start with a single infantry unit, multiply and merge your troops, unlock weapons, and hold the line as the waves get harder.

[Play the browser game](https://breakwater-harbor-run.chirpypersimmon64.chatgpt.site)

![Breakwater cover art](media/share.jpg)

## Gameplay

- Move left and right to defend the road while your troops fire automatically.
- Cross multiplier gates to grow your army; merge infantry, tanks, and drones into stronger units.
- Break supply crates to unlock weapons, and choose upgrades after boss encounters.
- Stop zombies before they reach the rear defense line. Every breach can cost HP.
- Complete a wave to restore one HP (up to five). Invulnerability after damage decreases with each wave, down to 0.3 seconds.
- Survive as long as possible against runners, explosive zombies, and increasingly difficult bosses.

On touchscreens, drag your finger horizontally. On desktop, use **A/D** or **←/→**; press **Esc** to pause.

## Build from source

The game is built with JavaScript, Three.js, and esbuild. The 3D models are packed in a local GLB file, and the Android app uses Capacitor. No backend is required for gameplay.

Install Node.js 22 or newer and npm:

```sh
git clone https://github.com/ryandaaa/harbor.git
cd harbor
npm ci
npm run build
python3 -m http.server 8080 --directory dist
```

Open `http://localhost:8080`. The build works without audio files. For static hosting, publish the generated `dist/` directory. No deployment or custom domain is required to run locally.

Run the game and audio-routing tests:

```sh
npm test
```

## Android

Requires JDK 21, Android SDK Platform 35, Android build-tools, and a recent Android System WebView.

```sh
npm ci
npm run android:debug
```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`. The wrapper uses Capacitor 7, with a portrait immersive game screen and a minimum SDK of 23. The APK contains the built web assets and does not need a hosted game server.

The repository does not include a signing key. Gradle uses a local debug key for testing; sign production builds with your own release key.

## Audio

The original game audio was created using:

- **Sound effects:** ElevenLabs (26 effects)
- **Background music:** Suno — “Surf-Spike Dash”

The original recordings are **not included** in this repository and are not covered by its GPL license. The public build works silently by default. If you have separately authorized audio, place the effect files in `sfx/` using the names listed in `sound.js`, and the music at `media/surf-spike-dash.mp3`. Rebuild to include only the files you supply. Do not redistribute audio without the necessary rights.

## Credits and license

Created by [Ryanda](https://github.com/ryandaaa), with AI-assisted development. Game-specific source code and original non-audio game assets are licensed under [GNU GPL v3.0 only](LICENSE).

Third-party components remain under their respective licenses: [Three.js](THREE-LICENSE.txt), [Lilita One](media/lilita-license.txt), [Barlow Condensed](media/barlow-license.txt), [Font Awesome](media/icons-license.txt), and the dependencies listed in `package.json`.
