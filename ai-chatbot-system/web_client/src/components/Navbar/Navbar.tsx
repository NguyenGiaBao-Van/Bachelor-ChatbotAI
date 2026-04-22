import logo from "../../assets/img/chatbot_icon.jpg"
import { Link } from "react-router-dom"
import "./Navbar.css"
import { Button } from "antd"
import {
  UserOutlined,
  LogoutOutlined
} from "@ant-design/icons";
import { useLogout } from "../hooks/authHooks/useLogout";
import { useAuth } from "../../auth/AuthContext";

const Navbar = () => {

  const { user } = useAuth();

  const { logout, isLoading } = useLogout();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="navbar">
      <div className="nav-logo">
        <Link to="/chat">
            <img src={logo} alt="Logo of Chatbot" />
        </Link>
      </div>
      <div className="buttons">
        {user?.role ==="ADMIN" && (
          <div className="admin">
          <Button
              type="primary"
              htmlType="submit"
              icon={<UserOutlined />}
            >
              Admin
          </Button>
        </div>
        )}
        <div className="logout">
          <Button
            type="primary"
            htmlType="submit"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            loading={isLoading}
          >
            Log out
          </Button>
        </div>
        </div>
      </div>
  )
}

export default Navbar
