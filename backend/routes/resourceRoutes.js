const express = require('express');
const {
  createResource,
  getCourseResources,
  deleteResource,
} = require('../controllers/resourceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('teacher', 'admin'), upload.single('file'), createResource);
router.get('/course/:courseId', getCourseResources);
router.delete('/:id', authorize('teacher', 'admin'), deleteResource);

module.exports = router;
