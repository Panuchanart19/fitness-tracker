import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { adminService } from '../services/adminService'
import ConfirmDialog from '../components/common/ConfirmDialog'
import SkeletonCard from '../components/common/SkeletonCard'
import EmptyState from '../components/common/EmptyState'
import { toast } from 'react-toastify'

const TYPE_EMOJI = {
  'วิ่ง':'🏃','เดิน':'🚶','ปั่นจักรยาน':'🚴','ว่ายน้ำ':'🏊',
  'เวทเทรนนิ่ง':'🏋️','ฟุตบอล':'⚽','บาสเกตบอล':'🏀',
  'โยคะ':'🧘','HIIT':'🔥','อื่นๆ':'💪'
}

const AdminActivitiesPage = () => {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await adminService.getActivities({ page, limit: 10 })
      setActivities(data.activities)
      setPagination({ total: data.total, pages: data.pages })
    } catch { toast.error('โหลดข้อมูลไม่สำเร็จ') }
    finally { setLoading(false) }
  }, [page])

  useEffect(() => { fetch() }, [fetch])

  const handleDelete = async () => {
    try {
      setDeleting(true)
      await adminService.deleteActivity(deleteId)
      toast.success('ลบกิจกรรมสำเร็จ')
      setDeleteId(null)
      fetch()
    } catch { toast.error('ลบไม่สำเร็จ') }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="page-title">จัดการกิจกรรม 📝</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          ทั้งหมด {pagination.total} รายการ
        </p>
      </div>

      {/* Activity Cards */}
      {loading ? (
        <SkeletonCard count={4} />
      ) : activities.length === 0 ? (
        <EmptyState icon="📝" title="ไม่มีกิจกรรม" />
      ) : (
        <div className="space-y-3">
          {activities.map((a, i) => (
            <motion.div
              key={a._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-4"
            >
              <div className="flex items-center justify-between gap-3">
                {/* Activity Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-xl flex-shrink-0">
                    {TYPE_EMOJI[a.activityType] || '💪'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">
                      {a.activityType}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      👤 {a.user?.username}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {a.user?.email}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        ⏱️ {a.duration} นาที
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        🔥 {a.calories} kcal
                      </span>
                      <span className="text-xs text-gray-400">
                        📅 {new Date(a.date).toLocaleDateString('th-TH')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => setDeleteId(a._id)}
                  className="flex-shrink-0 p-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  🗑️
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2 py-2">
          <button
            onClick={() => setPage(p => p - 1)}
            disabled={page === 1}
            className="btn-secondary py-2 px-4 text-sm disabled:opacity-40"
          >
            ← ก่อนหน้า
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400 font-medium px-2">
            {page} / {pagination.pages}
          </span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page === pagination.pages}
            className="btn-secondary py-2 px-4 text-sm disabled:opacity-40"
          >
            ถัดไป →
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        title="ลบกิจกรรม"
        message="คุณแน่ใจหรือว่าต้องการลบกิจกรรมนี้?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  )
}

export default AdminActivitiesPage