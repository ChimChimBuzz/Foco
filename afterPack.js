// Sets icon + version info on the packaged Foco.exe without needing Wine.
const path = require('path');
const fs = require('fs');
const ResEdit = require('resedit');

exports.default = async function (context) {
  if (context.electronPlatformName !== 'win32') return;
  const exeName = context.packager.appInfo.productFilename + '.exe';
  const exePath = path.join(context.appOutDir, exeName);
  const data = fs.readFileSync(exePath);
  const exe = ResEdit.NtExecutable.from(data);
  const res = ResEdit.NtExecutableResource.from(exe);

  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'assets', 'icon.ico')));
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(
    res.entries, 1, 1033, iconFile.icons.map(i => i.data)
  );

  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
  const v = context.packager.appInfo.version.split('.').map(Number);
  vi.setFileVersion(v[0], v[1], v[2], 0, 1033);
  vi.setProductVersion(v[0], v[1], v[2], 0, 1033);
  vi.setStringValues({ lang: 1033, codepage: 1200 }, {
    FileDescription: 'Foco · Pomodoro',
    ProductName: 'Foco',
    CompanyName: 'Foco',
    OriginalFilename: exeName,
    InternalName: 'Foco',
    LegalCopyright: 'MIT',
  });
  vi.outputToResourceEntries(res.entries);
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log('  • afterPack: icon & version info applied to', exeName);
};
