import {BrowserRouter,Routes,Route,Outlet,Navigate,useLocation} from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AdminOrders from './Pages/admin/AdminOrders';
import MyOrders from './Pages/MyOrders';
import Home from './Pages/Home';
import Shop from './Pages/Shop';
import ProductDetails from './Pages/ProductDetails';
import Checkout from './Pages/Checkout';
import OrderSuccess from './Pages/OrderSuccess';
import Maintenance from './Pages/Maintenance';
import Login from './Pages/Login';
import Register from './Pages/Registers';
import Account from './Pages/Account';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './Pages/admin/AdminDashboard';
import AdminProducts from './Pages/admin/AdminProducts';
import AdminInventory from './Pages/admin/AdminInventory';
import {CartProvider} from './context/CartContext';
import {AuthProvider,useAuth} from './context/AuthContext';
import {MaintenanceProvider,useMaintenance} from './context/MaintenanceContext';
import {ChatProvider} from './context/ChatContext';
import LiveChat from './components/LiveChat';
import AdminFeedback from './Pages/admin/AdminFeedback';
import AdminMessages from './Pages/admin/AdminMessages';
function MaintenanceGuard(){const location=useLocation();const {isAdmin,loading:authLoading}=useAuth();const {maintenance,loading:maintenanceLoading,error}=useMaintenance();if(location.pathname==='/login')return <Outlet/>;if(authLoading||maintenanceLoading)return <div className="min-h-screen bg-ivory flex items-center justify-center"><div className="flex flex-col items-center gap-5"><img src="/logo/soleve-text-logo.png" alt="SOLEVE" className="w-[180px] h-auto mix-blend-multiply"/><div className="h-6 w-6 rounded-full border-2 border-stone-300 border-t-onyx animate-spin"/></div></div>;if(isAdmin)return <Outlet/>;if(maintenance.enabled||error)return <Maintenance/>;return <Outlet/>;}
function StoreLayout(){return <CartProvider><div className="min-h-screen flex flex-col bg-ivory"><Navbar/><main className="flex-1"><Outlet/></main><Footer/><CartDrawer/><LiveChat/></div></CartProvider>;}
export default function App(){return <BrowserRouter><AuthProvider><MaintenanceProvider><ChatProvider><Routes><Route element={<MaintenanceGuard/>}><Route element={<StoreLayout/>}><Route path="/" element={<Home/>}/><Route path="/account/orders" element={<MyOrders/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<ProductDetails/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/order-success/:orderId" element={<OrderSuccess/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/account" element={<Account/>}/></Route></Route><Route path="/admin/login" element={<Navigate to="/login" replace/>}/><Route element={<ProtectedRoute/>}><Route path="/admin" element={<AdminLayout/>}><Route index element={<AdminDashboard/>}/><Route path="orders" element={<AdminOrders/>}/><Route path="products" element={<AdminProducts/>}/><Route path="inventory" element={<AdminInventory/>}/><Route path="messages" element={<AdminMessages/>}/><Route path="feedback" element={<AdminFeedback/>}/></Route></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></ChatProvider></MaintenanceProvider></AuthProvider></BrowserRouter>;}
