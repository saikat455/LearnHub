const sharp = require('sharp');
const path  = require('path');
const fs    = require('fs');

const optimizeThumbnail = async (filePath) => {
  const ext      = path.extname(filePath);
  const baseName = path.basename(filePath, ext);
  const dir      = path.dirname(filePath);
  const outPath  = path.join(dir, `${baseName}-optimized.webp`);

  await sharp(filePath)
    .resize(1280, 720, { fit: 'cover', position: 'centre' })
    .webp({ quality: 85 })
    .toFile(outPath);

  // Delete original after optimization
  fs.unlinkSync(filePath);

  return outPath;
};

const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const getFileUrl = (filePath) => {
  if (!filePath) return null;
  return filePath.replace(/\\/g, '/');
};

module.exports = { optimizeThumbnail, deleteFile, getFileUrl };