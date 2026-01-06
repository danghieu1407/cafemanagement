import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { ordersAPI, productsAPI } from '../services/api'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [formData, setFormData] = useState({
    items: [{ product_id: '', quantity: 1 }],
    payment_method: 'cash',
    notes: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        ordersAPI.getAll(),
        productsAPI.getAll()
      ])
      setOrders(ordersRes.data.data || [])
      setProducts(productsRes.data.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Lỗi khi tải dữ liệu')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    try {
      await ordersAPI.create(formData)
      setShowModal(false)
      setFormData({
        items: [{ product_id: '', quantity: 1 }],
        payment_method: 'cash',
        notes: ''
      })
      loadData()
      toast.success('Tạo đơn hàng thành công!')
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Lỗi khi tạo đơn hàng')
    }
  }

  const addOrderItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: '', quantity: 1 }]
    })
  }

  const removeOrderItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index)
    setFormData({ ...formData, items: newItems })
  }

  const updateOrderItem = (index, field, value) => {
    const newItems = [...formData.items]
    newItems[index][field] = value
    setFormData({ ...formData, items: newItems })
  }

  const viewOrderDetails = async (id) => {
    try {
      const res = await ordersAPI.getById(id)
      setSelectedOrder(res.data.data)
    } catch (error) {
      console.error('Error loading order details:', error)
      toast.error('Lỗi khi tải chi tiết đơn hàng')
    }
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
        <h2 className="text-3xl font-bold text-gray-800">🛒 Quản Lý Đơn Hàng</h2>
        <button 
          className="px-5 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          onClick={() => setShowModal(true)}
        >
          + Tạo Đơn Hàng Mới
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Mã Đơn</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Ngày Tạo</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Trạng Thái</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Thanh Toán</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Tổng Tiền</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-5 text-center text-gray-500">
                    Chưa có đơn hàng nào
                  </td>
                </tr>
              ) : (
                orders.map(order => (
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
                    <td className="px-4 py-4 border-b border-gray-200">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        order.payment_status === 'paid' 
                          ? 'bg-green-400 text-white' 
                          : 'bg-yellow-400 text-yellow-900'
                      }`}>
                        {order.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                      </span>
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200 font-semibold text-gray-800">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200">
                      <button 
                        className="px-3 py-1.5 bg-blue-400 text-white rounded text-sm font-semibold hover:bg-blue-500 transition-colors"
                        onClick={() => viewOrderDetails(order.id)}
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Tạo Đơn Hàng Mới</h3>
            <form onSubmit={handleCreateOrder}>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">Chi Tiết Đơn Hàng *</label>
                {formData.items.map((item, index) => (
                  <div key={index} className="flex gap-3 items-center mb-3">
                    <select
                      value={item.product_id}
                      onChange={(e) => updateOrderItem(index, 'product_id', e.target.value)}
                      className="flex-1 px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                      required
                    >
                      <option value="">Chọn sản phẩm</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} - {formatCurrency(product.price)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value))}
                      className="w-24 px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                      required
                    />
                    {formData.items.length > 1 && (
                      <button 
                        type="button" 
                        className="px-3 py-2 bg-red-500 text-white rounded text-sm font-semibold hover:bg-red-600 transition-colors"
                        onClick={() => removeOrderItem(index)}
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                ))}
                <button 
                  type="button" 
                  className="px-3 py-2 bg-gray-500 text-white rounded text-sm font-semibold hover:bg-gray-600 transition-colors"
                  onClick={addOrderItem}
                >
                  + Thêm Sản Phẩm
                </button>
              </div>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">Phương Thức Thanh Toán</label>
                <select
                  value={formData.payment_method}
                  onChange={(e) => setFormData({...formData, payment_method: e.target.value})}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                >
                  <option value="cash">Tiền mặt</option>
                  <option value="card">Thẻ</option>
                  <option value="mobile_payment">Ví điện tử</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-700">Ghi Chú</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                  rows="3"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  type="button" 
                  className="px-5 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Tạo Đơn Hàng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedOrder(null)}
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
                className="px-5 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                onClick={() => setSelectedOrder(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders
