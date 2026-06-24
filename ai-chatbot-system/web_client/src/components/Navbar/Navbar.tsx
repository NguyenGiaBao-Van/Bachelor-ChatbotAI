import logo from "../../assets/img/chatbot_icon.jpg";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { Button } from "antd";
import { UserOutlined, LogoutOutlined, MessageOutlined } from "@ant-design/icons";
import { useLogout } from "../../hooks/authHooks/useLogout";
import { useAuth } from "../../auth/AuthContext";

const Navbar = () => {
  const { user } = useAuth();

  const { logout, isLoading } = useLogout();

  const location = useLocation();

  const navigate = useNavigate();

  const isAdminPage = location.pathname.startsWith("/admin");

  const handleLogout = async () => {
    await logout();
  };

  const handleToggleAdminChat = () => {
    navigate(isAdminPage ? "/chat" : "/admin");
  };

  return (
    <div className="navbar">
      <div className="nav-logo">
        <Link to="/chat">
          <img src={logo} alt="Logo of Chatbot" />
        </Link>
      </div>
      <div className="buttons">
        {user?.role === "ADMIN" && (
          <div className="admin">
            <Button
              type="primary"
              htmlType="button"
              icon={isAdminPage ? <MessageOutlined /> : <UserOutlined />}
              onClick={handleToggleAdminChat}
            >
              {isAdminPage ? "Chat" : "Admin"}
            </Button>
          </div>
        )}
        <div className="logout">
          <Button
            type="primary"
            htmlType="button"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            loading={isLoading}
          >
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
