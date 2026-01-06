import { Link, useLocation } from 'react-router-dom'

const Layout = ({ children }) => {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <div className="flex min-h-screen">
      <nav className="w-64 bg-gradient-to-b from-[#667eea] to-[#764ba2] text-white p-0 fixed h-screen overflow-y-auto shadow-lg">
        <div className="p-5 border-b border-white/10">
          <h1 className="text-2xl font-bold mb-1">☕ Cafe Manager</h1>
          <p className="text-sm opacity-90">Hệ Thống Quản Lý Cafe</p>
        </div>
        <ul className="list-none p-5">
          <li className="my-1">
            <Link 
              to="/" 
              className={`flex items-center px-5 py-3 text-white no-underline transition-all duration-300 border-l-4 ${
                isActive('/') 
                  ? 'bg-white/20 border-white font-semibold' 
                  : 'border-transparent hover:bg-white/10 hover:border-white'
              }`}
            >
              <span className="mr-3 text-xl">📊</span> Dashboard
            </Link>
          </li>
          <li className="my-1">
            <Link 
              to="/products" 
              className={`flex items-center px-5 py-3 text-white no-underline transition-all duration-300 border-l-4 ${
                isActive('/products') 
                  ? 'bg-white/20 border-white font-semibold' 
                  : 'border-transparent hover:bg-white/10 hover:border-white'
              }`}
            >
              <span className="mr-3 text-xl">☕</span> Sản Phẩm
            </Link>
          </li>
          <li className="my-1">
            <Link 
              to="/categories" 
              className={`flex items-center px-5 py-3 text-white no-underline transition-all duration-300 border-l-4 ${
                isActive('/categories') 
                  ? 'bg-white/20 border-white font-semibold' 
                  : 'border-transparent hover:bg-white/10 hover:border-white'
              }`}
            >
              <span className="mr-3 text-xl">📂</span> Danh Mục
            </Link>
          </li>
          <li className="my-1">
            <Link 
              to="/orders" 
              className={`flex items-center px-5 py-3 text-white no-underline transition-all duration-300 border-l-4 ${
                isActive('/orders') 
                  ? 'bg-white/20 border-white font-semibold' 
                  : 'border-transparent hover:bg-white/10 hover:border-white'
              }`}
            >
              <span className="mr-3 text-xl">🛒</span> Đơn Hàng
            </Link>
          </li>
        </ul>
      </nav>
      <main className="flex-1 ml-64 p-8 bg-gray-50">
        {children}
      </main>
    </div>
  )
}

export default Layout
