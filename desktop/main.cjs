const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');

const root = path.join(__dirname, '..');
const indexFile = path.join(root, 'index.html');
const icoFile = path.join(root, 'build', 'icon.ico');

let mainWindow = null;

async function openLocalPdf(targetUrl) {
  try {
    const requested = path.basename(fileURLToPath(targetUrl));
    if (!/^gaoshu-[AB]\.pdf$/i.test(requested)) return;
    // PDFs are unpacked next to app.asar so the system PDF viewer can open them.
    const papersDir = app.isPackaged
      ? path.join(process.resourcesPath, 'app.asar.unpacked', 'papers')
      : path.join(root, 'papers');
    const error = await shell.openPath(path.join(papersDir, requested));
    if (error) console.error('Unable to open original paper:', error);
  } catch (error) {
    console.error('Ignored invalid local link:', error);
  }
}

function createMenu() {
  const template = [
    {
      label: '学习',
      submenu: [
        {
          label: '回到学习计划',
          accelerator: 'CmdOrCtrl+Shift+H',
          click: () => {
            if (!mainWindow) return;
            mainWindow.webContents.executeJavaScript("location.hash = '#/home'").catch(() => {});
            mainWindow.show();
          }
        },
        { type: 'separator' },
        { role: 'quit', label: '退出高数一周' }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新载入' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '切换全屏' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '打开在线说明',
          click: () => shell.openExternal('https://13755441980-arch.github.io/jxust-calc-week/')
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 980,
    minWidth: 360,
    minHeight: 600,
    show: false,
    title: '高数一周 · 江西理工大学高等数学（一）',
    backgroundColor: '#f7f2e8',
    autoHideMenuBar: true,
    icon: icoFile,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('file:')) {
      void openLocalPdf(url);
      return { action: 'deny' };
    }
    try {
      const target = new URL(url);
      if (target.protocol === 'https:' || target.protocol === 'http:') void shell.openExternal(target.toString());
    } catch (_) {
      // Ignore malformed links in user-supplied content.
    }
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('file:')) return;
    event.preventDefault();
    try {
      const target = new URL(url);
      if (target.protocol === 'https:' || target.protocol === 'http:') void shell.openExternal(target.toString());
    } catch (_) {
      // Ignore malformed links.
    }
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  void mainWindow.loadFile(indexFile);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('cn.jxust.gaoshuyizhou');
    createMenu();
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
