import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { AdminDashboardPage } from "./features/admin/AdminDashboardPage";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { ExercisePage } from "./features/exercise/ExercisePage";
import { GrammarDetailPage } from "./features/grammar/GrammarDetailPage";
import { GrammarPage } from "./features/grammar/GrammarPage";
import { FlashcardPage } from "./features/learning/FlashcardPage";
import { ReviewTodayPage } from "./features/learning/ReviewTodayPage";
import { ProfilePage } from "./features/profile/ProfilePage";
import { SettingsPage } from "./features/profile/SettingsPage";
import { PronunciationPage } from "./features/pronunciation/PronunciationPage";
import { SetDetailPage } from "./features/vocabulary/SetDetailPage";
import { VocabularySetsPage } from "./features/vocabulary/VocabularySetsPage";
import { useAuthStore } from "./store/authStore";

export default function App() {
  const loadMe = useAuthStore((state) => state.loadMe);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/vocabulary-sets" element={<VocabularySetsPage />} />
        <Route path="/vocabulary-sets/:id" element={<SetDetailPage />} />
        <Route path="/learn/flashcards" element={<FlashcardPage />} />
        <Route path="/review/today" element={<ReviewTodayPage />} />
        <Route path="/grammar" element={<GrammarPage />} />
        <Route path="/grammar/:id" element={<GrammarDetailPage />} />
        <Route path="/exercises" element={<ExercisePage />} />
        <Route path="/pronunciation" element={<PronunciationPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
