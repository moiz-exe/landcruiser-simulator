<!-- README for MOIZ-EXE / Land Cruiser Pakistan Simulator -->

<div align="center">
  <img src="docs/assets/hero.svg" alt="Land Cruiser Pakistan Simulator — cinematic mountain-drive illustration" width="100%">

  <h1>Land Cruiser Pakistan Simulator</h1>
  <p><strong>Explore. Drive. Discover.</strong></p>
  <p>A browser-based 3D driving project inspired by the roads, landscapes and off-road adventures of Pakistan.</p>

  <p>
    <a href="https://github.com/moiz-exe/landcruiser-simulator"><img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub repository"></a>
    <img src="https://img.shields.io/badge/Platform-Web-2d8b70?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Web platform">
    <img src="https://img.shields.io/badge/3D-Three.js-111111?style=for-the-badge&logo=threedotjs" alt="Three.js">
    <img src="https://img.shields.io/badge/Status-Developing-e59b42?style=for-the-badge" alt="In development">
  </p>
  <p><a href="https://github.com/moiz-exe/landcruiser-simulator">Source code</a> · <a href="#-getting-started">Run locally</a> · <a href="#-roadmap">Roadmap</a></p>
</div>

---

## 🌄 About

**Land Cruiser Pakistan Simulator** is an experimental 3D driving experience built for the browser. The project brings together a Land Cruiser-inspired vehicle, multiple driving environments and interactive simulation systems.

The long-term vision is to create an immersive Pakistan-focused driving simulator: from city roads and highways to mountain routes, deserts and challenging off-road terrain — without requiring a traditional game download.

> This is an evolving independent project. The current build is a work in progress, and its physics and visuals are still being improved.

## 🚙 Simulation status

The current playable build uses a browser-based Three.js scene and a kinematic driving model. The 2025 Pakistan ZX petrol torque response uses a tested curve anchored to Toyota Indus published peak torque and power figures; values between/after published points remain clearly marked estimates. A tested damped response now drives all four live wheel-contact offsets over sampled terrain. This improves visual wheel articulation but is not a rigid-body suspension-force simulation. The four-corner spring/damper force foundation remains separate from the live chassis. Vehicle visuals are still procedural. A right-hand-drive seven-seat cockpit blockout and Dark Red ZX interior default are present, but their details are not yet OEM-validated. The inspected licensed donor model is LHD and is not approved for runtime integration.

## 🖼️ Visual overview

<img src="docs/assets/systems-overview.svg" alt="Infographic showing vehicle, environment and simulation systems" width="100%">

### Gameplay screenshots

Real in-game screenshots are not yet included in this repository. The graphics above are original project illustrations, not screenshots or representations of captured gameplay. Actual screenshots should be added here as the simulator is captured and tested.

Suggested screenshot locations:

| Screenshot | Suggested file |
|---|---|
| Main menu / vehicle showcase | `docs/screenshots/main-menu.png` |
| Third-person driving view | `docs/screenshots/third-person.png` |
| Cockpit and dashboard | `docs/screenshots/cockpit.png` |
| Mountain / off-road environment | `docs/screenshots/off-road.png` |
| Garage and customization | `docs/screenshots/garage.png` |

## 🎮 Features

### 🚙 Vehicle experience
- Land Cruiser 300-inspired procedural 3D vehicle.
- Cockpit and dashboard view.
- Multiple camera perspectives.
- Vehicle customization options, with garage preferences saved locally between visits.
- Keyboard and touch-oriented controls.
- Driving modes and transfer-case controls, including 4H and 4L.
- Differential lock and crawl-control concepts.
- Vehicle damage and driving effects.

### 🏔️ Environments
- City and village-inspired areas.
- Highways and open roads.
- Mountain landscapes.
- Desert terrain.
- Off-road driving areas.
- Dynamic weather and day/night visuals.

### ⚙️ Simulation systems
- Traffic and surrounding vehicle behavior.
- Vehicle movement and collision handling.
- Particle and environmental effects.
- Synthesized engine and driving audio.
- Interactive driving interface.

*The availability and behavior of individual features may change as development continues.*

## 🧭 Project vision

The goal is to grow the simulator through several development stages:

1. **Driving foundation** — dependable steering, braking, acceleration and camera controls.
2. **Vehicle simulation** — improved suspension, tire grip, drivetrain behavior and terrain response.
3. **Pakistan-inspired world** — recognizable roads, landscapes, villages and mountain routes.
4. **Vehicle variety** — more vehicles, configurations and customization.
5. **Performance and accessibility** — smoother desktop and mobile browser experiences.

## 🛠️ Technology

| Technology | Role |
|---|---|
| HTML5 | Application structure |
| CSS | Interface and presentation |
| JavaScript | Game and simulation logic |
| Three.js | 3D rendering |
| WebGL | Hardware-accelerated graphics |
| Web Audio API | Procedural audio |
| Vite / React tooling | Project development setup |
| GitHub Pages | Hosting / deployment |

## 🚀 Getting started

### Requirements
- A modern desktop browser with WebGL support.
- [Git](https://git-scm.com/) installed.
- [Node.js](https://nodejs.org/) for the Vite development workflow.

### 1. Clone the repository

```bash
git clone https://github.com/moiz-exe/landcruiser-simulator.git
cd landcruiser-simulator
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

### Alternative: serve the standalone HTML

If you are working directly with the standalone HTML build, you can use Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## 🎛️ Controls

Controls may vary by build. Check the in-game control hints for the current bindings. The project is being developed with keyboard and touch input in mind.

## 🗺️ Roadmap

- [x] Initial browser-based 3D driving build
- [x] Land Cruiser-inspired procedural vehicle
- [x] Multiple environment concepts
- [x] Cockpit and camera perspectives
- [x] Weather and day/night effects
- [x] Initial traffic and collision systems
- [ ] Capture and publish real gameplay screenshots
- [ ] Improve steering, braking and acceleration response
- [x] Add tested damped response to all four live wheel-contact offsets
- [ ] Integrate suspension forces into a rigid-body chassis and calibrate tire behavior
- [ ] Improve collision and vehicle recovery systems
- [ ] Add detailed, properly licensed 3D vehicle assets
- [ ] Expand Pakistan-inspired roads and locations
- [ ] Improve mobile performance and touch controls
- [ ] Add more vehicles, missions and driving challenges
- [x] Add repeatable vehicle geometry, profile persistence and browser startup tests

## 🤝 Contributing

Ideas, bug reports and pull requests are welcome.

1. Fork the repository.
2. Create a branch for your change.
3. Make and test your changes.
4. Open a pull request with a clear explanation and screenshots or a short recording when relevant.

Please keep changes focused and document any third-party assets or libraries you introduce.

## ⚖️ Disclaimer

This is an independent, unofficial fan project. It is not affiliated with, endorsed by or sponsored by Toyota Motor Corporation. Toyota and Land Cruiser are trademarks of their respective owners.

Any third-party models, textures, sounds or other assets added to the project must be used in accordance with their licenses and attribution requirements.

## 👨‍💻 Developer

**MOIZ-EXE**

- GitHub: [@moiz-exe](https://github.com/moiz-exe)
- Repository: [landcruiser-simulator](https://github.com/moiz-exe/landcruiser-simulator)

---

<div align="center">
  <sub>Built with curiosity, code and a passion for driving. 🚙</sub>
</div>
