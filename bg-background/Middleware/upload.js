import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Upload directory (absolute path)
const uploadDir = path.join(process.cwd(), 'uploads');

// Create folder if not exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed extensions
const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    const uniqueName =
      file.fieldname +
      '-' +
      Date.now() +
      ext;

    cb(null, uniqueName);
  }
});

// File filter (extension + mimetype)
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (
    allowedExtensions.includes(ext) &&
    file.mimetype.startsWith('image/')
  ) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Only image files are allowed (.jpg, .jpeg, .png, .webp)'
      ),
      false
    );
  }
};

// Multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

export default upload;
