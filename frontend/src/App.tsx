import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { FloatingBackdrop } from './components/FloatingBackdrop';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AudienceEngagementPage } from './pages/AudienceEngagementPage';
import { CollaboratePage } from './pages/CollaboratePage';
import { HomePage } from './pages/HomePage';
import { MediaAnalyticsSectionPage } from './pages/MediaAnalyticsSectionPage';
import { MediaDetailPage } from './pages/MediaDetailPage';
import { MediaKitPage } from './pages/MediaKitPage';
import { PostingTimesPage } from './pages/PostingTimesPage';
import { ReelsPage } from './pages/ReelsPage';
import { SeriesPage } from './pages/SeriesPage';
import { StoriesAnalyticsPage } from './pages/StoriesAnalyticsPage';
import { TopContentPage } from './pages/TopContentPage';
import { UniversePage } from './pages/UniversePage';

export function App() {
  return (
    <BrowserRouter>
      <div className="cinematic-bg relative flex min-h-screen flex-col">
        <FloatingBackdrop />
        <Navbar />
        <main className="relative z-10 flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/universe" element={<UniversePage />} />
            <Route path="/series/:slug" element={<SeriesPage />} />
            <Route path="/reels" element={<ReelsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route
              path="/analytics/reels"
              element={
                <MediaAnalyticsSectionPage
                  mediaType="REELS"
                  title="Reels Analytics"
                  subtitle="Every synced Instagram Reel with individual views, reach, interactions, and IST timestamps."
                />
              }
            />
            <Route
              path="/analytics/videos"
              element={
                <MediaAnalyticsSectionPage
                  mediaType="VIDEO"
                  title="Video Analytics"
                  subtitle="Individual non-Reel video performance, reach, and engagement metrics."
                />
              }
            />
            <Route
              path="/analytics/posts"
              element={
                <MediaAnalyticsSectionPage
                  mediaType="POST"
                  title="Posts Analytics"
                  subtitle="Feed images & carousel posts retrieved through Instagram pagination."
                />
              }
            />
            <Route path="/analytics/media/:id" element={<MediaDetailPage />} />
            <Route path="/analytics/stories" element={<StoriesAnalyticsPage />} />
            <Route
              path="/analytics/audience"
              element={<AudienceEngagementPage mode="audience" />}
            />
            <Route
              path="/analytics/engagement"
              element={<AudienceEngagementPage mode="engagement" />}
            />
            <Route path="/analytics/top" element={<TopContentPage />} />
            <Route path="/analytics/posting-times" element={<PostingTimesPage />} />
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
