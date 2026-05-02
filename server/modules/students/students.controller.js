const Student = require('./students.model');
const ApiResponse = require('../../utils/ApiResponse');

// @desc    Get all students with filters + pagination
// @route   GET /api/v1/students
// @access  Public
exports.getStudents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.school) filter.school = req.query.school;
    if (req.query.class) filter.class = req.query.class;
    if (req.query.gender) filter.gender = req.query.gender;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('school', 'name udiseCode geo.state geo.district')
        .select('-__v')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(filter)
    ]);

    ApiResponse.success(res, students, 200, {
      total, page, limit, pages: Math.ceil(total / limit)
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single student
// @route   GET /api/v1/students/:id
// @access  Public
exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('school', 'name udiseCode geo')
      .select('-__v')
      .lean();

    if (!student) return ApiResponse.notFound(res, 'Student');

    ApiResponse.success(res, student);
  } catch (err) {
    next(err);
  }
};

// @desc    Create student
// @route   POST /api/v1/students
// @access  Admin
exports.createStudent = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    ApiResponse.created(res, student);
  } catch (err) {
    next(err);
  }
};

// @desc    Update student
// @route   PUT /api/v1/students/:id
// @access  Admin
exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });

    if (!student) return ApiResponse.notFound(res, 'Student');

    ApiResponse.success(res, student);
  } catch (err) {
    next(err);
  }
};

// @desc    Delete student
// @route   DELETE /api/v1/students/:id
// @access  Admin
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) return ApiResponse.notFound(res, 'Student');

    ApiResponse.success(res, { message: 'Student deleted successfully' });
  } catch (err) {
    next(err);
  }
};
