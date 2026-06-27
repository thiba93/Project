const fs = require('fs');
const path = require('path');

const DEFAULT_SETTINGS = {
  language: 'fr',
  theme: 'light',
  closeToTray: false,
  windowBounds: {
    width: 1280,
    height: 820
  }
};

class SettingsStore {
  constructor() {
    this.filePath = null;
    this.data = { ...DEFAULT_SETTINGS };
  }

  init(app) {
    this.filePath = path.join(app.getPath('userData'), 'settings.json');
    this.load();
  }

  load() {
    if (!this.filePath || !fs.existsSync(this.filePath)) {
      this.save();
      return;
    }

    try {
      const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      this.data = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        windowBounds: {
          ...DEFAULT_SETTINGS.windowBounds,
          ...(parsed.windowBounds || {})
        }
      };
    } catch {
      this.data = { ...DEFAULT_SETTINGS };
      this.save();
    }
  }

  save() {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
  }

  getAll() {
    return JSON.parse(JSON.stringify(this.data));
  }

  update(patch = {}) {
    const next = { ...this.data };

    if (patch.language === 'fr' || patch.language === 'en') {
      next.language = patch.language;
    }

    if (patch.theme === 'light' || patch.theme === 'dark') {
      next.theme = patch.theme;
    }

    if (typeof patch.closeToTray === 'boolean') {
      next.closeToTray = patch.closeToTray;
    }

    if (patch.windowBounds && typeof patch.windowBounds === 'object') {
      next.windowBounds = {
        ...next.windowBounds,
        ...patch.windowBounds
      };
    }

    this.data = next;
    this.save();
    return this.getAll();
  }
}

module.exports = new SettingsStore();
