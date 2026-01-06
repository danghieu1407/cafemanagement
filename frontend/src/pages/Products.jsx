import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '../components/ConfirmDialog'
import { productsAPI, categoriesAPI } from '../services/api'

const Products = () => {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, onConfirm: null, title: '', message: '' })
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_id: '',
    is_available: true
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productsAPI.getAll(),
        categoriesAPI.getAll()
      ])
      setProducts(productsRes.data.data || [])
      setCategories(categoriesRes.data.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
      alert('Lỗi khi tải dữ liệu')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct.id, formData)
      } else {
        await productsAPI.create(formData)
      }
      setShowModal(false)
      setEditingProduct(null)
      resetForm()
      loadData()
      toast.success(editingProduct ? 'Cập nhật thành công!' : 'Tạo mới thành công!')
    } catch (error) {
      console.error('Error saving product:', error)
      toast.error('Lỗi khi lưu sản phẩm')
    }
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock_quantity: product.stock_quantity,
      category_id: product.category_id || '',
      is_available: product.is_available
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Xác Nhận Xóa',
      message: 'Bạn có chắc muốn xóa sản phẩm này? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        try {
          await productsAPI.delete(id)
          loadData()
          toast.success('Xóa thành công!')
        } catch (error) {
          console.error('Error deleting product:', error)
          toast.error('Lỗi khi xóa sản phẩm')
        }
      }
    })
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      category_id: '',
      is_available: true
    })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId)
    return category ? category.name : 'N/A'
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
        <h2 className="text-3xl font-bold text-gray-800">☕ Quản Lý Sản Phẩm</h2>
        <button 
          className="px-5 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          onClick={() => { setEditingProduct(null); resetForm(); setShowModal(true); }}
        >
          + Thêm Sản Phẩm
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Tên Sản Phẩm</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Danh Mục</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Giá</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Tồn Kho</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Trạng Thái</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-800 border-b-2 border-gray-200">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-5 text-center text-gray-500">
                    Chưa có sản phẩm nào
                  </td>
                </tr>
              ) : (
                products.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 border-b border-gray-200">
                      <strong className="text-gray-800">{product.name}</strong>
                      {product.description && (
                        <div className="text-sm text-gray-500 mt-1">{product.description}</div>
                      )}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200 text-gray-600">
                      {getCategoryName(product.category_id)}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200 font-semibold text-gray-800">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200 text-gray-600">
                      {product.stock_quantity}
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        product.is_available 
                          ? 'bg-green-400 text-white' 
                          : 'bg-red-500 text-white'
                      }`}>
                        {product.is_available ? 'Có sẵn' : 'Hết hàng'}
                      </span>
                    </td>
                    <td className="px-4 py-4 border-b border-gray-200">
                      <div className="flex gap-2">
                        <button 
                          className="px-3 py-1.5 bg-blue-400 text-white rounded text-sm font-semibold hover:bg-blue-500 transition-colors"
                          onClick={() => handleEdit(product)}
                        >
                          Sửa
                        </button>
                        <button 
                          className="px-3 py-1.5 bg-red-500 text-white rounded text-sm font-semibold hover:bg-red-600 transition-colors"
                          onClick={() => handleDelete(product.id)}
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

      {showModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              {editingProduct ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">
                  Tên Sản Phẩm *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                  required
                />
              </div>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">Mô Tả</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                  rows="3"
                />
              </div>
              <div className="grid grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Giá (VNĐ) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-semibold text-gray-700">Tồn Kho *</label>
                  <input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({...formData, stock_quantity: e.target.value})}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">Danh Mục</label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label className="flex items-center gap-2 font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.is_available}
                    onChange={(e) => setFormData({...formData, is_available: e.target.checked})}
                    className="w-4 h-4"
                  />
                  Có sẵn
                </label>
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
                  {editingProduct ? 'Cập Nhật' : 'Tạo Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
      />
    </div>
  )
}

export default Products
