const School = require('./schools.model');
const ApiResponse = require('../../utils/ApiResponse');

// @desc    Get all schools with filters + pagination
// @route   GET /api/v1/schools
// @access  Public
exports.getSchools = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (req.query.state) filter['geo.state'] = req.query.state.toUpperCase();
    if (req.query.district) filter['geo.district'] = req.query.district.toUpperCase();
    if (req.query.block) filter['geo.block'] = new RegExp(req.query.block, 'i');
    if (req.query.category) filter.category = req.query.category;
    if (req.query.management) filter.management = req.query.management;

    const [schools, total] = await Promise.all([
      School.find(filter)
        .select('-__v')
        .sort({ 'geo.state': 1, 'geo.district': 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      School.countDocuments(filter)
    ]);

    ApiResponse.success(res, schools, 200, {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single school by ID
// @route   GET /api/v1/schools/:id
// @access  Public
exports.getSchool = async (req, res, next) => {
  try {
    const school = await School.findById(req.params.id).select('-__v').lean();

    if (!school) {
      return ApiResponse.notFound(res, 'School');
    }

    ApiResponse.success(res, school);
  } catch (err) {
    next(err);
  }
};

// @desc    Search schools by text query
// @route   GET /api/v1/schools/search
// @access  Public
exports.searchSchools = async (req, res, next) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    if (!q || q.trim().length < 2) {
      return ApiResponse.validationError(res, 'Search query must be at least 2 characters');
    }

    const filter = { $text: { $search: q } };

    const [schools, total] = await Promise.all([
      School.find(filter, { score: { $meta: 'textScore' } })
        .select('-__v')
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit)
        .lean(),
      School.countDocuments(filter)
    ]);

    ApiResponse.success(res, schools, 200, {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get nearby schools by lat/lng/radius
// @route   GET /api/v1/schools/nearby
// @access  Public
exports.getNearbySchools = async (req, res, next) => {
  try {
    const { lat, lng, radius } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    if (!lat || !lng) {
      return ApiResponse.validationError(res, 'Latitude and longitude are required');
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusKm = parseFloat(radius) || 10; // Default 10km

    if (isNaN(latitude) || isNaN(longitude)) {
      return ApiResponse.validationError(res, 'Invalid latitude or longitude');
    }

    // Convert km to radians (Earth radius ~6371 km)
    const radiusInRadians = radiusKm / 6371;

    const filter = {
      location: {
        $geoWithin: {
          $centerSphere: [[longitude, latitude], radiusInRadians]
        }
      }
    };

    const [schools, total] = await Promise.all([
      School.find(filter)
        .select('-__v')
        .skip(skip)
        .limit(limit)
        .lean(),
      School.countDocuments(filter)
    ]);

    ApiResponse.success(res, schools, 200, {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get distinct states (for dropdown filtering)
// @route   GET /api/v1/schools/states
// @access  Public
exports.getStates = async (req, res, next) => {
  try {
    const states = await School.distinct('geo.state');
    ApiResponse.success(res, states.sort());
  } catch (err) {
    next(err);
  }
};

// @desc    Get districts for a state
// @route   GET /api/v1/schools/districts
// @access  Public
exports.getDistricts = async (req, res, next) => {
  try {
    const { state } = req.query;
    if (!state) {
      return ApiResponse.validationError(res, 'State is required');
    }
    const districts = await School.distinct('geo.district', { 'geo.state': state.toUpperCase() });
    ApiResponse.success(res, districts.sort());
  } catch (err) {
    next(err);
  }
};

// @desc    Get blocks for a district
// @route   GET /api/v1/schools/blocks
// @access  Public
exports.getBlocks = async (req, res, next) => {
  try {
    const { state, district } = req.query;
    if (!state || !district) {
      return ApiResponse.validationError(res, 'State and district are required');
    }
    const blocks = await School.distinct('geo.block', {
      'geo.state': state.toUpperCase(),
      'geo.district': district.toUpperCase()
    });
    ApiResponse.success(res, blocks.sort());
  } catch (err) {
    next(err);
  }
};

// @desc    Get analytics / aggregated stats
// @route   GET /api/v1/schools/analytics
// @access  Public
exports.getAnalytics = async (req, res, next) => {
  try {
    const [
      totalSchools,
      byState,
      byCategory,
      byManagement,
      totalStudentsAgg,
      totalTeachersAgg
    ] = await Promise.all([
      School.countDocuments(),
      School.aggregate([
        { $group: { _id: '$geo.state', count: { $sum: 1 }, students: { $sum: '$totalStudents' }, teachers: { $sum: '$totalTeachers' } } },
        { $sort: { count: -1 } }
      ]),
      School.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      School.aggregate([
        { $group: { _id: '$management', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      School.aggregate([
        { $group: { _id: null, total: { $sum: '$totalStudents' } } }
      ]),
      School.aggregate([
        { $group: { _id: null, total: { $sum: '$totalTeachers' } } }
      ])
    ]);

    ApiResponse.success(res, {
      totalSchools,
      totalStudents: totalStudentsAgg[0]?.total || 0,
      totalTeachers: totalTeachersAgg[0]?.total || 0,
      byState,
      byCategory,
      byManagement
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create school
// @route   POST /api/v1/schools
// @access  Admin
exports.createSchool = async (req, res, next) => {
  try {
    const school = await School.create(req.body);
    ApiResponse.created(res, school);
  } catch (err) {
    next(err);
  }
};

// @desc    Update school
// @route   PUT /api/v1/schools/:id
// @access  Admin
exports.updateSchool = async (req, res, next) => {
  try {
    const school = await School.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!school) {
      return ApiResponse.notFound(res, 'School');
    }

    ApiResponse.success(res, school);
  } catch (err) {
    next(err);
  }
};
