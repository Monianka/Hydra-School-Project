const express = require('express');
const Course = require('../models/Course');
const CourseSession = require('../models/CourseSession');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

router.get('/', requireAdmin, async (req, res) =>{
    const courseSlug = req.query.courseSlug;
    if(typeof courseSlug !== 'string' || !courseSlug.trim()){
        return res.status(400).json({
            message: 'courseSlug query parameter is required',
        });
    }try{
        const course = await Course.findOne({
            slug: courseSlug.trim().toLowerCase(),
            active: true,

        }).lean();
        if(!course){
            return res.status(404).json({
                message: 'Active course not found'
            });
        }
        const sessions = await CourseSession.find({
            courseId: course._id,
            active: true,
            startsAt: {$gt: new Date()},
        }).sort({startsAt: 1}).lean();
        
        const sessionItems = sessions.map((session) =>({
            id: session._id.toString(),
            startsAt: session.startsAt,
            location: session.location,
            capacity: session.capacity,
            bookedPlaces: session.bookedPlaces,
            availablePlaces: Math.max(session.capacity - session.bookedPlaces, 0),
            courseId: course._id.toString(),
            courseSlug: course.slug,
        }));
        return res.status(200).json({
            sessions: sessionItems,
        })
}catch(error){
    console.error('Failed to fetch course sessions', error);
    return res.status(500).json({
        message: 'Failed to fetch course sessions',
    });
}
}
);

module.exports = router;
