import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CollaboratePage } from './pages/CollaboratePage';
import { HomePage } from './pages/HomePage';
import { MediaKitPage } from './pages/MediaKitPage';
import { ReelsPage } from './pages/ReelsPage';
import { UniversePage } from './pages/UniversePage';

export function App() {
  return (
    <BrowserRouter>
      <div className="cinematic-bg flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/universe" element={<UniversePage />} />
            <Route path="/reels" element={<ReelsPage />} />
            <Route path="/media-kit" element={<MediaKitPage />} />
            <Route path="/collaborate" element={<CollaboratePage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
