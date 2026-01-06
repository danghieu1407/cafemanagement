import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import ConfirmDialog from '../components/ConfirmDialog'
import { productsAPI, categoriesAPI, ordersAPI } from '../services/api'

const Dashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    orders: 0,
    revenue: 0
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, onConfirm: null, title: '', message: '' })

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [productsRes, categoriesRes, ordersRes] = await Promise.all([
        productsAPI.getAll(),
        categoriesAPI.getAll(),
        ordersAPI.getAll()
      ])

      const products = productsRes.data.data || []
      const categories = categoriesRes.data.data || []
      const orders = ordersRes.data.data || []

      const revenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0)

      setStats({
        products: products.length,
        categories: categories.length,
        orders: orders.length,
        revenue
      })

      setRecentOrders(orders.slice(0, 5))
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewOrder = async (id) => {
    try {
      const res = await ordersAPI.getById(id)
      setSelectedOrder(res.data.data)
      setShowOrderModal(true)
    } catch (error) {
      console.error('Error loading order details:', error)
      toast.error('Lỗi khi tải chi tiết đơn hàng')
    }
  }

  const handleDeleteOrder = (id) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Xác Nhận Xóa',
      message: 'Bạn có chắc muốn xóa đơn hàng này? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        try {
          await ordersAPI.delete(id)
          loadDashboardData()
          toast.success('Xóa đơn hàng thành công!')
        } catch (error) {
          console.error('Error deleting order:', error)
          toast.error('Lỗi khi xóa đơn hàng')
        }
      }
    })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('vi-VN')
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: 'Chờ xử lý', class: 'bg-yellow-400 text-yellow-900' },
      preparing: { label: 'Đang chuẩn bị', class: 'bg-blue-400 text-white' },
      ready: { label: 'Sẵn sàng', class: 'bg-green-400 text-white' },
      completed: { label: 'Hoàn thành', class: 'bg-green-500 text-white' },
      cancelled: { label: 'Đã hủy', class: 'bg-red-500 text-white' }
    }
    const statusInfo = statusMap[status] || { label: status, class: 'bg-gray-400 text-white' }
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="text-center py-12 text-lg text-gray-500">
        Đang tải...
      </div>
    )
  }

  return (
    <div className="max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">📊 Dashboard - Tổng Quan</h2>
        <div className="text-gray-500 text-sm">
          {new Date().toLocaleString('vi-VN')}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white rounded-xl p-6 flex items-center shadow-md hover:shadow-lg transition-shadow duration-300 hover:-translate-y-1">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center mr-5 text-3xl">
            ☕
          </div>
          <div>
            <h3 className="text-3xl font-bold text-gray-800 mb-1">{stats.products}</h3>
            <p className="text-sm text-gray-500">Tổng Sản Phẩm</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 flex items-center shadow-md hover:shadow-lg transition-shadow duration-300 hover:-translate-y-1">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#f093fb] to-[#f5576c] flex items-center justify-center mr-5 text-3xl">
            📂
          </div>
          <div>
            <h3 className="text-3xl font-bold text-gray-800 mb-1">{stats.categories}</h3>
            <p className="text-sm text-gray-500">Danh Mục</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 flex items-center shadow-md hover:shadow-lg transition-shadow duration-300 hover:-translate-y-1">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#4facfe] to-[#00f2fe] flex items-center justify-center mr-5 text-3xl">
            🛒
          </div>
          <div>
            <h3 className="text-3xl font-bold text-gray-800 mb-1">{stats.orders}</h3>
            <p className="text-sm text-gray-500">Tổng Đơn Hàng</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 flex items-center shadow-md hover:shadow-lg transition-shadow duration-300 hover:-translate-y-1">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#43e97b] to-[#38f9d7] flex items-center justify-center mr-5 text-3xl">
            💰
          </div>
          <div>
            <h3 className="text-3xl font-bold text-gray-800 mb-1">{formatCurrency(stats.revenue)}</h3>
            <p className="text-sm text-gray-500">Doanh Thu</p>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl p-6 mb-8 shadow-md">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-2xl font-bold text-gray-800">📋 Đơn Hàng Gần Đây</h3>
          <Link 
            to="/orders" 
            className="px-5 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 no-underline"
          >
            Xem Tất Cả
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Mã Đơn</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Ngày Tạo</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Trạng Thái</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Tổng Tiền</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-5 text-center text-gray-500">
                    Chưa có đơn hàng nào
                  </td>
                </tr>
              ) : (
                recentOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 border-b border-gray-200">
                      <strong className="text-gray-800">{order.order_number}</strong>
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200 text-gray-600">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200 font-semibold text-gray-800">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleViewOrder(order.id)}
                          className="px-3 py-1.5 bg-blue-400 text-white rounded text-sm font-semibold hover:bg-blue-500 transition-colors"
                        >
                          Xem
                        </button>
                        <button 
                          onClick={() => handleDeleteOrder(order.id)}
                          className="px-3 py-1.5 bg-red-500 text-white rounded text-sm font-semibold hover:bg-red-600 transition-colors"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowOrderModal(false)}
        >
          <div 
            className="bg-white rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              Chi Tiết Đơn Hàng: {selectedOrder.order_number}
            </h3>
            <div className="space-y-4 mb-6">
              <div>
                <strong className="text-gray-700">Trạng thái:</strong>{' '}
                {getStatusBadge(selectedOrder.status)}
              </div>
              <div>
                <strong className="text-gray-700">Thanh toán:</strong>{' '}
                <span className={selectedOrder.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'}>
                  {selectedOrder.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                </span>
              </div>
              <div>
                <strong className="text-gray-700">Tổng tiền:</strong>{' '}
                <span className="font-semibold text-gray-800">{formatCurrency(selectedOrder.total_amount)}</span>
              </div>
              {selectedOrder.notes && (
                <div>
                  <strong className="text-gray-700">Ghi chú:</strong>{' '}
                  <span className="text-gray-600">{selectedOrder.notes}</span>
                </div>
              )}
              <div>
                <strong className="text-gray-700 mb-2 block">Chi tiết sản phẩm:</strong>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  {selectedOrder.items && selectedOrder.items.map((item, index) => (
                    <li key={index} className="text-gray-600">
                      {item.product_name} x {item.quantity} = {formatCurrency(item.subtotal)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex justify-end">
              <button 
                onClick={() => setShowOrderModal(false)}
                className="px-5 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm || (() => {})}
        title={confirmDialog.title}
        message={confirmDialog.message}
      />
    </div>
  )
}

export default Dashboard
