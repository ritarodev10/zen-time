const { Menu, Tray, nativeImage } = require('electron');

function createIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
    <g fill="none" fill-rule="evenodd">
      <circle cx="11" cy="11" r="9" fill="#4A6CF3"/>
      <path d="M11 5v6l3 3" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`;
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  const image = nativeImage.createFromDataURL(dataUrl);
  image.setTemplateImage(true);
  return image;
}

function buildMenu({ onStart, onStop, onQuit }, running) {
  return Menu.buildFromTemplate([
    { label: 'Start', enabled: !running, click: onStart },
    { label: 'Stop', enabled: running, click: onStop },
    { type: 'separator' },
    { label: 'Quit', click: onQuit },
  ]);
}

function createTray(options) {
  const tray = new Tray(createIcon());
  tray.setToolTip('ZenTime Screenshot Scheduler');
  tray.setTitle('ZenTime'); // Helps surface the item in crowded menu bars

  const refreshMenu = (running) => {
    tray.setContextMenu(buildMenu(options, running));
  };

  tray.on('click', () => {
    tray.popUpContextMenu();
  });

  refreshMenu(options.isRunning ? options.isRunning() : false);

  return {
    tray,
    refreshMenu,
  };
}

module.exports = createTray;
