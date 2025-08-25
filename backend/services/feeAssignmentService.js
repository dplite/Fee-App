const { Student, StudentFees, FeeStructure } = require('../models');

/**
 * Automatically assign a fee structure to eligible students
 * @param {ObjectId} feeStructureId - The fee structure to assign
 * @param {ObjectId} schoolId - The school ID
 * @returns {Promise<Object>} Assignment results
 */
const autoAssignFeeToStudents = async (feeStructureId, schoolId) => {
  try {
    // Get the fee structure
    const feeStructure = await FeeStructure.findById(feeStructureId);
    if (!feeStructure) {
      throw new Error('Fee structure not found');
    }

    // Find all active students in the applicable classes
    const eligibleStudents = await Student.find({
      schoolId: schoolId,
      class: { $in: feeStructure.class },
      academicYear: feeStructure.academicYear,
      isActive: true
    });

    if (eligibleStudents.length === 0) {
      return {
        success: true,
        message: 'No eligible students found for this fee structure',
        assignedCount: 0,
        skippedCount: 0
      };
    }

    const assignmentResults = {
      assignedCount: 0,
      skippedCount: 0,
      errors: []
    };

    // Create StudentFees records for each eligible student
    for (const student of eligibleStudents) {
      try {
        // Check if fee is already assigned to this student
        const existingAssignment = await StudentFees.findOne({
          schoolId: schoolId,
          studentId: student._id,
          feeStructureId: feeStructureId,
          academicYear: feeStructure.academicYear
        });

        if (existingAssignment) {
          assignmentResults.skippedCount++;
          continue;
        }

        // Create new StudentFees record
        const studentFee = new StudentFees({
          schoolId: schoolId,
          studentId: student._id,
          feeStructureId: feeStructureId,
          academicYear: feeStructure.academicYear,
          totalAmount: feeStructure.amount,
          pendingAmount: feeStructure.amount,
          paidAmount: 0,
          dueDate: feeStructure.dueDate,
          status: 'pending'
        });

        await studentFee.save();
        assignmentResults.assignedCount++;

      } catch (error) {
        assignmentResults.errors.push({
          studentId: student._id,
          studentName: `${student.name.firstName} ${student.name.lastName}`,
          error: error.message
        });
      }
    }

    return {
      success: true,
      message: `Fee structure assigned to ${assignmentResults.assignedCount} students`,
      assignedCount: assignmentResults.assignedCount,
      skippedCount: assignmentResults.skippedCount,
      totalEligible: eligibleStudents.length,
      errors: assignmentResults.errors
    };

  } catch (error) {
    console.error('Auto-assign fee error:', error);
    return {
      success: false,
      message: error.message,
      assignedCount: 0,
      skippedCount: 0
    };
  }
};

/**
 * Bulk assign multiple fee structures to students
 * @param {Array} feeStructureIds - Array of fee structure IDs
 * @param {ObjectId} schoolId - The school ID
 * @returns {Promise<Object>} Bulk assignment results
 */
const bulkAssignFeesToStudents = async (feeStructureIds, schoolId) => {
  const results = [];
  
  for (const feeStructureId of feeStructureIds) {
    const result = await autoAssignFeeToStudents(feeStructureId, schoolId);
    results.push({
      feeStructureId,
      ...result
    });
  }
  
  return {
    success: true,
    results: results,
    totalAssigned: results.reduce((sum, r) => sum + r.assignedCount, 0),
    totalSkipped: results.reduce((sum, r) => sum + r.skippedCount, 0)
  };
};

/**
 * Assign fees to a new student based on existing fee structures
 * @param {ObjectId} studentId - The student ID
 * @param {ObjectId} schoolId - The school ID
 * @returns {Promise<Object>} Assignment results
 */
const assignFeesToNewStudent = async (studentId, schoolId) => {
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    // Find all active fee structures for this student's class and academic year
    const applicableFeeStructures = await FeeStructure.find({
      schoolId: schoolId,
      class: student.class,
      academicYear: student.academicYear,
      isActive: true
    });

    if (applicableFeeStructures.length === 0) {
      return {
        success: true,
        message: 'No applicable fee structures found for this student',
        assignedCount: 0
      };
    }

    let assignedCount = 0;
    const errors = [];

    for (const feeStructure of applicableFeeStructures) {
      try {
        // Check if fee is already assigned
        const existingAssignment = await StudentFees.findOne({
          schoolId: schoolId,
          studentId: studentId,
          feeStructureId: feeStructure._id,
          academicYear: feeStructure.academicYear
        });

        if (existingAssignment) {
          continue; // Skip if already assigned
        }

        // Create new StudentFees record
        const studentFee = new StudentFees({
          schoolId: schoolId,
          studentId: studentId,
          feeStructureId: feeStructure._id,
          academicYear: feeStructure.academicYear,
          totalAmount: feeStructure.amount,
          pendingAmount: feeStructure.amount,
          paidAmount: 0,
          dueDate: feeStructure.dueDate,
          status: 'pending'
        });

        await studentFee.save();
        assignedCount++;

      } catch (error) {
        errors.push({
          feeStructureId: feeStructure._id,
          feeTitle: feeStructure.feeTitle,
          error: error.message
        });
      }
    }

    return {
      success: true,
      message: `${assignedCount} fees assigned to student`,
      assignedCount: assignedCount,
      totalApplicable: applicableFeeStructures.length,
      errors: errors
    };

  } catch (error) {
    console.error('Assign fees to new student error:', error);
    return {
      success: false,
      message: error.message,
      assignedCount: 0
    };
  }
};

module.exports = {
  autoAssignFeeToStudents,
  bulkAssignFeesToStudents,
  assignFeesToNewStudent
};