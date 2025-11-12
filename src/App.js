import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Homepage";
import {LoginPage} from "./pages/Login"
import SharedNoteView from "./pages/SharedNoteView";
import {SignupPage} from "./pages/Signup";
import { SignInMethod } from "firebase/auth";
import { ThemeProvider } from "./context/ThemeContext";



export default function App() {

 

  return (
    <ThemeProvider>
    <BrowserRouter>
      <Routes>
         
         <Route path="/" element={<SignupPage />} />
         <Route path ="/login" element={<LoginPage />} />
        <Route path="/Home" element={<Home />} />
         <Route path="/sharedNotes" element={<SharedNoteView />} />
         
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}
