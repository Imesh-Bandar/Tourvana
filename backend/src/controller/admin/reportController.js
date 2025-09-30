import User from '../../models/Auth/User.Model.js';
import { sendReportEmail } from '../../mail/email.js';

/**
 * Generate and send user statistics report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const generateUserReport = async (req, res) => {
    try {
        const { email, startDate, endDate } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Parse dates if provided
        const dateFilter = {};
        if (startDate && endDate) {
            dateFilter.created_at = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        // Get user statistics
        const totalUsers = await User.countDocuments(dateFilter);
        
        // Get role counts
        const roleCounts = await User.aggregate([
            ...(Object.keys(dateFilter).length > 0 ? [{ $match: dateFilter }] : []),
            {
                $group: {
                    _id: "$primary_role",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get verification status counts
        const verificationCounts = await User.aggregate([
            ...(Object.keys(dateFilter).length > 0 ? [{ $match: dateFilter }] : []),
            {
                $group: {
                    _id: "$verification_status",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Format the report data
        const reportData = {
            generatedAt: new Date(),
            period: {
                start: startDate || 'All time',
                end: endDate || 'Present'
            },
            totalUsers,
            roleDistribution: roleCounts.reduce((acc, role) => {
                acc[role._id] = role.count;
                return acc;
            }, {}),
            verificationStatus: verificationCounts.reduce((acc, status) => {
                acc[status._id] = status.count;
                return acc;
            }, {})
        };

        // Generate report content
        const reportContent = `
===========================================
       TOURVANA USER STATISTICS REPORT
===========================================

Generated: ${reportData.generatedAt.toLocaleString()}
Period: ${reportData.period.start} to ${reportData.period.end}

-------------------------------------------
OVERVIEW
-------------------------------------------
Total Users: ${reportData.totalUsers}

-------------------------------------------
USER ROLES DISTRIBUTION
-------------------------------------------
${Object.entries(reportData.roleDistribution)
    .map(([role, count]) => `${role.replace('_', ' ').toUpperCase()}: ${count}`)
    .join('\n')}

-------------------------------------------
VERIFICATION STATUS
-------------------------------------------
${Object.entries(reportData.verificationStatus)
    .map(([status, count]) => `${status.toUpperCase()}: ${count}`)
    .join('\n')}

===========================================
        End of Report
===========================================
        `.trim();

        // Send email with report
        try {
            await sendReportEmail(email, reportContent, reportData);
        } catch (emailError) {
            console.error('Error sending report email:', emailError);
            // Continue even if email fails
        }

        res.status(200).json({
            success: true,
            message: `Report generated and sent to ${email}`,
            data: reportData
        });

    } catch (error) {
        console.error('Error generating report:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate report',
            error: error.message
        });
    }
};

export default { generateUserReport };