import { Routes, Route } from 'react-router-dom'
import HomePage from '@/pages/public/HomePage'
import AboutPage from '@/pages/public/AboutPage'
import GalleryPage from '@/pages/public/GalleryPage'
import EventsPage from '@/pages/public/EventsPage'
import EventDetailPage from '@/pages/public/EventDetailPage'
import EventsAttendedPage from '@/pages/public/EventsAttendedPage'
import EventsOrganisedPage from '@/pages/public/EventsOrganisedPage'
import RegisterPage from '@/pages/public/RegisterPage'
import ProjectsPage from '@/pages/public/ProjectsPage'
import IndustrialPage from '@/pages/public/IndustrialPage'
import StartupsPage from '@/pages/public/StartupsPage'
import CompetitionsPage from '@/pages/public/CompetitionsPage'
import MembersPage from '@/pages/public/MembersPage'
import FacilitiesPage from '@/pages/public/FacilitiesPage'
import SubmitPage from '@/pages/public/SubmitPage'
import LoginPage from '@/pages/admin/LoginPage'
import DashboardPage from '@/pages/admin/DashboardPage'
import EventsManagerPage from '@/pages/admin/EventsManagerPage'
import ProjectsManagerPage from '@/pages/admin/ProjectsManagerPage'
import MembersManagerPage from '@/pages/admin/MembersManagerPage'
import FacilitiesManagerPage from '@/pages/admin/FacilitiesManagerPage'
import AdsManagerPage from '@/pages/admin/AdsManagerPage'
import InnovationsInboxPage from '@/pages/admin/InnovationsInboxPage'
import MediaLibraryPage from '@/pages/admin/MediaLibraryPage'
import DisplaySettingsPage from '@/pages/admin/DisplaySettingsPage'
import SiteSettingsPage from '@/pages/admin/SiteSettingsPage'
import UsersPage from '@/pages/admin/UsersPage'
import AuditLogPage from '@/pages/admin/AuditLogPage'
import ContentEditorPage from '@/pages/admin/ContentEditorPage'
import AdminGuard from '@/router/AdminGuard'
import AdminLayout from '@/components/admin/AdminLayout'
import PublicLayout from '@/components/public/PublicLayout'

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
      <Route path="/gallery" element={<PublicLayout><GalleryPage /></PublicLayout>} />
      <Route path="/events" element={<PublicLayout><EventsPage /></PublicLayout>} />
      <Route path="/events/:id" element={<PublicLayout><EventDetailPage /></PublicLayout>} />
      <Route path="/events-attended" element={<PublicLayout><EventsAttendedPage /></PublicLayout>} />
      <Route path="/events-organised" element={<PublicLayout><EventsOrganisedPage /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
      <Route path="/projects" element={<PublicLayout><ProjectsPage /></PublicLayout>} />
      <Route path="/industrial" element={<PublicLayout><IndustrialPage /></PublicLayout>} />
      <Route path="/startups" element={<PublicLayout><StartupsPage /></PublicLayout>} />
      <Route path="/competitions" element={<PublicLayout><CompetitionsPage /></PublicLayout>} />
      <Route path="/members" element={<PublicLayout><MembersPage /></PublicLayout>} />
      <Route path="/facilities" element={<PublicLayout><FacilitiesPage /></PublicLayout>} />
      <Route path="/submit" element={<PublicLayout><SubmitPage /></PublicLayout>} />

      {/* Admin Routes */}
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
        <Route index element={<DashboardPage />} />
        <Route path="content" element={<ContentEditorPage />} />
        <Route path="events" element={<EventsManagerPage />} />
        <Route path="projects" element={<ProjectsManagerPage />} />
        <Route path="members" element={<MembersManagerPage />} />
        <Route path="facilities" element={<FacilitiesManagerPage />} />
        <Route path="ads" element={<AdsManagerPage />} />
        <Route path="innovations" element={<InnovationsInboxPage />} />
        <Route path="media" element={<MediaLibraryPage />} />
        <Route path="settings/display" element={<DisplaySettingsPage />} />
        <Route path="settings/site" element={<SiteSettingsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="audit-log" element={<AuditLogPage />} />
      </Route>
    </Routes>
  )
}

