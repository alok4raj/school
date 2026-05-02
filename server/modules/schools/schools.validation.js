const Joi = require('joi');

const createSchoolSchema = Joi.object({
  udiseCode: Joi.string().trim().required(),
  name: Joi.string().trim().min(2).max(200).required(),
  category: Joi.string().valid(
    'Primary', 'Upper Primary', 'Secondary', 'Sr. Secondary',
    'Primary with Upper Primary', 'Upper Primary with Secondary',
    'Secondary with Sr. Secondary', 'Primary to Sr. Secondary'
  ),
  management: Joi.string().valid('Government', 'Government Aided', 'Private Unaided', 'Central Government', 'Other'),
  address: Joi.string().trim().allow(''),
  pincode: Joi.string().trim().pattern(/^\d{6}$/).allow(''),
  location: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2).required()
  }).required(),
  geo: Joi.object({
    state: Joi.string().trim().required(),
    district: Joi.string().trim().allow(''),
    block: Joi.string().trim().allow(''),
    village: Joi.string().trim().allow('')
  }).required(),
  totalStudents: Joi.number().integer().min(0),
  totalTeachers: Joi.number().integer().min(0),
  facilities: Joi.object({
    library: Joi.boolean(),
    computerLab: Joi.boolean(),
    playground: Joi.boolean(),
    drinkingWater: Joi.boolean(),
    electricity: Joi.boolean(),
    internet: Joi.boolean(),
    toiletBoys: Joi.boolean(),
    toiletGirls: Joi.boolean(),
    ramp: Joi.boolean(),
    kitchen: Joi.boolean()
  }),
  medium: Joi.array().items(Joi.string()),
  establishedYear: Joi.number().integer().min(1800).max(new Date().getFullYear()),
  contact: Joi.object({
    phone: Joi.string().allow(''),
    email: Joi.string().email().allow(''),
    website: Joi.string().uri().allow('')
  })
});

const updateSchoolSchema = createSchoolSchema.fork(
  ['udiseCode', 'name', 'location', 'geo'],
  (schema) => schema.optional()
);

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const message = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  next();
};

module.exports = {
  validateCreateSchool: validate(createSchoolSchema),
  validateUpdateSchool: validate(updateSchoolSchema)
};
