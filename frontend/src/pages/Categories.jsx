import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '../components/ConfirmDialog'
import { categoriesAPI } from '../services/api'

const Categories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, onConfirm: null, title: '', message: '' })
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const res = await categoriesAPI.getAll()
      setCategories(res.data.data || [])
    } catch (error) {
      console.error('Error loading categories:', error)
      toast.error('Lỗi khi tải danh mục')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingCategory) {
        await categoriesAPI.update(editingCategory.id, formData)
      } else {
        await categoriesAPI.create(formData)
      }
      setShowModal(false)
      setEditingCategory(null)
      setFormData({ name: '', description: '' })
      loadCategories()
      toast.success(editingCategory ? 'Cập nhật thành công!' : 'Tạo mới thành công!')
    } catch (error) {
      console.error('Error saving category:', error)
      toast.error('Lỗi khi lưu danh mục')
    }
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description || ''
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Xác Nhận Xóa',
      message: 'Bạn có chắc muốn xóa danh mục này? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        try {
          await categoriesAPI.delete(id)
          loadCategories()
          toast.success('Xóa thành công!')
        } catch (error) {
          console.error('Error deleting category:', error)
          toast.error('Lỗi khi xóa danh mục')
        }
      }
    })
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
        <h2 className="text-3xl font-bold text-gray-800">📂 Quản Lý Danh Mục</h2>
        <button 
          className="px-5 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          onClick={() => { setEditingCategory(null); setFormData({ name: '', description: '' }); setShowModal(true); }}
        >
          + Thêm Danh Mục
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            Chưa có danh mục nào
          </div>
        ) : (
          categories.map(category => (
            <div 
              key={category.id} 
              className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-2">{category.name}</h3>
              {category.description && (
                <p className="text-gray-500 mb-5">{category.description}</p>
              )}
              <div className="flex gap-2">
                <button 
                  className="px-3 py-1.5 bg-blue-400 text-white rounded text-sm font-semibold hover:bg-blue-500 transition-colors"
                  onClick={() => handleEdit(category)}
                >
                  Sửa
                </button>
                <button 
                  className="px-3 py-1.5 bg-red-500 text-white rounded text-sm font-semibold hover:bg-red-600 transition-colors"
                  onClick={() => handleDelete(category.id)}
                >
                  Xóa
                </button>
              </div>
            </div>
          ))
        )}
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
              {editingCategory ? 'Sửa Danh Mục' : 'Thêm Danh Mục Mới'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-700">Tên Danh Mục *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#667eea] transition-colors"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-700">Mô Tả</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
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
                  {editingCategory ? 'Cập Nhật' : 'Tạo Mới'}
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

export default Categories
