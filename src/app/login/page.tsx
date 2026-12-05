import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function Login() {
  return (
    <div className="container-x flex justify-center py-16">
      <Suspense><LoginForm google={!!process.env.GOOGLE_CLIENT_ID} /></Suspense>
    </div>
  );
}
