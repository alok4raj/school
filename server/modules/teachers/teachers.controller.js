const Teacher = require('./teachers.model');
const ApiResponse = require('../../utils/ApiResponse');

// @desc    Get all teachers with filters + pagination
// @route   GET /api/v1/teachers
// @access  Public
exports.getTeachers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.school) filter.school = req.query.school;
    if (req.query.designation) filter.designation = req.query.designation;
    if (req.query.subject) filter.subject = new RegExp(req.query.subject, 'i');
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

    const [teachers, total] = await Promise.all([
      Teacher.find(filter)
        .populate('school', 'name udiseCode geo.state geo.district')
        .select('-__v')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Teacher.countDocuments(filter)
    ]);

    ApiResponse.success(res, teachers, 200, {
      total, page, limit, pages: Math.ceil(total / limit)
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single teacher
// @route   GET /api/v1/teachers/:id
// @access  Public
exports.getTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('school', 'name udiseCode geo')
      .select('-__v')
      .lean();

    if (!teacher) return ApiResponse.notFound(res, 'Teacher');

    ApiResponse.success(res, teacher);
  } catch (err) {
    next(err);
  }
};

// @desc    Create teacher
// @route   POST /api/v1/teachers
// @access  Admin
exports.createTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.create(req.body);
    ApiResponse.created(res, teacher);
  } catch (err) {
    next(err);
  }
};

// @desc    Update teacher
// @route   PUT /api/v1/teachers/:id
// @access  Admin
exports.updateTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });

    if (!teacher) return ApiResponse.notFound(res, 'Teacher');

    ApiResponse.success(res, teacher);
  } catch (err) {
    next(err);
  }
};

// @desc    Delete teacher
// @route   DELETE /api/v1/teachers/:id
// @access  Admin
exports.deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);

    if (!teacher) return ApiResponse.notFound(res, 'Teacher');

    ApiResponse.success(res, { message: 'Teacher deleted successfully' });
  } catch (err) {
    next(err);
  }
};
