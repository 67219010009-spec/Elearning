import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(auth, requireRole('admin'));

router.get('/overview', async (_req, res) => {
  const [users, courses, lessons, enrollments, views, visitors, popular] = await Promise.all([
    query('SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE role = \'student\')::int AS students, COUNT(*) FILTER (WHERE role = \'instructor\')::int AS instructors FROM users'),
    query('SELECT COUNT(*)::int AS total FROM courses'),
    query('SELECT COUNT(*)::int AS total FROM lessons'),
    query('SELECT COUNT(*)::int AS total FROM enrollments'),
    query('SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE page_type = \'course\')::int AS course_views FROM analytics_events'),
    query('SELECT COUNT(DISTINCT visitor_id)::int AS total FROM analytics_events'),
    query(`SELECT c.id, c.title, COUNT(e.user_id)::int AS students,
                  (SELECT COUNT(*)::int FROM analytics_events a WHERE a.course_id = c.id) AS views
           FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id
           GROUP BY c.id ORDER BY students DESC, views DESC LIMIT 8`)
  ]);
  res.json({
    users: users.rows[0], courses: courses.rows[0].total, lessons: lessons.rows[0].total,
    enrollments: enrollments.rows[0].total, pageViews: views.rows[0].total,
    courseViews: views.rows[0].course_views, uniqueVisitors: visitors.rows[0].total,
    popularCourses: popular.rows
  });
});

// สถิติรายวันสำหรับกราฟ: ?days=7|14|30|90 (ค่าเริ่มต้น 30) — นับตามเวลาไทย
const TZ = 'Asia/Bangkok';
router.get('/analytics', async (req, res) => {
  const days = [7, 14, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const [daily, courses] = await Promise.all([
    query(
      `WITH days AS (
         SELECT d::date AS d FROM generate_series(
           (now() AT TIME ZONE '${TZ}')::date - ($1::int - 1), (now() AT TIME ZONE '${TZ}')::date, interval '1 day') d
       ),
       v AS (
         SELECT (viewed_at AT TIME ZONE '${TZ}')::date AS d, COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS visitors
         FROM analytics_events WHERE viewed_at >= now() - (($1::int + 1) * interval '1 day') GROUP BY 1
       ),
       e AS (
         SELECT (enrolled_at AT TIME ZONE '${TZ}')::date AS d, COUNT(*)::int AS enrollments
         FROM enrollments WHERE enrolled_at >= now() - (($1::int + 1) * interval '1 day') GROUP BY 1
       ),
       u AS (
         SELECT (created_at AT TIME ZONE '${TZ}')::date AS d, COUNT(*)::int AS signups
         FROM users WHERE created_at >= now() - (($1::int + 1) * interval '1 day') GROUP BY 1
       )
       SELECT to_char(days.d, 'YYYY-MM-DD') AS date,
              COALESCE(v.views, 0) AS views, COALESCE(v.visitors, 0) AS visitors,
              COALESCE(e.enrollments, 0) AS enrollments, COALESCE(u.signups, 0) AS signups
       FROM days LEFT JOIN v USING (d) LEFT JOIN e USING (d) LEFT JOIN u USING (d)
       ORDER BY days.d`,
      [days]
    ),
    // อัตราเรียนจบต่อคอร์ส = บทที่ผู้เรียนทำเครื่องหมายจบ / (ผู้เรียน × จำนวนบท)
    query(
      `SELECT c.id, c.title,
              (SELECT COUNT(*)::int FROM enrollments e WHERE e.course_id = c.id) AS students,
              (SELECT COUNT(*)::int FROM analytics_events a WHERE a.course_id = c.id) AS views,
              (SELECT COUNT(*)::int FROM lessons l WHERE l.course_id = c.id) AS lessons,
              (SELECT COUNT(*)::int FROM progress p
                 JOIN lessons l ON l.id = p.lesson_id
                 JOIN enrollments e ON e.user_id = p.user_id AND e.course_id = l.course_id
                WHERE l.course_id = c.id) AS completed
       FROM courses c
       ORDER BY students DESC, views DESC LIMIT 8`
    ),
  ]);
  res.json({
    days,
    daily: daily.rows,
    courses: courses.rows.map((c) => ({
      ...c,
      completion: c.students && c.lessons ? Math.min(100, Math.round((c.completed / (c.students * c.lessons)) * 100)) : 0,
    })),
  });
});

router.get('/users', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.username, u.role, u.created_at,
            (SELECT COUNT(*)::int FROM enrollments e WHERE e.user_id = u.id) AS enrolled_count
     FROM users u ORDER BY u.created_at DESC`
  );
  res.json(rows);
});

router.patch('/users/:id/role', async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'รหัสผู้ใช้ไม่ถูกต้อง' });
  const parsed = z.object({ role: z.enum(['student', 'instructor']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'กำหนดสิทธิ์ได้เฉพาะนักเรียนหรือผู้สอน' });
  const { rows } = await query(
    `UPDATE users SET role = $1 WHERE id = $2 AND role <> 'admin'
     RETURNING id, name, username, role`,
    [parsed.data.role, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'ไม่พบผู้ใช้ หรือไม่สามารถเปลี่ยนสิทธิ์บัญชีแอดมินได้' });
  res.json(rows[0]);
});
export default router;
