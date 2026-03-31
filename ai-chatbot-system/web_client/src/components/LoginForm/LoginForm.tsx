import logo from "../assets/img/chatbot_icon.jpg"
import { useState } from "react";
import { Form, Input, Typography, Button } from "antd"
import "./LoginForm.css";

const { Title } = Typography;

const LoginForm = () => {
    const [loginError, setLoginError] = useState(false);

    // const [form] = Form.useForm<LoginFormValue>();
  return (
    <div className="login-box">
      {/* Login-box from AntDesign */}
      <Form
        className="login-form"
        layout="horizontal"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        autoComplete="off"
      >
        <img src={logo} alt="Logo of Chatbot" />
        <Title className="title">Sign in</Title>
        <Form.Item
            label= "Username"
            name= "username"
            rules={[{ required: true, message: "Please input your username!" }]}
        >
            <Input 
             
                placeholder="Username..."   
            />       
        </Form.Item>
        <Form.Item
            label= "Password"
            name= "password"
            rules={[{ required: true, message: "Please input your password!" }]}
        >
            <Input 
               placeholder="Password..."
            /> 
        </Form.Item>
        <Button type="primary" htmlType="submit" block >
          Sign in
        </Button>
      </Form>
    </div>
  )
}

export default LoginForm
