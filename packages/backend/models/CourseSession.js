const mongoose = require('mongoose');
const {Schema} = mongoose;

const CourseSessionSchema = new Schema(
   { courseId: {
        type: Schema.Types.ObjectId,
        ref: 'Course',
        required: true,
        index: true,
    },
    startsAt:{
        type: Date,
        required: true,
        index: true,
    },
    location:{
        type: String,
        required: true,
        trim: true,
    },
    capacity:{
        type: Number,
        required: true,
        min: 1,
    },
    bookedPlaces:{
        type: Number,
        default: 0,
        min: 0,
    },
    active:{
        type: Boolean,
        default: true,
        index: true,
    },
},
 {
        timestamps: true,
    },
);

CourseSessionSchema.index({
    courseId: 1,
    active: 1,
    startsAt: 1,
});

module.exports = mongoose.model('CourseSession', CourseSessionSchema);