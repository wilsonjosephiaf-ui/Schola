const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
function createWindow(){
 const win=new BrowserWindow({width:1440,height:940,minWidth:900,minHeight:650,show:false,
  autoHideMenuBar:true,backgroundColor:'#f7f7fa',title:'Schola - National 5 Learning',
  webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 const appFile = path.join(__dirname,'app','index.html');
 const appUrl = pathToFileURL(appFile).href;
 win.webContents.on('will-navigate',(event,url)=>{
  // The renderer is a local application shell. External links must open in the system browser.
  if(String(url).split('#')[0] !== appUrl) event.preventDefault();
 });
 win.loadFile(appFile);
 win.once('ready-to-show',()=>win.show());
 win.webContents.setWindowOpenHandler(({url})=>{
  if(/^https?:/i.test(url)) shell.openExternal(url);
  return {action:'deny'};
 });
 return win;
}
app.whenReady().then(()=>{Menu.setApplicationMenu(null);createWindow();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)createWindow();});});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
