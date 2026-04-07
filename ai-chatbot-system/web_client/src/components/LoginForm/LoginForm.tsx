import logo from "../../assets/img/chatbot_icon.jpg"
import { useState } from "react";
import { Form, Input, Typography, Button } from "antd"
import "./LoginForm.css";
import type { LoginRequest } from "../type/types";
import { loginApi } from "../../services/authApi";

const { Title } = Typography;

const LoginForm = () => {
    const [loginError, setLoginError] = useState(false);

    const [form] = Form.useForm<LoginRequest>();

    const onFinish = async (values: LoginRequest) => {
      try {
        setLoginError(false);
        const result = await loginApi(values);

        localStorage.setItem("username", result.username);
        localStorage.setItem("role", result.role);
        localStorage.setItem("token", result.token);

        console.log("Login success:", result);
      }
      catch (error) {
        setLoginError(true);
        console.error(error);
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
                onChange={() => setLoginError(false)}
                placeholder="Username..."   
            />       
        </Form.Item>
        <Form.Item
            label= "Password"
            name= "password"
            rules={[{ required: true, message: "Please input your password!" }]}
        >
            <Input.Password 
               onChange={() => setLoginError(false)}
               placeholder="Password..."
            /> 
        </Form.Item>
        <div>
          {loginError ? (
            <p className="msg">Incorrect username or password!</p>
          ) : null}
        </div>
        <Button type="primary" htmlType="submit" block >
          Sign in
        </Button>
      </Form>
    </div>
  )
}

export default LoginForm
