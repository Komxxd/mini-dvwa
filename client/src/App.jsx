import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import GlobalHeader from "./components/GlobalHeader";
import Dashboard from "./pages/dashboard";
import SQLi from "./pages/sqli";
import ReflectedXSS from "./pages/reflectedxss";
import StoredXSS from "./pages/storedxss";
import FileUpload from "./pages/fileupload";
import CommandInjection from "./pages/commandinjection";
import AdminMode from "./pages/adminmode";

function App() {
  return (
    <Router>
      <GlobalHeader />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/sqli" element={<SQLi />} />
        <Route path="/xss/reflected" element={<ReflectedXSS />} />
        <Route path="/xss/stored" element={<StoredXSS />} />
        <Route path="/upload" element={<FileUpload />} />
        <Route path="/cmd" element={<CommandInjection />} />
        <Route path="/admin" element={<AdminMode />} />
      </Routes>
    </Router>
  );
}

export default App;
