import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin } from "../../services/authServices";
import Input from "../../components/Input";
import { loginSchema } from "../../validationSchema/loginSchema";
import { useNavigate } from "react-router-dom";
import bg from "../../assets/background.avif";
import logo from "../../assets/logo.png";
import { toast } from "react-toastify";

export default function Login() {
  const navigate = useNavigate()
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data) => {
    login(data, {
      onSuccess: (res) => {
        // console.log("Login success:", res);
        localStorage.setItem("token",  res.data.token)
        // toast.success(res.message);
            navigate("/categories")
      },
      onError: (error) => {
        console.log("Login error:", error);
        toast.error(error.message || "حدث خطأ أثناء تسجيل الدخول");
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cover"
    style={{ backgroundImage: `url(${bg})` }}>

      <div className="bg-white/40 p-10 rounded-xl shadow-md w-1/2">

        <img src={logo} alt="Logo" className="w-30 mx-auto mb-6" />

        <form onSubmit={handleSubmit(onSubmit)}>

          {/* Phone */}
          <Input
            label="رقم الهاتف"
            type="text"
            placeholder="أدخل رقم الهاتف"
            icon={<i className="fa-solid fa-phone"></i>}
            error={errors.phone?.message}
            {...register("phone")}
          />

          {/* Password */}
          <Input
            label="كلمة المرور"
            type="password"
            placeholder="أدخل كلمة المرور"
            icon={<i className="fa-solid fa-lock"></i>}
            error={errors.password?.message}
            {...register("password")}
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-(--basic-color) text-white py-2 rounded-lg mt-3 hover:bg-[#4a8385] cursor-pointer transition"
          >
            {isPending ? <i className="fa-solid fa-spinner fa-spin"></i> : " تسجيل الدخول"}
          </button>

        </form>
      </div>

    </div>
  );
}