import logo from "../../assets/img/chatbot_icon.jpg"
import { useState } from "react";
import { Form, Input, Typography, Button } from "antd"
import "./LoginForm.css";
import type { LoginRequest } from "../helpers/types";
import { useLogin } from "../hooks/authHooks/useLogin";

const { Title } = Typography;

const LoginForm = () => {
    const [showError, setShowError] = useState(false);

    const [form] = Form.useForm<LoginRequest>();

    const { login, isLoading, errorMessage } = useLogin();

    const onFinish = async (values: LoginRequest) => {
      try {
        //delete old localStorage before login
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("role");

        await login(values);
        setShowError(false);
      }
      catch {
        //catch in hook useLogin
        setShowError(true);
      }
    }

  return (
    <div className="login-box">
      {/* Login-box from AntDesign */}
      <Form
        form = {form}
        className="login-form"
        layout="horizontal"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        autoComplete="off"
        onFinish={onFinish}
      >
        <img src={logo} alt="Logo of Chatbot" />
        <Title className="title">Sign in</Title>
        <Form.Item
            label= "Username"
            name= "username"
            rules={[{ required: true, message: "Please input your username!" }]}
        >
            <Input
                style={{ marginLeft: 5 }}
                onChange={() => setShowError(false)}
                placeholder="Username..."   
            />       
        </Form.Item>
        <Form.Item
            label= "Password"
            name= "password"
            rules={[{ required: true, message: "Please input your password!" }]}
        >
            <Input.Password 
               style={{ marginLeft: 5 }}
               onChange={() => setShowError(false)}
               placeholder="Password..."
            /> 
        </Form.Item>
        <div>
          {showError ? (
            <p className="msg">{errorMessage}</p>
          ) : null}
        </div>
        <Button type="primary" htmlType="submit" block loading={isLoading}>
          Sign in
        </Button>
      </Form>
    </div>
  )
}

export default LoginForm
